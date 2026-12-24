import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GATEWAY_PATH, GATEWAY_SCOPES, GatewayClient, GatewayError, FinishSchema, gatewayBase, runNextTask } from '../dist/index.js';
import { startMockGateway } from '../examples/mock-gateway.mjs';

const task = { title: 'Brief', input: 'Untrusted text' };
async function connected(t, options) {
  const mock = await startMockGateway({ tasks: [task], ...options });
  t.after(() => mock.close());
  const client = new GatewayClient(mock.origin);
  await client.pair(mock.state.code, 'test');
  mock.state.approved = true;
  return { mock, client };
}
const code = (c) => (e) => e instanceof GatewayError && e.code === c;

test('credentials only travel over https or to this computer', () => {
  assert.equal(gatewayBase('https://domosworld.xyz'), `https://domosworld.xyz${GATEWAY_PATH}`);
  for (const bad of ['http://domosworld.xyz', 'https://user:pass@domosworld.xyz', 'https://domosworld.xyz/path', 'ftp://localhost']) assert.throws(() => gatewayBase(bad), TypeError);
});
test('a pairing code works once and work waits for the owner', async (t) => {
  const mock = await startMockGateway({ tasks: [task] });
  t.after(() => mock.close());
  const pairing = mock.state.code, client = new GatewayClient(mock.origin);
  assert.equal((await client.pair(pairing, 'test')).status, 'pending-approval');
  await assert.rejects(new GatewayClient(mock.origin).pair(pairing, 'second'), code('INVALID_PAIRING'));
  await assert.rejects(client.tasks(), code('OWNER_APPROVAL_REQUIRED'));
});
test('a task is claimed, renewed while it runs, and completed', async (t) => {
  const { mock, client } = await connected(t, { leaseMs: 300 });
  const outcome = await runNextTask(client, async (claimed) => {
    assert.equal(claimed.input, task.input);
    await new Promise((r) => setTimeout(r, 700)); // longer than one lease
    return { result: 'Done' };
  }, 60);
  assert.deepEqual(outcome, { status: 'COMPLETED', replayed: false });
  assert.ok(mock.state.tasks[0].sequence > 2);
  assert.equal(await runNextTask(client, () => assert.fail('nothing is queued')), null);
});
test('a second claim is refused', async (t) => {
  const { client } = await connected(t);
  await client.claim('task-1');
  await assert.rejects(client.claim('task-1'), code('ALREADY_CLAIMED'));
});
test('cancellation aborts the work and nothing is reported', async (t) => {
  const { mock, client } = await connected(t);
  let aborted = false;
  await assert.rejects(runNextTask(client, (_, signal) => new Promise(() => { signal.addEventListener('abort', () => { aborted = true; }); mock.state.tasks[0].cancelled = true; }), 20), code('LEASE_INVALID'));
  assert.ok(aborted);
  assert.equal(mock.state.tasks[0].outcome, undefined);
});
test('failed work is reported without its error text', async (t) => {
  const { mock, client } = await connected(t);
  await assert.rejects(runNextTask(client, async () => { throw new Error('secret detail'); }), /secret detail/);
  assert.equal(mock.state.tasks[0].status, 'FAILED');
  assert.doesNotMatch(mock.state.tasks[0].outcome.reason, /secret/);
});
test('a lost answer is resent with the same key and gives the stored outcome', async (t) => {
  const { client } = await connected(t, { dropFirstResult: true });
  assert.deepEqual(await runNextTask(client, async () => ({ result: 'Done' })), { status: 'COMPLETED', replayed: true });
});
test('results outside the contract never leave the client', async (t) => {
  const { mock, client } = await connected(t);
  const claimed = await client.claim('task-1'), before = mock.state.requests;
  for (const bad of [{ result: '' }, { result: 'x'.repeat(12001) }, { result: 'ok', transactions: ['0x12'] }]) await assert.rejects(client.complete(claimed, bad), { name: 'ZodError' });
  assert.equal(mock.state.requests, before);
});
test('the OpenAPI file describes every operation the client uses, with the same limits', () => {
  const api = JSON.parse(readFileSync(new URL('../schemas/agent-gateway.openapi.json', import.meta.url), 'utf8'));
  for (const p of ['/pair', '/connection', '/heartbeat', '/tasks', '/tasks/{id}', '/tasks/{id}/claim', '/tasks/{id}/progress', '/tasks/{id}/result', '/tasks/{id}/failure']) assert.ok(api.paths[GATEWAY_PATH + p], p);
  assert.equal(GATEWAY_SCOPES.length, 6);
  const result = api.components.schemas.Result;
  assert.deepEqual(Object.keys(result.properties).sort(), Object.keys(FinishSchema.shape).sort());
  assert.equal(result.properties.result.maxLength, 12000);
  assert.equal(result.properties.transactions.maxItems, 10);
});
