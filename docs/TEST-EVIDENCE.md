# Test evidence

Executed 2026-12-18 for this export using Node.js 22.23.5 and the existing TypeScript 5.9.3 compiler. Compilation passed; Node test runner reported 3 tests passed, 0 failed. The lifecycle test covers all 36 status pairs, including terminal-state immutability and permitted safe recovery. Other tests check six unique employee templates, stated tool limits, role lookup, and unknown-error fallback.

Command from the public package: `npm test` after `npm install --ignore-scripts`. During preparation, the existing local compiler was used to avoid a network install. A fresh package install has not been executed here. There are no runtime dependencies. Build output is ignored and need not be published.

Private release evidence, not rerun during export: `docs/PROGRESS.md` at `ade7a22` records wallet integration 13/13, unit 121/121 at the wallet checkpoint, and signed-in production validation for public provisioning, tenant isolation and disabled execution. The recorded controlled live-provider check at `bb51fa6` is historical, not current public access. No full application suite or fresh production mutation was performed for this package.
