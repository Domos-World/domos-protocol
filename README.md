# DOMOS — Technical foundations

![Original architectural concept cover for DOMOS](assets/repository-cover.png)

<p align="center"><a href="https://heyresearch.xyz/project/domos-world-domos-protocol?utm_source=badge&amp;utm_medium=readme"><img src="https://heyresearch.xyz/api/badge/domos-world-domos-protocol" alt="Domos Protocol on HEY Research Lab" width="440" height="120" /></a></p>

**Build your company. Staff it with AI.**

[Website](https://domosworld.xyz) · [X](https://x.com/Domosworld_xyz)

Public Preview is live. Public wallet registration is enabled. Live AI execution and mock execution are disabled in the last verified release (2026-12-17). This package does not re-attest runtime configuration today.

DOMOS is an immersive digital workspace for company creation, six employee profiles, an interactive 3D headquarters and customizable office layouts. Workforce and task management interfaces are available; execution is gated off.

This is a **curated public technical repository**, not the full production application or a smart-contract protocol. It contains selected implementation modules, executable tests and architecture documentation. The repository name does not imply an on-chain protocol.

[Whitepaper](WHITEPAPER.md) · [Architecture](ARCHITECTURE.md) · [Workforce](WORKFORCE.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md) · [Verification](VERIFICATION.md)

## Technical foundation

Next.js 15.5.29, React 19.1, TypeScript, Three.js / React Three Fiber, Prisma 6 and PostgreSQL. RainbowKit, wagmi, WalletConnect and viem support SIWE identity on Robinhood Chain (4663). PostgreSQL also provides the durable task queue; a dedicated worker handles execution behind server gates and spending controls. Company records and tasks are stored off-chain.

## Run the extracted code

Requires Node.js 22+ and npm. `npm install --ignore-scripts`, then `npm test`. Run `npm run example` for a local lifecycle demonstration. Runtime dependencies: none. TypeScript 5.9.3 is the sole development dependency. No credentials, database or wallet are needed.

The tests cover the task transition matrix, employee identities and safe error fallbacks. They do not test the private server or establish production security.

## Contents and evidence

- `src/employees.ts`: six production provisioning templates.
- `src/task-state.ts`: extracted lifecycle contract with schema dependency removed.
- `src/task-errors.ts`: public error explanations.
- [Export manifest](docs/export-manifest.json): exact private checkpoint, paths, transformations and hashes.
- [Test evidence](docs/TEST-EVIDENCE.md) and [published file inventory](docs/PUBLIC-FILES.md).

All artwork is newly generated concept illustration, not a screenshot. Architecture and roadmap images are original editorial diagrams.

## Availability and licensing

No public autonomous work, browsing, code execution, external actions or multi-agent delegation is claimed. Roadmap items have no promised dates. No token, token economics or full decentralization is claimed. No independent security audit is established.

Selected public source code, examples, tests and their build configuration are licensed under [MIT](licenses/MIT.txt). Public technical documentation and this whitepaper are licensed under [CC BY 4.0](licenses/CC-BY-4.0.txt).

DOMOS logos, trademarks, branding and original artwork are **All Rights Reserved**. The private production application and unpublished proprietary implementation are excluded from these grants. See [LICENSE](LICENSE) for exact file scopes and [third-party notices](THIRD-PARTY-NOTICES.md).
