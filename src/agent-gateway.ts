// Agent gateway v1 request contracts: the same schemas the DOMOS server validates with.
// The HTTP description of every operation is schemas/agent-gateway.openapi.json.
import { z } from 'zod';

export const GATEWAY_PATH = '/api/v1/agent-gateway';
export const LEASE_SECONDS = 60;
export const OFFLINE_AFTER_SECONDS = 90;

export const runtimes = ['custom', 'openai', 'claude', 'gemini', 'grok', 'codex', 'claude-code', 'openclaw'] as const;
export const GATEWAY_SCOPES = ['connection:read', 'heartbeat:write', 'tasks:read', 'tasks:claim', 'tasks:progress', 'tasks:result'] as const;

export const PairSchema = z.object({ code: z.string().regex(/^[A-F0-9]{32}$/), clientName: z.string().trim().min(1).max(80) }).strict();
export const HeartbeatSchema = z.object({ state: z.enum(['online', 'idle']).default('idle') }).strict();
export const ClaimSchema = z.object({ idempotencyKey: z.string().uuid() }).strict();
export const LeaseSchema = z.object({ lease: z.string().min(32).max(100) }).strict();
export const ProgressSchema = LeaseSchema.extend({ sequence: z.number().int().min(1).max(100000), message: z.string().max(500) }).strict();
/** Hashes of transactions the runtime says it made for a task. DOMOS only reads their receipts. */
export const TxHashesSchema = z.array(z.string().regex(/^0x[0-9a-fA-F]{64}$/)).max(10);
/** Usage as reported by the runtime. Never verified billing. Cost is integer micro-USD, as a string. */
export const MetricsSchema = z.object({
  inputTokens: z.number().int().nonnegative().max(2147483647).optional(),
  outputTokens: z.number().int().nonnegative().max(2147483647).optional(),
  costMicrosUsd: z.string().regex(/^\d{1,15}$/).optional(),
  model: z.string().max(200).optional(),
}).strict();
export const FinishSchema = LeaseSchema.extend({ idempotencyKey: z.string().uuid(), result: z.string().min(1).max(12000), metrics: MetricsSchema.optional(), transactions: TxHashesSchema.optional() }).strict();
export const FailSchema = LeaseSchema.extend({ idempotencyKey: z.string().uuid(), reason: z.string().min(1).max(500), transactions: TxHashesSchema.optional() }).strict();

export const PairResultSchema = z.object({ agentId: z.string(), credential: z.string(), credentialVersion: z.number().int(), status: z.literal('pending-approval'), expiresAt: z.string(), scopes: z.array(z.string()) });
export const ClaimResultSchema = z.object({ taskId: z.string(), lease: z.string(), leaseExpiresAt: z.string(), title: z.string(), input: z.string(), untrusted: z.literal(true) });
export type PairResult = z.infer<typeof PairResultSchema>;
export type ClaimedTask = z.infer<typeof ClaimResultSchema>;
export type Metrics = z.infer<typeof MetricsSchema>;
