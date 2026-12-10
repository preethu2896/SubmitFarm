export const toolPages = [
  ['dr-checker','DR checker','Domain authority lookups require a licensed data provider.','provider'],
  ['bulk-dr','Bulk DR checker','Prepare domains for a batch authority lookup.','provider'],
  ['dr4-checker','Domain rating comparison','Compare provider-supplied domain rating data.','provider'],
  ['on-page-audit','On-page audit','Inspect pasted HTML for titles, descriptions, headings and image alternatives.','html'],
  ['geo-checker','AI readability checklist','Review whether pasted HTML gives readers and crawlers clear structure.','html'],
  ['keyword-ideas','Keyword ideas','Build a starting list of search questions from your own topic.','keywords'],
  ['seo-compare','SEO compare','Compare two pasted HTML documents without uploading them.','compare'],
  ['ai-prompts','AI agent prompts','Copy structured prompts for launch copy and directory submissions.','prompts'],
  ['og-checker','Open Graph checker','Inspect social sharing metadata in pasted HTML.','html'],
  ['dofollow-checker','Link relationship checker','Inspect links and rel attributes in pasted HTML.','html'],
  ['llms-txt-generator','llms.txt generator','Create a simple Markdown map from your product details.','llms'],
  ['serp-preview','Search result preview','Preview your own title, description and website address.','serp'],
] as const;
export const extraPages: Record<string, { title: string; lead: string; kind: string }> = {
  recent: { title: 'Recently added products', lead: 'Recently published products from independent makers.', kind: 'products' },
  top: { title: 'Most tested products', lead: 'Published products ordered by completed test-drives. Payment never changes organic order.', kind: 'top' },
  upcoming: { title: 'Upcoming launches', lead: 'Approved launches will appear here when publishing is connected. Private drafts are never exposed.', kind: 'empty' },
  weeks: { title: 'Launch archives', lead: 'Weekly results will appear here when the launch system is available.', kind: 'weeks' },
  founders: { title: 'Independent founders', lead: 'Meet the people behind published independent products.', kind: 'makers' },
  tags: { title: 'Browse product tags', lead: 'Find tools by category and pricing model.', kind: 'tags' },
  'tech-stack': { title: 'Technology and platforms', lead: 'Technology records will appear when verified product information is available.', kind: 'platforms' },
  countries: { title: 'Makers around the world', lead: 'Country discovery uses only locations makers explicitly choose to share.', kind: 'empty' },
  compare: { title: 'Compare products', lead: 'Evidence-backed product comparisons will appear when available.', kind: 'compare' },
  alternatives: { title: 'Explore alternatives', lead: 'A starting point for comparing product launch and discovery approaches.', kind: 'alternatives' },
  blog: { title: 'The launch notebook', lead: 'Practical guides for preparing a listing and asking for useful feedback.', kind: 'blog' },
  research: { title: 'Research and insights', lead: 'Research will be published with clear sources and methods.', kind: 'research' },
  'directory-submission': { title: 'A practical directory submission guide', lead: 'Prepare accurate product details, choose relevant directories, and track what actually happens.', kind: 'guide' },
};
export const articles = [
  { slug:'prepare-your-product-launch', title:'Prepare a product listing people can understand', body:['Start with a sentence that says who the product is for and what it helps them do. Add a screenshot that represents the current product.','Describe pricing and access honestly. If an account, payment, invitation or download is needed, say so before asking people to test it.','Choose one specific question for testers. Publish after the required eligible tests and moderation approval.'] },
  { slug:'directory-submission-checklist', title:'A checklist for useful directory submissions', body:['Choose directories whose audience fits the product. Verify eligibility, price and form requirements on the destination site.','Prepare a consistent product name, canonical URL, short description, category, contact email and approved image assets.','Track submitted, pending, rejected and live outcomes separately. A submitted form is not a published listing, and a listing does not guarantee traffic or rankings.'] },
  { slug:'ask-for-useful-feedback', title:'Ask a question a tester can answer', body:['Ask about one task, such as finding a pricing page or understanding the first screen. Give enough context for a useful response.','Feedback tags summarize an experience; a short concrete explanation gives the maker more to work with. Negative feedback counts as participation.','An elapsed test session is not proof of human attention. Treat accepted test counts as activity rather than certification.'] },
] as const;
export const alternativeNames: Record<string,string> = Object.fromEntries([['product-hunt','Product Hunt'],['betalist','BetaList'],['uneed','Uneed'],['devhunt','DevHunt'],['indie-hackers','Indie Hackers'],['alternativeto','AlternativeTo'],['listingbott','ListingBott'],['submit-juice','Submit Juice'],['ahrefs','Ahrefs'],['semrush','Semrush'],['moz','Moz'],['se-ranking','SE Ranking'],['ubersuggest','Ubersuggest'],['screaming-frog','Screaming Frog'],['canva','Canva'],['notion','Notion']]);
