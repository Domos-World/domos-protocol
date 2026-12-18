# Verified implementation architecture

Checkpoint: `ade7a22` (documentation), production application `267afc3`. Older private design notes contain superseded references to an in-memory limiter and synchronous execution; current source and the final release record take precedence.

```mermaid
flowchart TD
 W[EOA wallet / RainbowKit / WalletConnect] --> A[Next.js wallet verification]
 A --> S[Hash-stored session]
 S --> C[Company-scoped services]
 C --> DB[(PostgreSQL via Prisma)]
 UI[React / React Three Fiber world] --> C
 DB --> Q[Durable Task rows]
 Q --> WK[Dedicated leased worker]
 WK --> G[Authorization and budget recheck]
 G --> P[Provider boundary: publicly disabled]
 WK --> DB
```

## Authentication and provisioning

`wallet-auth-service.ts` issues a 128-bit nonce with five-minute expiry. It validates canonical SIWE form, application domain and URI, chain 4663, version and time window, then verifies an EOA signature. An atomic nonce deletion prevents replay. Registration mode gates new accounts. `auth-service.ts` provisions the user, company and six agents in a transaction; repeat sign-ins reuse the account. Session rotation and revocation support wallet switching.

## Tenant boundary

API and page authentication resolve the company from the session. Company ownership never comes from a client-supplied scope. Company-scoped service filters and composite `(id, companyId)` foreign keys protect child relationships. The database remains off-chain.

## World and layout persistence

A session-scoped snapshot includes allowlisted employee and task state without task input or artifacts. Client reconciliation avoids terminal-state regression. Decorative traffic and office life do not write business records. World Builder validates a strict versioned layout format; bounds, overlaps, elevator clearance and reachability are checked server-side. Layout writes compare revision numbers and reject stale writes with a conflict.

## Task lifecycle

```mermaid
stateDiagram-v2
 [*] --> CREATED
 CREATED --> QUEUED
 CREATED --> CANCELLED
 QUEUED --> RUNNING
 QUEUED --> CANCELLED
 RUNNING --> COMPLETED
 RUNNING --> FAILED
 RUNNING --> CANCELLED
 RUNNING --> QUEUED: safe recovery only
```

Admission is transactional and idempotent. A worker claims eligible rows with `FOR UPDATE SKIP LOCKED`, creates a run and assigns a lease token. Heartbeats renew the lease. Finalization checks the active lease before saving artifacts and settlement. Cancellation aborts an in-flight provider request where possible. Retrying a failed task creates a new task through admission checks.

## Execution and spending controls

The kill switch, provider configuration, account grants, suspension and approved model/pricing are checked before dispatch. No silent fallback to mock occurs for invalid real configuration. The worker records dispatch before the external request. Expired leases on a dispatched real request fail with unknown outcome rather than sending it again.

Budget admission serializes on a control row. Integer micro-USD reservations bound configured input/output costs with margin. Persisted liabilities enforce cumulative, daily, per-user and per-task caps. Settlement is idempotent: released means provably uncharged; settled records known actual cost; unresolved retains liability. Overspend suspends future real execution. Late charge evidence is still accounted for after a lease loss.

## Public availability

The infrastructure above is implemented privately. Public registration, world and management interfaces are enabled in the recorded release; real and mock execution are disabled. No internal deployment topology or operational identifiers are part of this export. See [export manifest](docs/export-manifest.json).
