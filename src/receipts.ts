// Read-only transaction receipts. Nothing here signs, sends or holds a key.
import { TransactionReceiptNotFoundError, type Hash, type PublicClient } from 'viem';

export type TxRead = { hash: string; status: 'success' | 'reverted' | 'not-found' | 'unavailable'; blockNumber: string | null; from: string | null; to: string | null };

/**
 * Receipt of a transaction an agent reported. It proves the transaction happened, not who asked for it.
 * "not-found" covers pending and nonexistent hashes; "unavailable" means the RPC failed.
 */
export async function readTransaction(client: Pick<PublicClient, 'getTransactionReceipt'>, hash: Hash): Promise<TxRead> {
  try {
    const r = await client.getTransactionReceipt({ hash });
    return { hash, status: r.status === 'success' ? 'success' : 'reverted', blockNumber: r.blockNumber.toString(), from: r.from.toLowerCase(), to: r.to?.toLowerCase() ?? null };
  } catch (e) {
    return { hash, status: e instanceof TransactionReceiptNotFoundError ? 'not-found' : 'unavailable', blockNumber: null, from: null, to: null };
  }
}
