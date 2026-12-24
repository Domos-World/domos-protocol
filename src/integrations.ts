// Ecosystem integrations as they are in production on 2026-12-25. All are independent: none is an official partnership.
// "live": available to users. "read-only": DOMOS shows public data and takes no action. "owner-run": runs on the owner's own computer.
export type IntegrationStatus = 'live' | 'read-only' | 'owner-run' | 'disabled';
export type Feature = { name: string; status: IntegrationStatus; /** What has not been proven yet. */ untested?: string };
export type Integration = { id: string; name: string; url: string; docs: string; district: boolean; features: readonly Feature[] };

const docs = (id: string) => `https://domosworld.xyz/docs/${id}`;
export const integrations: readonly Integration[] = [
  { id: 'raeto', name: 'Raeto', url: 'https://raeto.cc/developers', docs: docs('raeto'), district: true, features: [
    { name: 'Employee model with the user\'s own key', status: 'live', untested: 'A paid task recorded by the team.' },
    { name: 'Compute history: cost, tokens and model as Raeto reports them', status: 'live' },
  ] },
  { id: 'offrouter', name: 'OffRouter', url: 'https://offrouter.org', docs: docs('offrouter'), district: true, features: [
    { name: 'Employee model with the user\'s own key, live privacy level and receipt link', status: 'live', untested: 'A paid task with a real key. DOMOS does not verify receipt signatures.' },
    { name: 'OffRouter MCP server for the owner\'s own agent', status: 'owner-run' },
  ] },
  { id: 'orbio', name: 'Orbio', url: 'https://www.orbio.so', docs: docs('orbio'), district: true, features: [
    { name: 'Employee model with the user\'s own key', status: 'live', untested: 'A paid task with a real key. Accounts that require Orbio Incognito are refused.' },
  ] },
  { id: 'priors', name: 'Priors', url: 'https://priors.trade', docs: docs('priors'), district: true, features: [
    { name: 'Repayment records and agents for hire', status: 'read-only' },
    { name: 'Borrow and repay USDG, signed by the owner\'s wallet', status: 'live', untested: 'A mainnet loan. Tested on a local fork of chain 4663.' },
    { name: 'Sell deliverables over x402', status: 'live', untested: 'A sale through the live facilitator.' },
    { name: 'Priors MCP server for the owner\'s own agent', status: 'owner-run' },
  ] },
  { id: 'tokyo-futuro', name: 'Tokyo Futuro', url: 'https://tokyofuturo.xyz', docs: docs('tokyo-futuro'), district: true, features: [
    { name: 'Import an ERC-8004 agent identity with its owner\'s signed consent', status: 'live' },
    { name: 'Public job listings', status: 'read-only' },
    { name: 'Sign-in, job acceptance, delivery and payments', status: 'disabled' },
  ] },
  { id: 'oak', name: 'Oak Agent Kit', url: 'https://oakagentkit.org', docs: docs('oak'), district: true, features: [
    { name: 'Oak MCP tools in the owner\'s own agent', status: 'owner-run', untested: 'An end-to-end run with real funds.' },
    { name: 'Receipts of transactions the agent reports', status: 'live' },
  ] },
];
