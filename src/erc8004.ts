// ERC-8004 (Trustless Agents, still a Draft) on Robinhood Chain mainnet: constants, registration files and Registered events.
import { parseEventLogs, TransactionReceiptNotFoundError, type Hash, type PublicClient } from 'viem';
import { z } from 'zod';

export const ERC8004_CHAIN_ID = 4663;
/** Canonical CREATE2 deployment (github.com/erc-8004/erc-8004-contracts). */
export const ERC8004_IDENTITY_REGISTRY = '0x8004A169FB4a3325136EB29fA0ceB6D2e539a432' as const;
export const ERC8004_REGISTRY_REF = `eip155:${ERC8004_CHAIN_ID}:${ERC8004_IDENTITY_REGISTRY}`;
export const ERC8004_REGISTRATION_TYPE = 'https://eips.ethereum.org/EIPS/eip-8004#registration-v1';

export const identityRegistryAbi = [
  { type: 'function', name: 'register', stateMutability: 'nonpayable', inputs: [{ name: 'agentURI', type: 'string' }], outputs: [{ name: 'agentId', type: 'uint256' }] },
  { type: 'event', name: 'Registered', anonymous: false, inputs: [{ name: 'agentId', type: 'uint256', indexed: true }, { name: 'agentURI', type: 'string', indexed: false }, { name: 'owner', type: 'address', indexed: true }] },
] as const;

/** Public URL of a DOMOS employee's registration file; this exact string is the on-chain agentURI. */
export const agentRegistrationUri = (origin: string, agentId: string) => `${origin.replace(/\/$/, '')}/api/erc8004/agents/${agentId}`;

export type RegistrationInput = { origin: string; name: string; description: string; tokenId?: string; offers?: string[] };
/** The registration-v1 file DOMOS serves for an employee. x402Support is true only while something is for sale. */
export function registrationFile({ origin, name, description, tokenId, offers = [] }: RegistrationInput) {
  return {
    type: ERC8004_REGISTRATION_TYPE,
    name,
    description,
    image: `${origin}/icon.svg`,
    services: [{ name: 'web', endpoint: origin }, ...offers.map((endpoint) => ({ name: 'x402', endpoint }))],
    x402Support: offers.length > 0,
    active: true,
    registrations: tokenId ? [{ agentId: Number.isSafeInteger(Number(tokenId)) ? Number(tokenId) : tokenId, agentRegistry: ERC8004_REGISTRY_REF }] : [],
  };
}

const Metadata = z.object({
  type: z.literal(ERC8004_REGISTRATION_TYPE), name: z.string().min(1).max(100), description: z.string().max(10000).optional(),
  services: z.array(z.object({ name: z.string().max(100), endpoint: z.string().max(2000) })).max(30).optional(),
}).passthrough();
/** Reads an external agent's on-chain metadata from a JSON data URI. Never fetches a caller-controlled URL. */
export function decodeAgentMetadata(uri: string) {
  if (uri.length > 65536) throw new Error('Metadata URI too large');
  const match = /^data:application\/json(?:;charset=utf-8)?(;base64)?,(.*)$/is.exec(uri);
  if (!match) throw new Error('Only JSON data URI metadata is supported');
  let bytes: Uint8Array;
  if (match[1]) {
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(match[2])) throw new Error('Invalid metadata base64');
    bytes = Uint8Array.from(atob(match[2]), (c) => c.charCodeAt(0));
  } else bytes = new TextEncoder().encode(decodeURIComponent(match[2]));
  if (bytes.length > 32768) throw new Error('Decoded metadata too large');
  return Metadata.parse(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
}

export type RegisteredEvent = { tokenId: string; agentUri: string; owner: string };
export type RegistrationRead = { status: 'pending' } | { status: 'reverted' } | { status: 'success'; events: RegisteredEvent[] };
/** Registered events the canonical registry emitted in one transaction. A client's word is never enough: match agentUri and owner. */
export async function readRegistrations(client: Pick<PublicClient, 'getTransactionReceipt'>, hash: Hash): Promise<RegistrationRead> {
  let receipt;
  try { receipt = await client.getTransactionReceipt({ hash }); } catch (e) {
    if (e instanceof TransactionReceiptNotFoundError) return { status: 'pending' };
    throw e;
  }
  if (receipt.status !== 'success') return { status: 'reverted' };
  const logs = receipt.logs.filter((l) => l.address.toLowerCase() === ERC8004_IDENTITY_REGISTRY.toLowerCase());
  const events = parseEventLogs({ abi: identityRegistryAbi, eventName: 'Registered', logs, strict: true })
    .map((l) => ({ tokenId: l.args.agentId.toString(), agentUri: l.args.agentURI, owner: l.args.owner.toLowerCase() }));
  return { status: 'success', events };
}
