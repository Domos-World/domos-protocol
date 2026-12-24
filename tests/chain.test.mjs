import test from 'node:test';
import assert from 'node:assert/strict';
import { encodeAbiParameters, encodeEventTopics, TransactionReceiptNotFoundError } from 'viem';
import { decodeAgentMetadata, ERC8004_IDENTITY_REGISTRY, ERC8004_REGISTRATION_TYPE, identityRegistryAbi, integrations, logsPayUsdg, readCompute, readRegistrations, readTransaction, registrationFile, reportedCost, USDG, usdgAbi, X402PaymentSchema } from '../dist/index.js';

const addr = (n) => `0x${n.repeat(20)}`, hash = `0x${'11'.repeat(32)}`, from = addr('11'), payTo = addr('22'), nonce = `0x${'33'.repeat(32)}`;
const rpc = (receipt) => ({ getTransactionReceipt: async () => { if (receipt instanceof Error) throw receipt; return receipt; } });
const missing = new TransactionReceiptNotFoundError({ hash });

test('a receipt read never turns a missing or failed read into success', async () => {
  assert.deepEqual(await readTransaction(rpc({ status: 'success', blockNumber: 7n, from: addr('AB'), to: null }), hash), { hash, status: 'success', blockNumber: '7', from: addr('ab'), to: null });
  assert.equal((await readTransaction(rpc({ status: 'reverted', blockNumber: 7n, from, to: payTo }), hash)).status, 'reverted');
  assert.equal((await readTransaction(rpc(missing), hash)).status, 'not-found');
  assert.equal((await readTransaction(rpc(new Error('network')), hash)).status, 'unavailable');
});
test('only the canonical registry can report a registration', async () => {
  const log = (address, id) => ({ address, logIndex: 0, topics: encodeEventTopics({ abi: identityRegistryAbi, eventName: 'Registered', args: { agentId: id, owner: from } }), data: encodeAbiParameters([{ type: 'string' }], ['https://domos.example/a']) });
  assert.deepEqual(await readRegistrations(rpc({ status: 'success', logs: [log(ERC8004_IDENTITY_REGISTRY, 8620n), log(addr('de'), 1n)] }), hash), { status: 'success', events: [{ tokenId: '8620', agentUri: 'https://domos.example/a', owner: from }] });
  assert.deepEqual(await readRegistrations(rpc(missing), hash), { status: 'pending' });
  assert.deepEqual(await readRegistrations(rpc({ status: 'reverted', logs: [] }), hash), { status: 'reverted' });
});
test('registration files round-trip and remote metadata is refused', () => {
  const file = registrationFile({ origin: 'https://domos.example', name: 'Ada', description: 'Developer', tokenId: '8620' });
  assert.equal(file.type, ERC8004_REGISTRATION_TYPE);
  assert.equal(file.x402Support, false);
  assert.equal(decodeAgentMetadata(`data:application/json;base64,${Buffer.from(JSON.stringify(file)).toString('base64')}`).name, 'Ada');
  for (const bad of ['https://example.com/a.json', 'data:application/json;base64,***', 'data:application/json,{}']) assert.throws(() => decodeAgentMetadata(bad));
});
test('a USDG payment counts only from the paired logs of USDG itself', () => {
  const used = (logIndex, address = USDG) => ({ address, logIndex, data: '0x', topics: encodeEventTopics({ abi: usdgAbi, eventName: 'AuthorizationUsed', args: { authorizer: from, nonce } }) });
  const transfer = (logIndex, to = payTo, value = 1_000_000n, address = USDG) => ({ address, logIndex, data: encodeAbiParameters([{ type: 'uint256' }], [value]), topics: encodeEventTopics({ abi: usdgAbi, eventName: 'Transfer', args: { from, to } }) });
  const payment = { from, nonce, payTo, amount: 1_000_000n };
  assert.equal(logsPayUsdg([used(4), transfer(5)], payment), true);
  for (const logs of [[used(4)], [transfer(5)], [used(4), transfer(6)], [used(4), transfer(5, from)], [used(4), transfer(5, payTo, 999_999n)], [used(4, payTo), transfer(5, payTo, 1_000_000n, payTo)]]) assert.equal(logsPayUsdg(logs, payment), false);
});
test('x402 payments from strangers are checked strictly', () => {
  const payment = { x402Version: 2, accepted: { scheme: 'exact', network: 'eip155:4663', amount: '1', asset: USDG, payTo }, payload: { signature: '0xabcd', authorization: { from, to: payTo, value: '1', validAfter: '0', validBefore: '9', nonce } } };
  assert.ok(X402PaymentSchema.safeParse(payment).success);
  assert.ok(!X402PaymentSchema.safeParse({ ...payment, x402Version: 1 }).success);
  assert.ok(!X402PaymentSchema.safeParse({ ...payment, payload: { ...payment.payload, authorization: { ...payment.payload.authorization, value: '-1' } } }).success);
});
test('an unknown cost stays unknown and a real zero stays zero', () => {
  for (const [value, expected] of [['0', 0n], ['0.001234', 1234n], ['.02', 20000n], [0.0000001, 1n], ['-1', null], ['', null], ['free', null], [undefined, null]]) assert.equal(reportedCost(value), expected);
  const body = { model: 'body-model', usage: { prompt_tokens: 12, completion_tokens: 4, cost: 5 } };
  assert.deepEqual(readCompute('raeto', new Headers({ 'x-raeto-model': 'actual/model', 'x-raeto-cost': '0.001234' }), body, 'raeto/auto'), { model: 'actual/model', inputTokens: 12, outputTokens: 4, costMicrosUsd: 1234n });
  assert.equal(readCompute('raeto', new Headers({ 'x-raeto-cost': 'invalid' }), body, 'x').costMicrosUsd, null);
  assert.equal(readCompute('orbio', new Headers(), { usage: null }, 'asked').costMicrosUsd, null);
});
test('integrations are unique and name what is unproven or off', () => {
  assert.equal(new Set(integrations.map((i) => i.id)).size, integrations.length);
  const feature = (id, text) => integrations.find((i) => i.id === id).features.find((f) => f.name.includes(text));
  assert.equal(feature('tokyo-futuro', 'payments').status, 'disabled');
  assert.ok(feature('priors', 'x402').untested);
});
