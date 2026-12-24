// Compute reports: what a model provider says a request used and cost. DOMOS records these; it does not verify billing.
export type ComputeReport = { model: string; inputTokens: number | null; outputTokens: number | null; costMicrosUsd: bigint | null };

/** Response headers in which routers state the actual charge in USD. Others may put it in `usage.cost`. */
export const COST_HEADERS: Readonly<Record<string, string>> = { raeto: 'x-raeto-cost', offrouter: 'x-offrouter-charge-usd' };

/** USD to integer micro-USD, rounded up. Null when absent or malformed: an unknown cost is never shown as zero. */
export function reportedCost(value: string | number | null | undefined): bigint | null {
  if (value == null || !/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(String(value).trim())) return null;
  const usd = Number(value);
  return Number.isFinite(usd) && usd <= Number.MAX_SAFE_INTEGER / 1e6 ? BigInt(Math.ceil(usd * 1e6 - 1e-9)) : null;
}

type ChatBody = { model?: string; usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number | string } | null };
/** Reads the report from an OpenAI-compatible chat completion and its headers. The header wins, even when it is malformed. */
export function readCompute(provider: string, headers: Headers, body: ChatBody, requestedModel: string): ComputeReport {
  const header = COST_HEADERS[provider] ? headers.get(COST_HEADERS[provider]) : null;
  return {
    model: (provider === 'raeto' && headers.get('x-raeto-model')?.trim().slice(0, 200)) || body.model || requestedModel,
    inputTokens: body.usage?.prompt_tokens ?? null,
    outputTokens: body.usage?.completion_tokens ?? null,
    costMicrosUsd: reportedCost(header ?? body.usage?.cost),
  };
}
