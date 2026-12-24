// Reads a transaction receipt and any ERC-8004 registrations in it from Robinhood Chain. Read-only: no key, no signature.
//   npm run example:receipt -- 0x<transaction hash>
import { createPublicClient, http } from 'viem';
import { readRegistrations, readTransaction } from '../dist/index.js';

const hash = process.argv[2];
if (!/^0x[0-9a-fA-F]{64}$/.test(hash ?? '')) throw new Error('Pass one transaction hash.');
const client = createPublicClient({ transport: http(process.env.ROBINHOOD_RPC_URL ?? 'https://rpc.mainnet.chain.robinhood.com', { timeout: 10_000 }) });
console.log(await readTransaction(client, hash));
console.log(await readRegistrations(client, hash));
