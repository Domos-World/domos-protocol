# Security and availability

## Verified mechanisms

- SIWE: canonical EIP-4361 form; EOA signature recovery; domain, URI, chain 4663 and time validation. Nonces expire after five minutes and are consumed atomically to prevent replay.
- Sessions: random 256-bit tokens; only SHA-256 token hashes stored; expiry and revocation checked. Production cookies use Secure, HttpOnly, SameSite=Lax and the host-only prefix.
- CSRF: unsafe API methods enforce the configured application origin, with same-origin fetch metadata as the missing-Origin fallback.
- CSP: per-request script nonce and strict-dynamic; wallet network and frame origins are limited to the pages that use a wallet. Inline style attributes are an explicit exception. Development policy is less restrictive.
- Rate limiting: PostgreSQL fixed windows; trusted-proxy-aware address parsing; database failure refuses admission.
- Tenancy: authenticated company scope in services and composite database foreign keys.
- AI safety: kill switch, account grants, approved model/pricing, queue admission and persisted budget liabilities. Unknown outcomes are not automatically retried.

- Model keys: AES-256-GCM with a key derived per record and bound to the company, employee and provider. Only the last four characters are ever shown. Encryption is at rest on the server, not end to end.
- Agent gateway: pairing codes work once and expire after ten minutes; credentials are stored as hashes, scoped to one agent and revocable; the owner approves the connection and each task.
- Chain: the server reads and simulates only. It holds no wallet key and sends no transaction.

## For agent developers

- Treat task text as untrusted input. Approval of a task is not approval of a command, payment or signature.
- Keep the gateway credential and task lease in memory or a secret store. Never put them in prompts, results or logs.
- Send the credential only over HTTPS. `GatewayClient` refuses other origins, except this computer.
- Never report keys, seed phrases, signatures or session data in progress or results.

## Limitations

There has been no independent audit. Smart-contract wallets cannot sign in. Usage reported by an agent, and an agent's declared districts, are not verified. A receipt is treated as final when first read; reorganisations are not re-checked. Priors describes its contracts as experimental, and Oak Agent Kit is pre-audit software. The private server's security cannot be demonstrated from this repository alone.

## Responsible disclosure

Do not post secrets, user information or exploit details in public issues. Use GitHub's private vulnerability reporting option if it is enabled for this repository. Otherwise ask a maintainer to establish a private channel without including sensitive details. No dedicated security contact email is published here.

See [verification](VERIFICATION.md) for the distinction between release-record evidence and tests rerun for this export.
