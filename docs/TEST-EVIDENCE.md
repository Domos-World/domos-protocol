# Test evidence

Run on 2026-12-25 for version 0.2.0.

| Check | Result |
|---|---|
| `npm ci --ignore-scripts`, build and `npm test` | 19 tests passed |
| `npm run example`, `npm run example:agent` | Completed |
| `npm run example:receipt` | Read a live ERC-8004 registration from Robinhood Chain |
| `npm audit` | 0 known vulnerabilities |
| This client against the private server's gateway code, on a local test database | Passed: pairing, approval, heartbeat, claim, lease renewal, result, refused second claim, failure |
| `schemas/agent-gateway.openapi.json` against the live file | Identical |

The tests cover the pairing, claim, renewal, cancellation, failure and lost-answer paths of the client; receipts, registrations and USDG settlement logs; cost parsing; all 36 task transitions; and the employee templates. They use an in-memory gateway and constructed logs, not the production server.

Not run: a paid model call, a mainnet transaction, a live x402 sale.
