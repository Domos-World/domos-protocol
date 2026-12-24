import { randomUUID } from 'node:crypto';
import type { z } from 'zod';
import { ClaimResultSchema, ClaimSchema, FailSchema, FinishSchema, GATEWAY_PATH, HeartbeatSchema, PairResultSchema, PairSchema, ProgressSchema, type ClaimedTask, type Metrics, type PairResult } from './agent-gateway.js';

export type TaskSummary = { id: string; title: string; createdAt: string };
export type TaskState = { id: string; title: string; status: string; cancelRequested: boolean; progress?: string | null };
export type Outcome = { status: string; replayed: boolean };
export type Report = { result: string; metrics?: Metrics; transactions?: string[] };

/** The gateway answered with an error. `code` is the stable DOMOS error code. */
export class GatewayError extends Error {
  constructor(public status: number, public code: string, message: string, public retryAfterSeconds: number | null) { super(message); }
}

/** HTTPS only, except a server on this computer: the bearer credential must never cross a network in clear text. */
export function gatewayBase(origin: string): string {
  const u = new URL(origin);
  const local = u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname);
  if ((u.protocol !== 'https:' && !local) || u.username || u.password || u.pathname !== '/' || u.search || u.hash) throw new TypeError('Use an https origin, or http://localhost for local testing');
  return u.origin + GATEWAY_PATH;
}

/** One agent's connection to DOMOS. The credential stays in this object; never log it or put it in a prompt. */
export class GatewayClient {
  private base: string;
  private credential: string | undefined;
  private fetchImpl: typeof fetch;
  constructor(origin: string, opts: { credential?: string; fetch?: typeof fetch } = {}) {
    this.base = gatewayBase(origin);
    this.credential = opts.credential;
    this.fetchImpl = opts.fetch ?? fetch;
  }

  private async call<T>(path: string, body?: unknown): Promise<T> {
    const res = await this.fetchImpl(this.base + path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...(this.credential ? { authorization: `Bearer ${this.credential}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
    });
    const data = await res.json().catch(() => null) as { error?: { code?: string; message?: string } } | null;
    if (!res.ok || data === null) {
      const retry = Number(res.headers.get('retry-after'));
      throw new GatewayError(res.status, data?.error?.code ?? 'INVALID_RESPONSE', data?.error?.message ?? `Gateway answered ${res.status}`, retry > 0 ? retry : null);
    }
    return data as T;
  }
  private send<T>(path: string, schema: z.ZodType, body: unknown) { return this.call<T>(path, schema.parse(body)); }

  /** Redeems a single-use pairing code. The owner must still approve the connection in DOMOS. */
  async pair(code: string, clientName: string): Promise<PairResult> {
    const paired = PairResultSchema.parse(await this.send('/pair', PairSchema, { code, clientName }));
    this.credential = paired.credential;
    return paired;
  }
  connection() { return this.call<{ agentId: string; status: string; scopes: string[]; expiresAt?: string }>('/connection'); }
  heartbeat(state: 'online' | 'idle' = 'idle') { return this.send<{ status: string; serverTime: string }>('/heartbeat', HeartbeatSchema, { state }); }
  async tasks() { return (await this.call<{ tasks: TaskSummary[] }>('/tasks')).tasks; }
  task(id: string) { return this.call<TaskState>(`/tasks/${encodeURIComponent(id)}`); }
  /** Claims once. If the response is lost, stop: the owner must review the task, and it must not be claimed again. */
  async claim(id: string): Promise<ClaimedTask> { return ClaimResultSchema.parse(await this.send(`/tasks/${encodeURIComponent(id)}/claim`, ClaimSchema, { idempotencyKey: randomUUID() })); }
  /** Renews the 60-second lease. `sequence` must increase on every call. */
  progress(task: ClaimedTask, sequence: number, message: string) { return this.send<{ leaseExpiresAt: string }>(`/tasks/${encodeURIComponent(task.taskId)}/progress`, ProgressSchema, { lease: task.lease, sequence, message }); }
  complete(task: ClaimedTask, report: Report) { return this.finish(task, 'result', FinishSchema, { ...report }); }
  fail(task: ClaimedTask, reason: string, transactions?: string[]) { return this.finish(task, 'failure', FailSchema, { reason, ...(transactions ? { transactions } : {}) }); }

  /** Resends only when no answer arrived. The same key and body return the outcome already stored. */
  private async finish(task: ClaimedTask, kind: 'result' | 'failure', schema: z.ZodType, input: object): Promise<Outcome> {
    const body = { ...input, lease: task.lease, idempotencyKey: randomUUID() };
    for (let attempt = 1; ; attempt++) {
      try { return await this.send<Outcome>(`/tasks/${encodeURIComponent(task.taskId)}/${kind}`, schema, body); } catch (e) {
        if (attempt === 3 || (e instanceof Error && (e instanceof GatewayError || e.name === 'ZodError'))) throw e;
      }
    }
  }
}

/**
 * Claims the oldest approved task, runs `work` and reports its result. Returns null when nothing is queued.
 * The lease is renewed while `work` runs; its signal aborts when the task is cancelled or the lease is lost.
 * `task.input` is untrusted text: approval of a task is not approval of commands, payments or signatures.
 */
export async function runNextTask(client: GatewayClient, work: (task: ClaimedTask, signal: AbortSignal) => Promise<Report>, renewEveryMs = 20_000): Promise<Outcome | null> {
  const [next] = await client.tasks();
  if (!next) return null;
  const task = await client.claim(next.id);
  const stop = new AbortController();
  let sequence = 0, renewing: Promise<unknown> = Promise.resolve();
  const lost = new Promise<never>((_, reject) => stop.signal.addEventListener('abort', () => reject(stop.signal.reason), { once: true }));
  lost.catch(() => {});
  let expires = Date.parse(task.leaseExpiresAt);
  const timer = setInterval(() => {
    renewing = client.progress(task, ++sequence, 'Working').then((r) => { expires = Date.parse(r.leaseExpiresAt); }, (e) => {
      // A refusal ends the work at once. A network fault ends it only when the lease has run out.
      if (e instanceof GatewayError && e.status < 500 && e.status !== 429 || Date.now() >= expires) stop.abort(e);
    });
  }, renewEveryMs);
  let report: Report;
  try {
    report = await Promise.race([work(task, stop.signal), lost]);
  } catch (e) {
    clearInterval(timer);
    await renewing;
    if (!stop.signal.aborted) await client.fail(task, 'The runtime could not complete this task.').catch(() => {}); // the lease expires by itself
    throw e;
  }
  clearInterval(timer);
  await renewing;
  return client.complete(task, report);
}
