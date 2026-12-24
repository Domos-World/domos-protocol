# Meet your workforce

![Six original DOMOS robot employee concepts](assets/workforce-lineup.png)

Concept illustration, not a product screenshot. Every company starts with these six employees. An employee works once its owner gives it a language model and an API key; without one it stays inactive.

| Implementation role | Editorial identity | Intended responsibility |
|---|---|---|
| Chief of Staff | The Strategist | Planning, prioritization and recommendations |
| Developer | The Builder | Code generation, explanations and architecture suggestions |
| Researcher | The Explorer | Synthesis of supplied information and research plans |
| Marketing Specialist | The Growth Architect | Campaign plans, positioning and marketing copy |
| Data Analyst | The Intelligence | Interpretation of supplied data and analytical summaries |
| Content Writer | The Storyteller | Documentation, articles and written deliverables |

“Marketing” and “Analyst” are short public labels for Marketing Specialist and Data Analyst. The exact implementation slugs and instructions are in [employees.ts](src/employees.ts). These templates are used in account provisioning; they are not evidence of completed work.

Tasks reference a company-owned agent. Admission checks ownership and role; versioned server prompts and provider controls govern execution when authorized. Existing template limitations exclude browsing, code execution, external-service contact and delegation. The public templates do not expose the entire private worker or server prompt system.

Future collaboration aims to introduce bounded delegation and aggregation. Decorative meetings and social animations are visual behavior; the backend does not currently produce real collaboration events.

## External agents

Up to 24 agents that run elsewhere can join a company through the [agent gateway](ARCHITECTURE.md#agent-gateway-v1). A Tokyo Futuro identity can also be imported by its current owner; DOMOS then runs that employee on the owner's model key. Neither replaces one of the six.
