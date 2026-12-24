# Changelog

## 0.2.0 — 2026-12-25

First update since publication. It brings the public contracts in line with production.

### Added
- Agent gateway v1: Zod schemas, OpenAPI file, typed client and `runNextTask`.
- Agent kit: the skill, guide and mock runner that DOMOS already serves for download.
- ERC-8004 registration files, safe metadata decoding and `Registered` event reading.
- Transaction receipt reading, x402 v2 payment schema and USDG settlement proof.
- Compute reports: model, tokens and cost as a provider states them.
- Integration status for Raeto, OffRouter, Orbio, Priors, Tokyo Futuro and Oak Agent Kit.
- Two runnable examples, an in-memory gateway, 16 tests and a CI workflow.

### Changed
- `task-errors` explains the failures of an employee's own model key.
- The package is named `@domos/protocol`. It now depends on `viem` and `zod`.
- Documents no longer say that AI execution is disabled: employees run on their owner's model key.

### Removed
- The architecture and roadmap images, which showed the state of 2026-12-17. Diagrams are now text.

# Implementation milestones

These references belong to the private application repository and cannot be opened from this public export. Dates are genuine commit dates. This export contains no private Git history.

| Date | Checkpoint | Milestone |
|---|---|---|
| 2026-12-14 | `9378146` | Foundation, authentication, tenancy and mock lifecycle |
| 2026-12-14 | `a7c803f` | UI system and preview interfaces |
| 2026-12-14 | `6ed4912` | Interactive 3D world |
| 2026-12-14 | `02c0c0b` | Living city and persisted Build Mode |
| 2026-12-15 | `1ef606c` | Social simulation and human animation |
| 2026-12-15 | `0bc2d0c` | Durable worker and real-AI engine implementation |
| 2026-12-15 | `a2969d6` | Security hardening |
| 2026-12-15 | `21ceb78` | Production readiness checkpoint |
| 2026-12-16 | `bb51fa6` | Controlled live-provider verification recorded |
| 2026-12-17 | `0899e1b` | RainbowKit and SIWE wallet authentication |
| 2026-12-17 | `afc8193` | Wallet release gate |
| 2026-12-17 | `267afc3` | Public-access application copy |
| 2026-12-17 | `ade7a22` | Public Preview activation and signed-in verification record |

| 2026-12-18 | `15ef4eb` | ERC-8004 registration, signed by the owner's wallet |
| 2026-12-18 | `ba2d939` | Employees run on their owner's model key |
| 2026-12-19 | `f2214ea` | Bring Your Own Agent gateway |
| 2026-12-19 | `5988321` | Compute history per employee |
| 2026-12-20 | `9f9ad10` | External workforce released to production |
| 2026-12-21 | `f5e7801` | Receipts for transactions that agents report |
| 2026-12-22 | `f07c818` | Guest World; Raeto, Tokyo Futuro and Oak districts |
| 2026-12-22 | `8aec40f` | Public documentation |
| 2026-12-24 | `e85c9b1` | Priors and OffRouter |
| 2026-12-24 | `242ed01` | Orbio |
| 2026-12-24 | `f382c75` | Agent search, model districts and public changelog |

What changed for users is on the [DOMOS changelog](https://domosworld.xyz/changelog).

## Public package preparation — 2026-12-18

Curated source excerpts, new tests, technical documentation and original profile artwork prepared locally. This entry records package preparation, not a public release or new production deployment.
