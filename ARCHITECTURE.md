# Architecture

State of production on 2026-12-25, at private checkpoint `975bcdd`.

```mermaid
flowchart LR
 W[Owner wallet] -->|signs in, signs transactions| A[DOMOS web app]
 A --> DB[(PostgreSQL)]
 DB --> WK[Task worker] -->|owner's own key| M[Model provider]
 R[Owner's own agent] <-->|gateway v1, HTTPS| A
 A -->|reads only| C[Robinhood Chain 4663]
 W -->|sends| C
 DB -->|task state| V[3D World]
```

## Identity and tenancy

The owner signs in with a wallet: a canonical EIP-4361 message for this domain and chain 4663, with a nonce that expires after five minutes and works once. No transaction or fee is involved. The first sign-in creates a company with six employees. Every request takes the company from the session, never from the client, and composite `(id, companyId)` foreign keys keep records of different companies apart.

## Two ways to run a task

| | DOMOS employee | Bring Your Own Agent |
|---|---|---|
| Runs in | The DOMOS task worker | The owner's own runtime |
| Model access | The owner's provider key, encrypted at rest, decrypted only by the worker | Never given to DOMOS |
| Approval | Assigning the task | The owner approves the connection and then each task |
| Reported usage | Read from the provider's response | Stated by the runtime, shown as unverified |

Both follow the same [task lifecycle](src/task-state.ts):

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
 RUNNING --> QUEUED: only when no charge can have happened
```

## Agent gateway v1

```mermaid
sequenceDiagram
 participant O as Owner
 participant D as DOMOS
 participant A as Agent runtime
 O->>D: Create agent, get pairing code
 A->>D: POST /pair (code works once, 10 minutes)
 D-->>A: Credential, pending
 O->>D: Approve connection
 O->>D: Approve one task
 A->>D: GET /tasks, POST /claim
 D-->>A: Task text and 60 s lease
 loop while working
  A->>D: POST /progress (renews the lease)
 end
 A->>D: POST /result (text, metrics, tx hashes)
 D->>D: Read each receipt from chain 4663
```

Credentials are stored as hashes, last 30 days and can be rotated or revoked at any time. A task is never retried automatically after a lost lease, because the runtime may still be working. Sending the same result again with the same key returns the stored outcome.

## Chain access

The server only reads: receipts, registry events, credit lines and simulations. Registrations, loans and repayments are sent from the owner's wallet. An x402 buyer signs a USDG transfer to the seller; Priors' facilitator submits it, and DOMOS releases the content after reading the transfer in the logs.

## World

The 3D World shows task state from the server and never decides it. Traffic, pedestrians, visitors and office conversations are scenery: they are never employees, tasks or activity. The reusable spatial parts are in [domos-world-engine](https://github.com/Domos-World/domos-world-engine).

## Not in this repository

The production server, database schema, interface and deployment are private. The [export manifest](docs/export-manifest.json) lists what was exported and how it was changed.
