# Security and availability

## Verified mechanisms

- SIWE: canonical EIP-4361 form; EOA signature recovery; domain, URI, chain 4663 and time validation. Nonces expire after five minutes and are consumed atomically to prevent replay.
- Sessions: random 256-bit tokens; only SHA-256 token hashes stored; expiry and revocation checked. Production cookies use Secure, HttpOnly, SameSite=Lax and the host-only prefix.
- CSRF: unsafe API methods enforce the configured application origin, with same-origin fetch metadata as the missing-Origin fallback.
- CSP: per-request script nonce and strict-dynamic; wallet network/frame origins limited to login. Inline style attributes are an explicit exception. Development policy is less restrictive.
- Rate limiting: PostgreSQL fixed windows; trusted-proxy-aware address parsing; database failure refuses admission.
- Tenancy: authenticated company scope in services and composite database foreign keys.
- AI safety: kill switch, account grants, approved model/pricing, queue admission and persisted budget liabilities. Unknown outcomes are not automatically retried.

## Limitations

Public live and mock execution are disabled. No independent audit is evidenced. Contract wallets are unsupported. Wallet SDK dependencies had residual transitive advisories in the recorded release; no fresh full dependency audit is claimed here. Client rendering and decorative behavior are not security boundaries. This repository publishes only selected pure modules and cannot independently demonstrate the full private server's security.

## Responsible disclosure

Do not post secrets, user information or exploit details in public issues. Use GitHub's private vulnerability reporting option if it is enabled for this repository. Otherwise ask a maintainer to establish a private channel without including sensitive details. No dedicated security contact email is published here.

See [verification](VERIFICATION.md) for the distinction between release-record evidence and tests rerun for this export.
