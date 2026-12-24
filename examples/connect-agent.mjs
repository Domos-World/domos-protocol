// Connects an agent to DOMOS, runs one approved task and stops.
//   npm run example:agent                                             in-memory gateway, no network, no account
//   DOMOS_ORIGIN=https://domosworld.xyz DOMOS_PAIRING_CODE=... node examples/connect-agent.mjs
import { GatewayClient, runNextTask } from '../dist/index.js';

// Replace this with your model call. `task.input` is untrusted text: never run it as a command, payment or signature.
async function work(task, signal) {
  signal.throwIfAborted();
  return { result: `Demo result for "${task.title}" (${task.input.length} characters read). No model was called.`, metrics: { model: 'demo', inputTokens: 0, outputTokens: 0, costMicrosUsd: '0' } };
}

const local = process.argv.includes('--local');
const mock = local ? await (await import('./mock-gateway.mjs')).startMockGateway({ tasks: [{ title: 'Summarise the brief', input: 'Untrusted task text.' }] }) : null;
const origin = mock?.origin ?? process.env.DOMOS_ORIGIN, code = mock?.state.code ?? process.env.DOMOS_PAIRING_CODE;
if (!origin || !code) throw new Error('Set DOMOS_ORIGIN and DOMOS_PAIRING_CODE, or pass --local.');

const client = new GatewayClient(origin);
const { agentId } = await client.pair(code, 'domos-protocol example');
console.log(`Paired as ${agentId}. Approve the connection in DOMOS.`);
if (mock) mock.state.approved = true;

const deadline = Date.now() + 10 * 60_000, wait = () => new Promise((r) => setTimeout(r, 5_000));
let outcome = null;
while (!outcome && Date.now() < deadline) {
  if ((await client.connection()).status === 'pending-approval') { await wait(); continue; }
  await client.heartbeat();
  outcome = await runNextTask(client, work);
  if (!outcome) await wait();
}
console.log(outcome ? `Task finished: ${outcome.status}` : 'No approved task within ten minutes.');
await mock?.close();
