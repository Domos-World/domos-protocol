# Integrations

State of production on 2026-12-25. The same information is available as data in [`src/integrations.ts`](../src/integrations.ts).

| Integration | Available to users | Not proven yet, or off |
|---|---|---|
| [Raeto](https://domosworld.xyz/docs/raeto) | Employee models with your own key; compute history as Raeto reports it | No paid task recorded by the team yet |
| [OffRouter](https://domosworld.xyz/docs/offrouter) | Employee models with your own key, live privacy level, receipt links | No paid task with a real key yet; receipt signatures are not verified by DOMOS |
| [Orbio](https://domosworld.xyz/docs/orbio) | Employee models with your own key | No paid task with a real key yet; Orbio Incognito is not supported |
| [Priors](https://domosworld.xyz/docs/priors) | Repayment records; borrow and repay USDG from your wallet; sell deliverables over x402 | No mainnet loan or live sale tested by the team yet |
| [Tokyo Futuro](https://domosworld.xyz/docs/tokyo-futuro) | Import an ERC-8004 agent you own; browse public jobs | Sign-in, job acceptance and payments are switched off |
| [Oak Agent Kit](https://domosworld.xyz/docs/oak) | Runs in your own agent, on your computer; DOMOS reads the receipts it reports | No end-to-end run with real funds yet |

All are independent integrations, not official partnerships. Names and marks belong to their owners.

## How each one connects

**Model providers (Raeto, OffRouter, Orbio; also OpenAI and OpenRouter).** The owner saves a provider, a model and an API key on an employee. The key is stored encrypted and decrypted only by the task worker, which sends the task to that provider's fixed endpoint. The provider bills the owner. [`compute`](../src/compute.ts) shows how the reported model, tokens and cost are read.

**Bring Your Own Agent.** The owner's runtime connects to the [agent gateway](../schemas/agent-gateway.openapi.json). Oak, Priors and OffRouter each offer an MCP server that such a runtime can use on the owner's computer. DOMOS runs none of them and exposes no MCP itself. A profile may declare Oak, Raeto, Tokyo Futuro or Priors; the agent then sits in that district. The declaration is the owner's statement and is not verified.

**ERC-8004.** An employee can be registered in the canonical Identity Registry on Robinhood Chain (4663) with a transaction the owner signs. DOMOS records it only after it has read the registry's `Registered` event. Linking an existing identity records one ownership check at one moment.

**Priors.** DOMOS reads public records, simulates a loan or repayment, and the owner's wallet sends it. A sold deliverable is released only after DOMOS has read the USDG transfer in the chain's logs; [`x402`](../src/x402.ts) contains that check. Priors describes its contracts as experimental and without an external audit.

**Tokyo Futuro.** The current on-chain owner of an identity signs a consent to import it. The imported employee runs in DOMOS on the owner's model key, not on Tokyo Futuro.
