import type { CatalogFilters, Category, CropStage, Product } from '@/types/product';

export const categories: readonly Category[] = [
  { slug: 'productivity', name: 'Productivity', description: 'Make a little more room for the work that matters.', guidance: 'Look for tools that fit your existing workflow, make onboarding straightforward, and explain how your data is handled.' },
  { slug: 'developer-tools', name: 'Developer tools', description: 'Thoughtful tools for people who build things.', guidance: 'Compare supported environments, documentation, integration effort, and the problem each tool solves.' },
  { slug: 'design', name: 'Design', description: 'Small tools for a sharper creative process.', guidance: 'Check supported formats, accessibility features, export options, and whether the tool fits your design process.' },
  { slug: 'marketing', name: 'Marketing', description: 'Find your people and tell a better story.', guidance: 'Consider the audience, permissions required, reporting quality, and how results are measured.' },
  { slug: 'artificial-intelligence', name: 'AI tools', description: 'Useful applications of AI, made by independent makers.', guidance: 'Review data use, output limitations, human review options, and the actual work a tool helps you complete.' },
  { slug: 'analytics', name: 'Analytics', description: 'Understand what is happening. Decide what comes next.', guidance: 'Evaluate collection methods, data retention, reporting accuracy, and which decisions the measurements support.' },
  {"slug": "sales", "name": "Sales and CRM", "description": "Explore independent sales and crm products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "finance", "name": "Finance", "description": "Explore independent finance products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "ecommerce", "name": "E-commerce", "description": "Explore independent e-commerce products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "education", "name": "Education", "description": "Explore independent education products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "health", "name": "Health and fitness", "description": "Explore independent health and fitness products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "communication", "name": "Communication", "description": "Explore independent communication products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "writing", "name": "Writing and content", "description": "Explore independent writing and content products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "video-audio", "name": "Video and audio", "description": "Explore independent video and audio products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "security", "name": "Security and privacy", "description": "Explore independent security and privacy products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "no-code", "name": "No-code", "description": "Explore independent no-code products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "community", "name": "Social and community", "description": "Explore independent social and community products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "hiring", "name": "Hiring and HR", "description": "Explore independent hiring and hr products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "customer-support", "name": "Customer support", "description": "Explore independent customer support products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
  {"slug": "consumer", "name": "Consumer apps", "description": "Explore independent consumer apps products.", "guidance": "Review audience fit, pricing, access requirements and data handling before trying a tool."},
];

// Fictional fixtures only. Never mix these with a production catalog or real metrics.
export const products: readonly Product[] = [
  { id: 'sample-1', slug: 'margin', name: 'Margin', tagline: 'A calmer place for your everyday notes.', description: 'Margin is a fictional note-taking product used to demonstrate SubmitFarm. Its example workspace brings daily notes and small projects together without a complicated setup.', audience: 'Independent makers who want one simple place to think and plan.', features: ['Daily notes and lightweight project spaces', 'Search across your workspace', 'Export notes in a portable format'], categories: ['productivity'], pricing: 'Freemium', platform: 'Web', maker: 'Alex Chen', color: 'sage', completed_test_count: 2, outbound_click_count: 18, published_at: '2026-11-28T09:00:00Z', is_sample: true },
  { id: 'sample-2', slug: 'patchwork', name: 'Patchwork', tagline: 'Ship your next release with a clearer changelog.', description: 'Patchwork is a fictional developer tool for organizing release notes. This example listing shows how a maker can explain a focused product and ask for onboarding feedback.', audience: 'Small software teams sharing frequent product updates.', features: ['A release-note editor', 'Changes organized by project', 'A public update page'], categories: ['developer-tools'], pricing: 'Open source', platform: 'Web', maker: 'Maya Patel', color: 'peach', completed_test_count: 4, outbound_click_count: 26, published_at: '2026-11-27T12:00:00Z', is_sample: true },
  { id: 'sample-3', slug: 'framekit', name: 'Framekit', tagline: 'Turn a rough idea into a useful starting point.', description: 'Framekit is a fictional design workspace for early interface exploration. This example demonstrates a listing with several concrete features and an audience description.', audience: 'Designers and founders exploring new interface ideas.', features: ['Reusable layout elements', 'A shared visual workspace', 'Exportable design references'], categories: ['design'], pricing: 'Free', platform: 'Web', maker: 'Sofia Reyes', color: 'lavender', completed_test_count: 8, outbound_click_count: 41, published_at: '2026-11-26T11:00:00Z', is_sample: true },
  { id: 'sample-4', slug: 'little-signal', name: 'Little Signal', tagline: 'Know which pages help people take the next step.', description: 'Little Signal is a fictional website analytics tool. This sample profile illustrates how a product can describe its purpose without making unsupported performance claims.', audience: 'Makers who want understandable website reports.', features: ['Page-level activity reports', 'Simple event breakdowns', 'Readable weekly summaries'], categories: ['analytics', 'marketing'], pricing: 'Paid', platform: 'Web', maker: 'Theo Williams', color: 'blue', completed_test_count: 12, outbound_click_count: 63, published_at: '2026-11-25T10:00:00Z', is_sample: true },
  { id: 'sample-5', slug: 'tinker', name: 'Tinker', tagline: 'Your next side project starts with a smaller task.', description: 'Tinker is a fictional planning assistant that breaks a project idea into manageable steps. It is sample content, not a product endorsement.', audience: 'Solo builders planning a small new project.', features: ['Editable project outlines', 'Suggested next steps', 'Notes attached to each task'], categories: ['artificial-intelligence', 'productivity'], pricing: 'Freemium', platform: 'Web', maker: 'Jamie Park', color: 'yellow', completed_test_count: 29, outbound_click_count: 112, published_at: '2026-11-24T14:00:00Z', is_sample: true },
  { id: 'sample-6', slug: 'postleaf', name: 'Postleaf', tagline: 'A simple home for your product updates.', description: 'Postleaf is a fictional publishing tool for sharing progress. This sample lets you explore a mature growth stage without representing real community activity.', audience: 'Independent teams writing about their work.', features: ['A lightweight publishing editor', 'An archive of product updates', 'Shareable article pages'], categories: ['marketing'], pricing: 'Freemium', platform: 'Web', maker: 'Noor Ali', color: 'pink', completed_test_count: 78, outbound_click_count: 246, published_at: '2026-11-23T08:00:00Z', is_sample: true },
];

export const PAGE_SIZE = 6;
export function growthStage(count: number, published = true): CropStage {
  if (!published) return 'seed';
  if (count >= 75) return 'golden_harvest';
  if (count >= 25) return 'tree';
  if (count >= 6) return 'crop';
  return 'sprout';
}
export const stageNames: Record<CropStage, string> = { seed: 'Seed', sprout: 'Sprout', crop: 'Crop', tree: 'Tree', golden_harvest: 'Golden Harvest' };
export function stageAsset(stage: CropStage): string { return `/illustrations/${stage === 'golden_harvest' ? 'golden-harvest' : stage}.png`; }
export function getProduct(slug: string): Product | undefined { return products.find(product => product.slug === slug); }
export function getCategory(slug: string): Category | undefined { return categories.find(category => category.slug === slug); }
export interface PopulatedCategory {
  category: Category;
  count: number;
}
/** Returns populated categories in deterministic taxonomy order, excluding zero-count entries. */
export function getPopulatedCategories(list: readonly Product[] = products, limit = 6): PopulatedCategory[] {
  const populated: PopulatedCategory[] = [];
  for (const category of categories) {
    const count = list.filter(product => product.categories.includes(category.slug)).length;
    if (count > 0) {
      populated.push({ category, count });
      if (populated.length >= limit) break;
    }
  }
  return populated;
}
export function parseFilters(params: Record<string, string | string[] | undefined>): CatalogFilters {
  const read = (key: string): string => typeof params[key] === 'string' ? params[key] : '';
  const sort = read('sort');
  const page = Number(read('page'));
  return { query: read('q').slice(0, 120), category: read('category'), pricing: read('pricing'), sort: sort === 'newest' || sort === 'most-tested' ? sort : 'needs-feedback', page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}
export function filterProducts(filters: CatalogFilters): Product[] {
  const query = filters.query.trim().toLowerCase();
  return products.filter(p => (!query || `${p.name} ${p.tagline} ${p.description}`.toLowerCase().includes(query)) && (!filters.category || p.categories.includes(filters.category)) && (!filters.pricing || p.pricing === filters.pricing)).sort((a, b) => {
    const count = filters.sort === 'most-tested' ? b.completed_test_count - a.completed_test_count : filters.sort === 'needs-feedback' ? a.completed_test_count - b.completed_test_count : 0;
    return count || Date.parse(b.published_at) - Date.parse(a.published_at) || a.id.localeCompare(b.id);
  });
}
