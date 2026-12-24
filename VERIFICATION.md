# How to verify DOMOS

[Official site](https://domosworld.xyz) · [Official X](https://x.com/Domosworld_xyz) · [HEY Research record](https://heyresearch.xyz/project/domos). State on 2026-12-25, private checkpoint `975bcdd`.

## Check it yourself

| Claim | How to check |
|---|---|
| The World is open to guests | Open [/world](https://domosworld.xyz/world); no wallet needed |
| The gateway is live and closed without a credential | `curl -i https://domosworld.xyz/api/v1/agent-gateway/connection` answers 401 |
| The published API file is the live one | Compare [/byoa/openapi.json](https://domosworld.xyz/byoa/openapi.json) with [the copy here](schemas/agent-gateway.openapi.json) |
| The client follows the contract | `npm ci --ignore-scripts && npm test` |
| Chain reading works | `npm run example:receipt -- <tx hash>` with any Robinhood Chain transaction |
| Releases are dated | [/changelog](https://domosworld.xyz/changelog) |

## What the evidence covers

| Capability | In production | Evidence |
|---|---|---|
| Company, employees, World, World Builder | Yes | Public site; private release records |
| Tasks on the owner's model key | Yes | Private tests with simulated provider responses. The team has recorded no paid call |
| Agent gateway | Yes | One task completed over the production gateway by the mock runner on 2026-12-20; this client tested against the private server's gateway code on 2026-12-25 |
| ERC-8004 registration | Yes | Private receipt tests; the owner signs |
| Priors credit | Yes | Borrow, repay and refusals on a local fork of chain 4663. No mainnet loan by the team |
| x402 sales | Yes | Settlement check tested here and on the fork. No live sale by the team |
| Tokyo Futuro jobs and payments | Off | The server refuses them |
| Multi-agent work, memory, seven planned destinations | No | Not built |

Commit references to the private repository cannot be opened. The [export manifest](docs/export-manifest.json) and [test evidence](docs/TEST-EVIDENCE.md) describe what was exported and what was run. HEY Research's recognition is theirs; it is not a security audit.
