// A small in-memory gateway for examples and tests. It follows the v1 contract; it is not the DOMOS server.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { ClaimSchema, FailSchema, FinishSchema, GATEWAY_PATH, HeartbeatSchema, PairSchema, ProgressSchema } from '../dist/index.js';

export async function startMockGateway({ tasks = [], leaseMs = 60_000, dropFirstResult = false } = {}) {
  const state = { code: randomBytes(16).toString('hex').toUpperCase(), credential: null, approved: false, tasks: tasks.map((t, i) => ({ id: `task-${i + 1}`, status: 'QUEUED', sequence: 0, cancelled: false, ...t })), requests: 0 };
  const refuse = (status, code) => { throw Object.assign(new Error(code), { status, code }); };
  const handle = (method, path, auth, body) => {
    if (method === 'POST' && path === '/pair') {
      if (PairSchema.parse(body).code !== state.code) refuse(400, 'INVALID_PAIRING');
      state.code = null;
      state.credential = `domos_byoa_${randomBytes(32).toString('base64url')}`;
      return { agentId: 'agent-1', credential: state.credential, credentialVersion: 1, status: 'pending-approval', expiresAt: new Date(Date.now() + 600_000).toISOString(), scopes: [] };
    }
    if (!state.credential || auth !== `Bearer ${state.credential}`) refuse(401, 'INVALID_CREDENTIAL');
    if (method === 'GET' && path === '/connection') return { agentId: 'agent-1', status: state.approved ? 'idle' : 'pending-approval', scopes: [] };
    if (!state.approved) refuse(403, 'OWNER_APPROVAL_REQUIRED');
    if (method === 'POST' && path === '/heartbeat') return { status: HeartbeatSchema.parse(body).state, serverTime: new Date().toISOString() };
    if (method === 'GET' && path === '/tasks') return { tasks: state.tasks.filter((t) => t.status === 'QUEUED').map(({ id, title }) => ({ id, title, createdAt: new Date().toISOString() })) };
    const [, id, action] = /^\/tasks\/([^/]+)(?:\/(\w+))?$/.exec(path) ?? [];
    const t = state.tasks.find((x) => x.id === id) ?? refuse(404, 'NOT_FOUND');
    if (method === 'GET' && !action) return { id, title: t.title, status: t.status, cancelRequested: t.cancelled };
    if (action === 'claim') {
      ClaimSchema.parse(body);
      if (t.status !== 'QUEUED') refuse(409, 'ALREADY_CLAIMED');
      Object.assign(t, { status: 'RUNNING', lease: randomBytes(32).toString('base64url'), leaseUntil: Date.now() + leaseMs });
      return { taskId: id, lease: t.lease, leaseExpiresAt: new Date(t.leaseUntil).toISOString(), title: t.title, input: t.input, untrusted: true };
    }
    if (!['progress', 'result', 'failure'].includes(action)) refuse(404, 'NOT_FOUND');
    const input = { progress: ProgressSchema, result: FinishSchema, failure: FailSchema }[action].parse(body);
    if (action !== 'progress' && t.outcome?.idempotencyKey === input.idempotencyKey) return JSON.stringify(t.outcome) === JSON.stringify(input) ? { status: t.status, replayed: true } : refuse(409, 'IDEMPOTENCY_CONFLICT');
    if (t.status !== 'RUNNING' || t.cancelled || t.lease !== input.lease || t.leaseUntil <= Date.now()) refuse(409, 'LEASE_INVALID');
    if (action === 'progress') {
      if (input.sequence <= t.sequence) refuse(409, 'REPLAY');
      t.sequence = input.sequence;
      t.leaseUntil = Date.now() + leaseMs;
      return { leaseExpiresAt: new Date(t.leaseUntil).toISOString() };
    }
    t.status = action === 'result' ? 'COMPLETED' : 'FAILED';
    t.outcome = input;
    return { status: t.status, replayed: false };
  };
  const server = createServer(async (req, res) => {
    state.requests++;
    let raw = '';
    for await (const chunk of req) raw += chunk;
    let status = 200, data;
    try { data = handle(req.method, req.url.replace(GATEWAY_PATH, ''), req.headers.authorization, raw ? JSON.parse(raw) : undefined); }
    catch (e) { status = e.status ?? 400; data = { error: { code: e.code ?? 'INVALID_INPUT', message: 'Refused' } }; }
    // Simulates an answer lost on the way back: the server has stored the result, the client does not know.
    if (dropFirstResult && req.url.endsWith('/result') && !state.dropped) { state.dropped = true; req.socket.destroy(); return; }
    res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { state, origin: `http://127.0.0.1:${server.address().port}`, close: () => { server.closeAllConnections(); return new Promise((resolve) => server.close(resolve)); } };
}
