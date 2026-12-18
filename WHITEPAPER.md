# DOMOS whitepaper

Technical edition · 18 December 2026 · implementation checkpoint `ade7a22`

## Introduction

DOMOS brings the structure of a company into a navigable digital headquarters. Users establish a workspace, meet six employee profiles and configure their surroundings. The world gives company information a spatial form.

Public Preview is live. Public wallet registration is enabled. Live AI execution and mock execution are disabled in the last verified release (2026-12-17). This package does not re-attest runtime configuration today.

## Problem

Tools for planning, writing, research and analysis often leave users coordinating disconnected interfaces. DOMOS explores a shared company context and a consistent place to organize employees and tasks. This is a product thesis, not a measured productivity claim.

## Product vision

The long-term goal is a workspace where people direct bounded AI work with clear accountability. The current preview establishes identity, company provisioning, employee profiles and a living environment. Future execution must preserve consent, tenancy and budget boundaries.

## Digital company model

An authenticated user owns a default company. Six agents are provisioned from shared templates. Tasks, runs, artifacts, activity and usage belong to the company. Composite database relationships prevent cross-company references; services derive scope from the authenticated session.

## AI workforce architecture

Chief of Staff, Developer, Researcher, Marketing Specialist, Data Analyst and Content Writer have distinct instructions. The execution infrastructure supports a provider boundary and versioned role prompts. Existing roles have no browsing, code execution, external-service or delegation tools. Simulated social life does not demonstrate real collaboration.

## Interactive world

Three.js and React Three Fiber render a headquarters and city. Navigation, an elevator and decorative inhabitants create ambient activity. Backend snapshots drive task visuals; visual state is never an authority for task completion. Planned destination buildings are information surfaces, not operational services.

## Company customization

World Builder edits supported furniture and layouts. Server validation checks geometry and navigability, and revision-based writes reject stale saves. This is not arbitrary architectural modeling or ownership of on-chain land.

## Wallet identity

SIWE verifies a canonical, expiring message for the configured application domain and chain 4663. A wallet signature establishes identity without a transaction or gas payment. Standard EOA wallets are supported; contract-wallet signatures are not supported in this checkpoint.

## Execution infrastructure

The task row acts as a durable PostgreSQL job. Admission checks feature availability, authorization, queue capacity and budget. A worker leases queued tasks, rechecks permission before dispatch and finalizes through a lease-aware transaction. Ambiguous charged outcomes remain liabilities and are not automatically retried. Infrastructure implementation does not mean public execution is enabled.

## Security principles

Use expiring single-use nonces, hash-stored sessions, same-origin mutation checks, database-backed rate limits and company-scoped access. AI reservations use integer micro-USD and persisted liabilities. Limits and kill switches fail closed. These mechanisms require ongoing testing and do not constitute an independent audit.

## Development roadmap

See [Roadmap](ROADMAP.md). Live execution activation precedes potential multi-agent collaboration, executive meetings, automation and company memory. Future district concepts include research, media, training, recruitment and marketplace destinations. No schedule or investment return is promised.

## Current limitations

Public AI and mock execution are off. The full server is private. No public contracts, token economy, decentralized storage or autonomous business operations are established. Browser rendering varies by hardware. Public code is MIT-licensed; documentation is CC BY 4.0. Artwork and branding remain All Rights Reserved; unpublished production code is excluded. Researchers should distinguish locally runnable excerpts from private release evidence.
