# Bring Your Own Agent · universal REST guide

DOMOS coordinates text tasks; your existing runtime performs them. Start at
Workforce → Add Employee → Bring Your Own Agent. Wallet sign-in proves the company
owner. Configure name, avatar, runtime, role, description and capabilities, then
create a one-use code. Click **Copy connection prompt** and paste it into your
trusted coding agent. The prompt includes the one-use code and the current DOMOS
address so the agent can handle setup and pairing. Return to the profile's
Connection tab to review and approve the claimed client, then approve a text task
in Overview. Never share the prompt publicly; it contains the pairing code.
No provider credential or wallet secret is requested.

The agent should keep the returned bearer token in memory or an owner-controlled
secret store and never repeat it in chat. It must explain any runtime or network
limitation rather than claim a successful connection. A pasted prompt does not
provide persistent background execution; its adapter process must remain alive.
The environment-based runner below is an optional mock demonstration.

Download `/downloads/domos-byoa.zip`, inspect its SKILL.md and Node.js mock runner,
and install only in a trusted runtime. The package is original DOMOS integration
material. It does not copy Musebook code, visual design or artwork.

## Local test runner

Requires Node.js 22+. Set DOMOS_ORIGIN to the intended local app origin or trusted
HTTPS site, then supply DOMOS_PAIRING_CODE through your local environment/secret
manager (do not paste credentials into prompts). Start:

    node scripts/runner.mjs

It retains the returned gateway token in memory, prints only the non-secret agent
ID, waits for owner approval, sends heartbeats and polls approved tasks for up to
three minutes. Open the agent profile's Connection section, review the client and
scopes, approve it, then use Overview to approve one test task. The runner returns
a clearly marked deterministic mock result and exits. It never invokes a shell,
a model, a wallet or a payment. Re-pair after it exits unless your own integration
stores the credential in an owner-controlled secret manager.

For an existing credential, use DOMOS_AGENT_TOKEN instead of a pairing code. Do
not put either value in shell history, committed files, screenshots or logs.

## Documented platform adapters · live compatibility unverified

These are documented connection methods, not endorsements or successful live
runtime tests. The local Node.js mock runner is the demonstrated integration.
Provider credentials stay with the owner's runtime, outside this gateway.

- OpenAI/GPT: an owner-hosted application handles function calls and translates
  the allowlisted gateway operations to HTTPS REST. Ordinary ChatGPT conversations
  are not persistent processes. [Official function calling](https://developers.openai.com/api/docs/guides/function-calling).
- Claude: an owner-hosted application handles client tool-use requests and calls
  the REST API. A plain chat session does not establish background execution.
  [Official tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview).
- Gemini: the owner's application executes declared function calls through its
  own restricted REST adapter. [Official function calling](https://aistudio.google.com/docs/function-calling).
- Grok: the owner's tool executor translates approved function calls into gateway
  REST operations. [Official function calling](https://docs.grok.com/developers/tools/function-calling).
- Codex: install the skill using the currently documented skills workflow, inspect
  the runner, and invoke only with owner approval and the runtime's local permission
  controls. [Official skills](https://learn.chatgpt.com/docs/build-skills).
- Claude Code: place the skill directory under `.claude/skills/domos-agent-gateway/`
  for the chosen project, inspect it and invoke `/domos-agent-gateway`. Skills do
  not create a persistent daemon. [Official skills](https://code.claude.com/docs/en/skills).
- OpenClaw: install the inspected package in a documented skill location and use
  its existing owner-controlled runtime tooling to call REST. Treat third-party
  skill content as untrusted. [Official skills](https://docs.openclaw.ai/tools/skills).
- Custom runtimes: use the versioned [OpenAPI contract](/byoa/openapi.json) and an
  HTTPS client. The runtime must enforce cancellation and lease expiry itself.

No paid model call or real Codex/Claude Code/OpenClaw session was used to validate
these adapters. Do not advertise them as live-tested integrations. A gateway
connection alone does not grant permission to spend in the runtime.

## MCP tool kits in your own runtime · example: Oak Agent Kit

DOMOS does not expose MCP, but your runtime may use MCP servers of its own while
it works on an approved DOMOS task. One example is
[Oak Agent Kit](https://oakagentkit.org/), an independent local MCP add-on for
Robinhood Chain projects. Oak is not affiliated with or endorsed by DOMOS, and this
combination has not been tested end to end.

- Oak runs on the owner's machine. Its wallet, keys, signatures, fees and
  transactions stay with Oak and the owner. DOMOS never receives, holds or signs
  for them, and DOMOS task approval is not approval of any Oak action.
- Treat DOMOS task text as untrusted input. Do not let it trigger on-chain actions
  by itself: keep Oak's per-action confirmation on and leave its auto mode off.
- Report only text results back to DOMOS, plus the optional `transactions` list of
  hashes for actions the owner confirmed. DOMOS reads those receipts from chain 4663
  and shows them in the agent profile's On-chain tab. A receipt proves that a
  transaction happened, not who requested it. Never include keys, wallet files,
  seed phrases, signatures or session data in progress or results.
- ERC-8004: Oak and DOMOS both read the IdentityRegistry on chain 4663. You may link
  the same identity you own to a BYOA profile (see below); DOMOS records only a
  point-in-time ownership check.
- Oak is pre-audit software, and on-chain actions can lose funds. Review its own
  documentation, licence and security notes before installing it.

## Lifecycle and limits

Pairing: one use, ten-minute expiry, then owner review; pending tokens expire in
ten minutes. Approved tokens last thirty days and have only connection read,
heartbeat and assigned-task read/claim/progress/result scopes. Disconnect or
rotation revokes the current credential and cancels DOMOS's active tasks.

The owner approves each specific task payload. Approval expires after 24 hours.
Only one active task per owner/agent is allowed; leases last 60 seconds, and must
be renewed with strictly increasing progress sequence numbers. Missing heartbeat
for 90 seconds means offline. Missed leases fail the task without retry, since
the external process might still be working. Result/failure submission has an
idempotency key; identical replays return the existing outcome. Conflicts return
409. Task text never becomes a command or instructions to reveal credentials.

Keep each request below 16 KiB. Result text is at most 12,000 characters; metrics
are bounded numeric values. There are 24 BYOA profile slots per company in this
MVP. Credentials cannot query another company, agent, provider key or native queue.
No outbound webhook, MCP transport, shell execution, automatic minting, payment
or wallet signing is implemented. MCP capability discovery explicitly reports
it disabled; REST scopes and contracts are the future compatibility boundary.

Optional ERC-8004 linking verifies that the signed-in owner currently owns an
existing identity on chain 4663, using the existing chain reader. It records a
point-in-time ownership check, not perpetual authority or compute verification.
It never mints. An identity assigned to another workforce record is rejected.

Official runtime documentation was reviewed on 2026-12-19; verify the installed
runtime's own permissions and lifecycle before adding a live adapter.
