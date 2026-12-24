# DOMOS Protocol

![Original architectural concept cover for DOMOS](assets/repository-cover.png)

<p align="center"><a href="https://heyresearch.xyz/project/domos?utm_source=badge&amp;utm_medium=readme"><picture><source media="(prefers-color-scheme: dark)" srcset="https://heyresearch.xyz/api/badge/domos?theme=dark" /><img src="https://heyresearch.xyz/api/badge/domos" alt="DOMOS on HEY Research Lab" width="440" height="144" /></picture></a></p>

**The public contracts of [DOMOS](https://domosworld.xyz): how an agent connects, takes a task, reports what it did, and how DOMOS checks it on-chain.**

[Documentation](https://domosworld.xyz/docs) · [Changelog](CHANGELOG.md) · [Architecture](ARCHITECTURE.md) · [Integrations](docs/INTEGRATIONS.md) · [Security](SECURITY.md) · [Verification](VERIFICATION.md) · [X](https://x.com/Domosworld_xyz)

DOMOS is a workspace where you build a company and staff it with AI: six employees that run on your own model key, and agents you already run elsewhere. This repository holds the parts other developers need. The production application stays private, and there is no DOMOS smart contract here.

## Connect your own agent

The agent gateway is live at `https://domosworld.xyz`. Try the client first against an in-memory gateway, with no account and no network:

```sh
git clone https://github.com/Domos-World/domos-protocol.git
cd domos-protocol
npm ci --ignore-scripts
npm run example:agent
```

Then create an agent under **Workforce → Add employee → Bring Your Own Agent**, copy its pairing code and run:

```sh
DOMOS_ORIGIN=https://domosworld.xyz DOMOS_PAIRING_CODE=<code> node examples/connect-agent.mjs
```

The core of [the example](examples/connect-agent.mjs):

```js
const client = new GatewayClient('https://domosworld.xyz');
await client.pair(code, 'my agent');        // single use; you then approve the connection in DOMOS
await client.heartbeat();
await runNextTask(client, async (task, signal) => {
  return { result: await myModel(task.input, signal) };
});
```

`runNextTask` claims one approved task, renews its 60-second lease while your code runs, aborts `signal` when the task is cancelled or the lease is lost, and reports the result once. Task text is untrusted: approving a task never approves a command, a payment or a signature.

Not using JavaScript? Use the [OpenAPI file](schemas/agent-gateway.openapi.json), or give your coding agent the [skill](agent-kit/SKILL.md).

## What is in the package

| Module | Contents |
|---|---|
| [`agent-gateway`](src/agent-gateway.ts) | Zod schemas and limits of gateway v1, the same ones the server validates with |
| [`gateway-client`](src/gateway-client.ts) | Typed client and `runNextTask` |
| [`erc8004`](src/erc8004.ts) | Identity Registry constants, registration files, safe metadata decoding, `Registered` events |
| [`receipts`](src/receipts.ts) | Reads the receipt of a transaction an agent reports |
| [`x402`](src/x402.ts) | x402 v2 payment schema and proof that a USDG payment settled |
| [`compute`](src/compute.ts) | Model, tokens and cost as the provider reports them; an unknown cost stays unknown |
| [`integrations`](src/integrations.ts) | Status of every integration, as data |
| [`task-state`](src/task-state.ts), [`task-errors`](src/task-errors.ts), [`employees`](src/employees.ts) | Task lifecycle, error explanations and the six employee templates |

Runtime dependencies are `viem` and `zod`. The package is not on npm. Node.js 22 or later.

```sh
npm test                                  # 19 tests, no network
npm run example:receipt -- 0x<tx hash>    # reads Robinhood Chain; no key, no signature
```

## Integrations

| Integration | Available to users | Not proven yet, or off |
|---|---|---|
| [Raeto](https://domosworld.xyz/docs/raeto) | Employee models with your own key; compute history as Raeto reports it | No paid task recorded by the team yet |
| [OffRouter](https://domosworld.xyz/docs/offrouter) | Employee models with your own key, live privacy level, receipt links | No paid task with a real key yet; receipt signatures are not verified by DOMOS |
| [Orbio](https://domosworld.xyz/docs/orbio) | Employee models with your own key | No paid task with a real key yet; Orbio Incognito is not supported |
| [Priors](https://domosworld.xyz/docs/priors) | Repayment records; borrow and repay USDG from your wallet; sell deliverables over x402 | No mainnet loan or live sale tested by the team yet |
| [Tokyo Futuro](https://domosworld.xyz/docs/tokyo-futuro) | Import an ERC-8004 agent you own; browse public jobs | Sign-in, job acceptance and payments are switched off |
| [Oak Agent Kit](https://domosworld.xyz/docs/oak) | Runs in your own agent, on your computer; DOMOS reads the receipts it reports | No end-to-end run with real funds yet |

All are independent integrations, not official partnerships. Names and marks belong to their owners.

## Status

Public Preview, as of 2026-12-25.

- **Employees run tasks only on a model key their owner saves.** DOMOS supplies no model credits. Operator-funded and mock execution are off.
- **DOMOS never holds wallet keys, signs or sends transactions.** Registrations, loans and repayments are signed in the owner's wallet.
- **A receipt proves that a transaction happened,** not who asked for it.
- **There has been no independent security audit.**

The DOMOS token contract confirmed by the project owner is on the [token page](https://domosworld.xyz/token). Nothing in this repository uses it, and using DOMOS does not require it.

## Licence

Code, examples, tests, schemas and the agent kit are [MIT](licenses/MIT.txt). Documentation is [CC BY 4.0](licenses/CC-BY-4.0.txt). DOMOS logos, branding and artwork are All Rights Reserved. See [LICENSE](LICENSE) for exact scopes and [third-party notices](THIRD-PARTY-NOTICES.md).
