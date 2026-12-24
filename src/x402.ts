// x402 version 2 "exact" payments in USDG on Robinhood Chain: the payment a buyer sends and the on-chain proof it settled.
import { parseAbi, parseEventLogs, type Log } from 'viem';
import { z } from 'zod';

export const X402_NETWORK = 'eip155:4663';
export const USDG = '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168' as const;
export const usdgAbi = parseAbi([
  'event Transfer(address indexed from, address indexed to, uint256 value)',
  'event AuthorizationUsed(address indexed authorizer, bytes32 indexed nonce)',
]);

/** The decoded PAYMENT-SIGNATURE header (EIP-3009). Sent by strangers. */
export const X402PaymentSchema = z.object({
  x402Version: z.literal(2),
  accepted: z.object({ scheme: z.string(), network: z.string(), amount: z.string(), asset: z.string(), payTo: z.string() }).loose(),
  payload: z.object({
    signature: z.string().regex(/^0x[0-9a-fA-F]{2,4096}$/),
    authorization: z.object({
      from: z.string().regex(/^0x[0-9a-fA-F]{40}$/), to: z.string().regex(/^0x[0-9a-fA-F]{40}$/), value: z.string().regex(/^\d{1,30}$/),
      validAfter: z.string().regex(/^\d{1,20}$/), validBefore: z.string().regex(/^\d{1,20}$/), nonce: z.string().regex(/^0x[0-9a-fA-F]{64}$/),
    }).strict(),
  }).strict(),
}).loose();

/** `amount` is in USDG units of 0.000001. */
export type UsdgPayment = { from: string; nonce: string; payTo: string; amount: bigint };
/**
 * True only when USDG itself logged AuthorizationUsed(from, nonce) directly followed by Transfer(from -> payTo, amount).
 * A successful status is not enough: USDG does not revert on an authorization that was already used or cancelled.
 */
export function logsPayUsdg(logs: Log[], p: UsdgPayment): boolean {
  const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
  const events = parseEventLogs({ abi: usdgAbi, logs: logs.filter((l) => same(l.address, USDG)), strict: true });
  return events.some((used) => used.eventName === 'AuthorizationUsed' && same(used.args.authorizer, p.from) && same(used.args.nonce, p.nonce)
    && events.some((t) => t.eventName === 'Transfer' && t.logIndex === (used.logIndex ?? -2) + 1 && same(t.args.from, p.from) && same(t.args.to, p.payTo) && t.args.value === p.amount));
}
