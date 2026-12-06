export interface ContentSection { title: string; paragraphs: readonly string[]; }
export interface ContentPage { title: string; description: string; lead: string; sections: readonly ContentSection[]; }
export const contentPages: Record<string, ContentPage> = {
  'how-it-works': {
    title: 'A little feedback goes a long way.', description: 'How to submit a product, test three other tools, and launch on SubmitFarm.', lead: 'A community exchange for people building something of their own. Give a little useful feedback. Make room for your next launch.',
    sections: [
      { title: 'Start with your product.', paragraphs: ['Paste your website URL, review the details, choose a category, and add screenshots. Your listing stays a private draft while you get it ready.'] },
      { title: 'Try three other products.', paragraphs: ['Test three different products by other makers. Each test has a minimum 15-second interval and a feedback tag. Add a short comment when you have something useful to share.', 'The interval is checked on the server. It does not prove human attention or measure time inside another website. Honest negative feedback counts too.'] },
      { title: 'Put down roots.', paragraphs: ['Once the listing is approved and three eligible credits are available, publish it. Each credit can be used once. Paying for a spotlight never skips this step.'] },
      { title: 'Keep learning.', paragraphs: ['Read feedback in your dashboard and improve your product. Recommendations prioritize listings with fewer completed tests, without promising a particular number of reviews or visitors.', 'A published product starts as a Sprout. At 6 completed tests it becomes a Crop, at 25 a Tree, and at 75 a Golden Harvest. Growth represents participation, not a quality rating.'] },
    ],
  },
  rules: {
    title: 'Good feedback. Fair ground.', description: 'SubmitFarm submission, feedback, ranking, and sponsorship rules.', lead: 'A few clear rules keep the exchange useful for everyone.',
    sections: [
      { title: 'Bring something people can try.', paragraphs: ['Submit an accessible product with an accurate description. No malware, impersonation, misleading claims, or unlawful content. Listing approval is required before publication.'] },
      { title: 'Give before you launch.', paragraphs: ['Complete three eligible tests of distinct products owned by other makers. Self-tests do not count. One test per product per account per UTC calendar day is accepted. Launch credits can be consumed once.'] },
      { title: 'Be specific and respectful.', paragraphs: ['Choose a truthful feedback tag. A comment is optional; useful comments describe what you tried, where you got stuck, or what became clearer. Report abuse rather than posting personal attacks.'] },
      { title: 'Understand the ranking.', paragraphs: ['Needs feedback prioritizes fewer completed tests; ties may be shuffled in the live recommendation system. Most tested sorts by completed-test count, then newest publication, then product ID. Payment and feedback sentiment never change these scores.'] },
      { title: 'Know what sponsorship buys.', paragraphs: ['A spotlight is a labelled placement, separate from community results. It does not buy reviews, organic rank, a growth stage, or a launch-gate bypass. No visitor or sales total is guaranteed.'] },
      { title: 'Moderation is part of the work.', paragraphs: ['Admins review reports and may hide abusive listings or feedback. Invalidated feedback is removed from public counts. Already-used credits affected by abuse require an admin review.'] },
    ],
  },
  faq: {
    title: 'A few things you might be wondering.', description: 'Answers about SubmitFarm launches, feedback, growth stages, and one-time payments.', lead: 'Straight answers before you plant your product.',
    sections: [
      { title: 'Is launching free?', paragraphs: ['Yes. The planned free launch includes a permanent listing, participation in the feedback exchange, and basic statistics. Publication requires approval and three eligible tests.'] },
      { title: 'Why do I need to test three products?', paragraphs: ['The exchange works when makers contribute feedback as well as receive it. Your three tests must cover three different products by other makers. Each credit can be used for one launch.'] },
      { title: 'Am I guaranteed visitors or reviews?', paragraphs: ['No. We recommend products that need feedback, but do not guarantee reviews, visitors, customers, backlinks, search rankings, or AI citations.'] },
      { title: 'What does a completed test-drive mean?', paragraphs: ['An accepted test has a signed, session-bound challenge, a server-checked interval of at least 15 seconds, and a feedback tag. This is not proof of human attention or time spent using an external site.'] },
      { title: 'Can I pay to rank higher?', paragraphs: ['No. Paid spotlights are separate sponsored placements. They never alter community ranking, review allocation, growth stages, or the three-test requirement.'] },
      { title: 'Are payments subscriptions?', paragraphs: ['No. All planned purchases are one-time payments. Spotlights expire without automatic renewal. Purchases are not available in this preview.'] },
      { title: 'What if a website will not open in the preview?', paragraphs: ['The test-drive flow will provide an external-tab fallback. We will not weaken a site’s embedding protections to force it into an iframe.'] },
      { title: 'Are these real products?', paragraphs: ['The current catalog contains clearly labelled fictional examples. Their names, makers, features, and activity counts are sample data. Authentication and the live exchange are not connected yet.'] },
    ],
  },
  about: {
    title: 'Built for the things you are building.', description: 'Why SubmitFarm exists and how its feedback exchange works.', lead: 'Launching is a beginning. Useful feedback gives you somewhere to go next.',
    sections: [
      { title: 'A place to try each other’s work.', paragraphs: ['SubmitFarm is being built for independent founders, small software teams, and curious people who enjoy trying new tools. The idea is simple: contribute feedback to other makers, then launch your own product.'] },
      { title: 'The farm is a way to see progress.', paragraphs: ['Plant illustrations reflect completed community tests. They add a little personality without replacing clear descriptions, useful feedback, or accessible discovery. A directory view is always available alongside the farm.'] },
      { title: 'A straightforward business model.', paragraphs: ['The planned platform is funded by optional, clearly labelled spotlights and manual directory submission work. All purchases are one-time. Community ranking remains independent of payment.'] },
      { title: 'Where we are today.', paragraphs: ['This is the first public-interface preview. The catalog is fictional sample content. Live accounts, moderation, test verification, and purchases will be connected in subsequent build phases.'] },
    ],
  },
  contact: {
    title: 'Let’s keep the conversation open.', description: 'SubmitFarm contact and support availability.', lead: 'Support should be easy to find and clear about what is available.',
    sections: [
      { title: 'Preview-stage contact.', paragraphs: ['A public support address has not been configured yet. If you are reviewing this local build, send feedback to the project owner through the channel where the preview was shared.'] },
      { title: 'Before public launch.', paragraphs: ['The operator’s identity, a working support channel, reporting process, and payment support details must be published before accepting live submissions or purchases. No message form is collecting information in this preview.'] },
    ],
  },
  terms: {
    title: 'Terms of service — preparation draft.', description: 'Status of SubmitFarm terms before the live service launches.', lead: 'The live service terms are not finalized. This preview does not accept live submissions or payments.',
    sections: [{ title: 'What must be finalized.', paragraphs: ['Before launch, the operator must publish eligibility, content licensing, moderation and appeals, account termination, service limits, payment terms, governing law, and contact details.', 'This page is a build-stage notice, not a completed legal agreement.'] }],
  },
  privacy: {
    title: 'Privacy — preview notice.', description: 'What this SubmitFarm preview stores and what remains to be configured.', lead: 'This preview supports Clerk sign-in and private account drafts in Supabase. Guests may also save a draft on their device. Payments and live publication are not available.',
    sections: [
      { title: 'Local draft storage.', paragraphs: ['If you save a product draft, the form fields are stored in this browser’s local storage. Guest drafts stay on this device. Signed-in account drafts are sent to Supabase; importing a browser draft requires your choice. You can delete the draft from the submission page or dashboard.', 'Browsing requests are handled by the hosting environment. This preview does not install third-party analytics or advertising pixels.'] },
      { title: 'Accounts and service providers.', paragraphs: ['Clerk processes sign-in details and session identity. Supabase stores profiles, private account drafts and uploaded draft assets when used. Hosting handles web requests. Retention periods, backup handling and a working privacy contact remain to be finalized before public release. Automated account-deletion webhook delivery is not yet verified.'] },
    ],
  },
  'refund-policy': {
    title: 'Refunds — before checkout opens.', description: 'SubmitFarm planned refund principles and checkout availability.', lead: 'No payments are accepted in this preview.',
    sections: [
      { title: 'Before paid launches.', paragraphs: ['An undeliverable paid placement or a listing rejected before delivery receives a full refund. Remaining cancellation and partial-delivery terms will be published before checkout is enabled.'] },
      { title: 'Directory work.', paragraphs: ['Proposed automated directory campaigns require published delivery scope, access windows, cancellation and partial-delivery terms before sale. A submission is not a guarantee of acceptance, backlinks, traffic, or sales.'] },
    ],
  },
  cookies: {
    title: 'Cookies and browser storage.', description: 'Browser storage used in the SubmitFarm public-interface preview.', lead: 'No advertising cookies or third-party analytics are installed by this preview.',
    sections: [
      { title: 'Preferences and drafts.', paragraphs: ['The cards/directory preference and an optional product draft are saved in local storage on your device. Clear the draft from the dashboard or submission form; your browser settings can remove all site storage.'] },
      { title: 'Sign-in sessions.', paragraphs: ['Clerk uses authentication and session cookies when sign-in is configured. Signing out ends the active application session; browser settings can clear site cookies and local storage. No advertising or analytics consent is implied by signing in.'] },
    ],
  },
};
