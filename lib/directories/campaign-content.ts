export const campaignTitle = 'Get your product discovered everywhere.';
export const campaignDescription = 'Submit your product to relevant directories using your own AI assistant. Save hours of repetitive work, build visibility and discover new backlink opportunities.';
export const campaignTerms = 'One-time payment. No subscription. No SubmitFarm launch required.';
export const campaignFees = 'Each package covers one product. Third-party directory fees are separate and require your approval.';
export const localBriefDescription = 'This prototype creates a brief in your browser for the local MCP setup. Paid campaigns and hosted MCP access are coming soon.';
export const compatibilityDescription = 'The planned SubmitFarm MCP service will give your assistant one managed connection, with no self-hosting required.';
export const assistantTargets = [
  { name: 'Claude Code', icon: '/brand/assistants/claude-code.png' },
  { name: 'Codex', icon: '/brand/assistants/codex.png' },
  { name: 'Google Antigravity', icon: '/brand/assistants/antigravity.svg' },
] as const;

export const campaignSteps = [
  ['Get your MCP access', 'Choose your product and a directory submission package.'],
  ['Connect your assistant', 'Follow the setup instructions to connect SubmitFarm MCP to your compatible AI assistant.'],
  ['Approve and submit', 'Your assistant follows directory-specific guides, performs permitted submissions and reports campaign progress.'],
] as const;

export const ownerActions = 'You handle any required logins, verification, CAPTCHAs, badge installation, payments and manual-only submissions.';

export const campaignComparison = [
  ['Finding directories', 'Manual research', 'Relevant directory matching', true],
  ['Domain authority', 'Checking websites individually', 'Verified DR data in the catalogue', false],
  ['Submission requirements', 'Reading each directory’s instructions', 'Maintained submission guides for select directories', false],
  ['Form submission', 'Repetitive manual work', 'AI-assisted execution where permitted', true],
  ['Duplicate prevention', 'Manual listing checks', 'Campaign duplicate checks', true],
  ['Tracking', 'Spreadsheets and notes', 'Centralized campaign dashboard', true],
  ['Backlinks', 'Individual verification', 'Backlink reporting', true],
  ['Setup', 'Managing your own workflow', 'Managed MCP connection', true],
] as const;

export const campaignQuestions = [
  ['Do I need to launch on SubmitFarm first?', 'No. Directory submissions are an independent service. You only need a SubmitFarm account and an eligible product website.'],
  ['How does SubmitFarm submit my product?', 'You connect SubmitFarm MCP to your AI assistant. It uses our directory data, product information and submission guides to perform permitted submissions.'],
  ['Which AI assistants can I use?', 'Claude Code, Codex and Google Antigravity are our initial compatibility targets. Your assistant needs MCP support and appropriate browser or API capabilities.'],
  ['Do I need technical knowledge?', 'We will provide step-by-step connection instructions and a ready-to-copy prompt. Some initial configuration may be required.'],
  ['Which directories will my product be submitted to?', 'Directories are matched using relevance, eligibility, domain authority, requirements and permitted submission methods. Customers review the destinations before approving a campaign.'],
  ['Do I need to do anything during submissions?', 'Some directories require login, verification, CAPTCHA, badge installation or manual approval. Your assistant requests your help when necessary.'],
  ['Will my Domain Rating increase?', 'Directory listings can create backlink and discovery opportunities. We cannot guarantee DR increases, rankings or website traffic.'],
  ['Will every backlink be dofollow?', 'No. Link attributes depend on the directory and listing tier. Actual attributes are reported when verified.'],
  ['Are there additional directory fees?', 'We prioritize suitable free options. Third-party fees are separate and require approval.'],
  ['How long do submissions take?', 'Execution depends on the assistant, directory requirements and owner actions. Editorial review and publication can take days or weeks.'],
  ['Can I track my submissions?', 'The planned dashboard distinguishes submitted, awaiting action, under review, live and unsuccessful destinations.'],
  ['Is this a subscription?', 'No. Each package is a one-time purchase for one product, subject to campaign access terms.'],
  ['Is directory approval guaranteed?', 'No. Each directory independently decides whether to accept and publish a product.'],
  ['What if my product is already listed?', 'Existing listings are checked before submission. Duplicates are skipped and do not count as new completed submissions.'],
] as const;
