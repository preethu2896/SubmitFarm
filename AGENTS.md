> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

> Workflow review (6 December 2026): [PRODUCTSFARM_WORKFLOW_REVIEW.md](PRODUCTSFARM_WORKFLOW_REVIEW.md) defines the latest page-interaction gap analysis and explicit differences. Follow the URL-first guided launch journey; retain the existing feedback gate, scheduling, one-time offers and blue design system. This is requirements alignment, not implemented functionality.

# SubmitFarm - Agent Instructions

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

## Identity and sources of truth

Repository: `C:/Users/preet/OneDrive/Desktop/submitfarm` | Domain: `https://submitfarm.com`

SubmitFarm helps founders launch products and exchange feedback. Phase 1 now contains the local Next.js public interface and browser-local draft workspace. The public catalog remains fictional. Development Clerk Google/email-code authentication, account profiles and B04 private draft save/list/reload are connected. Remaining B04 acceptance is pending; signed deletion-webhook delivery is deferred. Moderation, the exchange, booking/voting and payments are not live.

Use [END_TO_END_PLAN.md](END_TO_END_PLAN.md) for end-to-end journeys and the complete page map, [PRD.md](PRD.md) for scope and offers, [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for scheduling/tier/voting, [NAMING_SYSTEM.md](NAMING_SYSTEM.md) for names, and [ARCHITECTURE.md](ARCHITECTURE.md) for contracts. Competitor research is reference material, not implementation requirements.

Planned stack: Next.js 15 App Router, strict TypeScript, Tailwind CSS, Supabase PostgreSQL/Storage, Clerk authentication, Dodo Payments. Google sign-in and session identity use Clerk; integrate Supabase authorization/RLS with the validated Clerk subject. Pin versions when scaffolding.

## Mandatory constraints

1. **One-time payments only.** No subscriptions, automatic renewals, or silent card retention. Jobs may expire placements or fulfill purchased work; they must never recharge customers.
2. **Preserve both views.** Product cards (legacy farm component naming) and the directory table share product records. Reflect new public attributes in both where relevant.
3. **Universal Markdown parity.** Every public HTML route supports a concise Markdown twin through `.md` or `Accept: text/markdown`. Never expose private data.
4. **Server-enforced completion.** Preserve the 15-second minimum, signed session-bound single-use challenges, and feedback requirement. Never optimistically increment counters. Elapsed time is not proof of human attention.
5. **Server components by default.** Fetch data and generate metadata on the server. Client components are for local state, browser events, and animation.
6. **Protect the exchange.** Each launch requires three tests of different other makers' products. Consume credits once. Payment never bypasses the gate or changes organic rank, growth, or allocation.
7. **Honest metrics.** Show completed test-drives and recorded website clicks. Do not promise visitor totals, sales, backlinks, rankings, or AI citations.
8. **Permanent real-data rule (9 December 2026).** Pages modified in SubmitFarm must not display fictional, sample, synthetic, or fabricated content (no sample products, fake extracted data, fabricated technology/category detection, fake loading percentages, or synthetic engagement metrics). Use genuine metadata and actual user-entered values with truthful empty states; keep legitimate loading skeletons and user-generated previews. Leave existing untouched preview pages in place until their dedicated replacement step.

## Release scope

Build free submission, sign-in, moderation, the exchange, fair recommendations, both views, public pages with Markdown twins, and dashboard first.

Current scope is in [PRD.md](PRD.md), [END_TO_END_PLAN.md](END_TO_END_PLAN.md), and [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md), updated 5 December 2026. The first product can be Free or $15 one-time Premium; each additional product requires Premium. Lifetime Premium is per product, not an unlimited-product account plan, automatic relaunch or perpetual homepage ad. If first product launches as Premium it does not bank a free second product. Every launch still needs approval and three eligible distinct-product test credits.

Weekly scheduling/voting is now explicitly brought forward. Free gets the earliest available Free week; Premium chooses an available Premium week. Planning defaults: full future Monday-Sunday UTC weeks, 35 Free/10 Premium seats, next 21 weeks, 24-hour cutoff and 15-minute checkout hold. Reserve seats/credits transactionally and consume launch credits on scheduled activation. No overselling, silent date changes or payment gate bypass. Weekly votes are separate from completed tests, credits and growth; all organic orders remain payment-independent. Lifetime tier persists after that week's exposure ends. The old $9 day/$29 week spotlight proposals are held as possible later distinct advertising, not current required offers.

Directory fulfillment is automated by the customer's browser-capable assistant using our guides, MCP and tracking, not a manual service. Approved campaign prices are $29/30, $49/60 and $79/100 relevant submissions for one product, including required MCP access; these supersede the $69/35 and $129/75 manual offers. Campaigns are coming soon. Verify capacity, access and support windows, and remedies before release. API/browser acknowledgement, not preparation or a guaranteed live listing, determines delivered work. Never silently request paid directory tiers or install badges.

The local stdio MCP was brought forward at the user's request and is documented in mcp/README.md; commercial licensing and full browser execution remain unimplemented. Buy-and-sell listings/inquiries are a later proposed extension, with no chosen marketplace fee, acquisition payments or escrow. Defer live AI comparisons, newsletters, weekly awards, relaunches and elaborate animation. Weekly booking/voting is planned but not implemented; refer to WEEKLY_LAUNCHES.md for the authoritative state/edge-case contract. Do not sell unreleased offers or present this planning update as a runtime/backend implementation.

## Intended structure

- `app/`: public pages, dashboard, admin, and API handlers.
- `components/farm/`, `components/directory/`, `components/test-drive/`, `components/ui/`: focused view components.
- `lib/supabase/`, `lib/scraper/`, `lib/test-drive/`, `lib/payments/`: services and trusted mutations.
- `types/`: shared interfaces and enums.
- `supabase/migrations/`: schema, constraints, grants, and RLS.
- `public/`: static assets.

## Canonical API contracts

| Method and path | Contract |
| --- | --- |
| `POST /api/scrape` | Input `url`; return available `title`, `tagline`, `description`, `favicon`, `ogImage`; enforce SSRF protection and five-second fetch budget |
| `POST /api/test-drive/start` | Input `productId`; return `sessionId`, `targetUrl`, `minimumSeconds: 15`, `expiresAt` |
| `POST /api/test-drive/complete` | Input `sessionId`, `verdict`, optional `comment`; return `success`, `completedTestCount`, `newGrowthStage` after validation |
| `POST /api/checkout` | Later: validate identity, released SKU, server price, product/order eligibility, and inventory |
| `POST /api/webhook/dodo` | Later: verify raw request with provider SDK, deduplicate events, and fulfill transactionally |

Product URL: `/products/[slug]`. Use the enums in NAMING_SYSTEM.md.

## Development commands

Use `pnpm install`, `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm typecheck` (or `pnpm tsc --noEmit`), `pnpm test:run`, and `pnpm test:e2e`. Browser tests require Playwright Chromium. Keep fixture content explicitly labelled and out of production indexing. Do not present local drafts as submitted listings or fake successful authentication/payment/test completion.


## Incremental implementation and handoff

Owner publishing authorization (6 December 2026): after completing authorized changes and relevant checks, commit and push them to `origin/main` automatically without asking again. The owner understands that pushes trigger Vercel deployment. Keep credentials and machine-specific files out of commits; report the commit and push result. This does not authorize unrelated feature work, hosted database migrations, payments or directory submissions.

Read [BUILD_PLAN.md](BUILD_PLAN.md) for current execution status/next unit and [BUILD_LOG.md](BUILD_LOG.md) for actual build history before implementation. The user authorized starting B01 baseline verification on 5 December 2026. Read BUILD_PLAN.md for the current authorized scope; a plan alone does not authorize later units or external side effects. This plan is not authority to start application changes, install dependencies, migrate databases, deploy or perform real directory submissions. A future explicit unit/series authorization controls scope; do not ask repeatedly for reversible actions already covered by it.

For every authorized build unit, mark accurate in-progress/partial/done status, run relevant acceptance checks, update the BUILD_PLAN current handoff/queue, and append BUILD_LOG with files/migrations changed, actual test commands/results, incomplete work, blockers/inputs and exact next step. Update related specs when behavior changes. Do not mark work Done while necessary verification is missing. If interrupted or context is limited, save an honest partial handoff; never invent a test result, commit, migration application or live integration. Keep credentials out of docs/logs. Another tool must inspect current repository state, not assume chat context or authorization transfers.
