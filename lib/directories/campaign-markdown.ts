import { directoryOffers } from '@/lib/offers';
import {
  assistantTargets, campaignComparison, campaignDescription, campaignFees, campaignQuestions,
  campaignSteps, campaignTerms, campaignTitle, compatibilityDescription, localBriefDescription, ownerActions,
} from './campaign-content';
import { publicDirectories } from './public-catalog';
import { campaignProductPath } from './campaign-products';

export function directoryCampaignMarkdown(): string {
  const plans = directoryOffers.map(({ id, name, price, count, features }) => [
    `### ${name} — $${price} one time`,
    '',
    `Coming soon. Up to ${count} relevant directory submissions.`,
    '',
    ...features.map(feature => `- ${feature}`),
    '',
    `[Prepare a product privately for ${name}](${campaignProductPath(id)}).`,
  ].join('\n'));

  return [
    `# ${campaignTitle}`,
    campaignDescription,
    campaignTerms,
    `[Explore all ${publicDirectories.length} researched directories](/directories).`,
    '## Bring your own AI.',
    compatibilityDescription,
    `Planned compatibility targets: ${assistantTargets.map(({ name }) => name).join(', ')}.`,
    '## Pick your plan.',
    ...plans,
    `${campaignFees} Starter will open first once coverage is verified.`,
    '## One prompt. More visibility.',
    'The planned campaign workflow',
    campaignSteps.map(([title, description], index) => `${index + 1}. **${title}** — ${description}`).join('\n'),
    ownerActions,
    '## On your own vs. SubmitFarm.',
    [
      '| Task | On your own | With SubmitFarm |',
      '| --- | --- | --- |',
      ...campaignComparison.map(([task, manual, assisted, planned]) =>
        `| ${task} | ${manual} | ${assisted}${planned ? ' (planned)' : ''} |`),
    ].join('\n'),
    '## Frequently asked questions',
    ...campaignQuestions.map(([question, answer]) => `### ${question}\n\n${answer}`),
    '## Ready to get your product discovered?',
    '[Explore the plans](/submit-to-directories#plans) · [Browse directories](/directories)',
    localBriefDescription,
    '[Prepare a local brief](/submit-to-directories#prepare-brief) · [Explore the local MCP prototype](/mcp)',
  ].join('\n\n') + '\n';
}
