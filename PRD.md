> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

> Workflow review (6 December 2026): [PRODUCTSFARM_WORKFLOW_REVIEW.md](PRODUCTSFARM_WORKFLOW_REVIEW.md) defines the latest page-interaction gap analysis and explicit differences. Follow the URL-first guided launch journey; retain the existing feedback gate, scheduling, one-time offers and blue design system. This is requirements alignment, not implemented functionality.

# SubmitFarm - Product Requirements

> Workflow alignment: 5 December 2026. This document defines product scope and proposed offers; the [end-to-end plan](END_TO_END_PLAN.md) maps journeys and pages. Proposals are not released features.

Version: 3.4.0 | Updated: 2026-12-08 | Status: Phase A visual/responsive foundation & Clerk dev auth/B04–B06 code implemented (`b9777fe`); live Vercel UI parity observed (`SHA` unverified via API); hosted `B03`–`B06` multi-account/storage/moderation acceptance and launch/booking/commerce pending

Source of truth for product scope and proposed offers. [END_TO_END_PLAN.md](END_TO_END_PLAN.md) specifies journeys, all existing page families, proposed private/admin routes, failure handling and release gates. [NAMING_SYSTEM.md](NAMING_SYSTEM.md) defines vocabulary; [ARCHITECTURE.md](ARCHITECTURE.md) defines trusted contracts.

## Actual implementation

The Next.js public interface has fictional product records, shared card/table discovery, product/category/maker/editorial/tool pages and public Markdown twins. Guest drafts remain browser-local; signed-in account draft storage exists in development, with live save/list/reload verified and remaining B04 acceptance pending. Local stdio MCP supports directory discovery, exact reviewed packets, one free CurlShip API adapter and local outcomes; other destinations return browser-required packets. No live directory submission was made by automated tests.

- **Implemented locally (verified by Vitest, PGlite SQL tests, Next build & local Playwright E2E):** Clerk Google/email-code sign-in and session profiles (`B03`), private account draft API/UI (`B04`), Page 02 4-step `/submit` wizard (`Website -> Product -> Details -> Launch` with desktop 2-column live preview sidebar + expanded dialog, mobile preview bottom sheet, persistent bottom action bar, extraction loading/fallback states, Step 1 logo + up to 4 screenshots, Step 2 `Tagline` + `Built with` technologies + 6 validated social links, Step 3 `1–3` categories + segmented pricing + multi-select `Platforms` + `audience` + `alternatives` + editable `/products/[slug]` + `/api/products/slug-check`, Step 4 optional private `Launch comment` with public posting deferred, and browser recovery), SSRF-safe `/api/scrape` metadata extraction and ownership-scoped private `draft-assets` storage (`B05`), `/api/account/submissions`, `/api/admin/moderation`, `/api/reports`, and canonical URL deduplication (`B06`), Phase A consolidated responsive UI & navigation (`b9777fe`) and Page 01 homepage `/` refinement (`77b91cd`), local migration `202612090009_page_02_product_metadata.sql` (verified in PGlite, **awaiting owner approval before hosted apply & push**), and local `B07` signed challenge-start code + migrations `007`–`008`. No physical mobile device testing occurred.
- **Previously observed working (owner dev checks & earlier acceptance):** Hosted migrations `001`–`008` applied to `SubmitFarm-dev` (`lwhwmuykcrdgncjxjhvd`), Google sign-in/session refresh/sign-out, single-account email-code delivery, account draft CRUD (`create/list/refresh/edit/delete`), live `/api/scrape` lookup (`Zipora`), manual `/admin` moderation testing on `006`, and `B07` rollback permission check after `008`.
- **Hosted acceptance pending (requires owner approval of test accounts/records/cleanup before hosted writes):** Full multi-account `B03`–`B06` hosted acceptance on `SubmitFarm-dev` (`email-code` OTP new/existing/invalid/expired/cross-account, cross-device/import/`409` conflict/deletion draft checks, live `draft-assets` upload/replace/delete & cross-owner denial, full maker -> moderation -> request-changes/resubmit/reject/approve-without-publish/report flow & non-admin `403`), plus deferred `B03` Clerk deletion-webhook delivery (`CLERK_WEBHOOK_SIGNING_SECRET` & reachable endpoint).
- **Not implemented:** `B08` feedback completion/launch credits and owner-approved post-founding credit activation; founding-phase eligibility, UTC weekly booking, Monday `00:00 UTC` activation, weekly voting, and Dodo `$15` Premium checkout (`B09`–`B16`); live `B12` public discovery replacement (`BUG-7` distinct `/tags`, `BUG-8` `/compare` picker) and `B12+` `/tools` availability labels; `B13` full product/campaign workspace; commercial directory MCP automation (`B17`–`B25`); and buy/sell Marketplace (`B26`–`B27`). This documentation update enables no unreleased offer, schema change, or live backend write.

## Product direction

Help founders launch, exchange useful feedback, distribute products through their own assistant, and later offer products for sale. Use ProductsFarm-informed product journeys and original content: URL-first preparation, guided review/eligibility/tier/week steps, weekly discovery and an actionable product dashboard. Page shells alone do not meet this requirement. Visual tokens remain Unfair-informed. The farm scene, animated plants and Scout game are retired directions; preserve shared product cards and directory table. Historical growth enums can remain internally without requiring a farm-themed interface.

Two core workflows:

- On-site launch: product URL -> reviewed draft -> account -> moderation approval (plus three eligible feedback credits once mandatory credits are activated after the founding phase) -> first-product Free/Premium or later-product Premium -> assigned/chosen launch week -> scheduled activation -> weekly votes and feedback/dashboard.
- External directory automation: product URL -> campaign purchase/access -> connect browser-capable assistant -> approved facts/list -> automatic sequential submissions -> owner-action pauses -> resumed work and tracked outcomes.

Marketplace sale listings and buyer inquiries are a later extension, not a dependency of launch or directory automation.

## Launch and exchange requirements

- Only the first product is eligible for Free, and its owner may instead choose Premium. First successful publication records the account's first-product position regardless of tier; choosing Premium first does not bank a free second product. Draft/rejection/pre-publication cancellation does not consume it, deletion after publication does not restore it. Reserve/consume transactionally; one pending initial-product booking per account in the pilot.
- Premium is optional for the first product and required for each additional product, proposed $15 one-time per product. Premium status is lifetime for that product while its listing/service remains available, subject to moderation/terms; it is not an account-wide unlimited licence or permanent homepage slot. Edits do not recharge. Relaunch/ownership-transfer rules remain deferred.
- **Founding launch phase and future credit activation:** During SubmitFarm's initial founding launch phase (covering at least the first launch week), the mandatory three-credit launch requirement is disabled so early makers can launch real products organically without a cold-start deadlock. Product completeness, admin moderation/approval, account ownership, security checks, first-product eligibility rules, and the full weekly booking, scheduling and Monday 00:00 UTC activation workflow remain mandatory. Moderation approval never automatically publishes a product, and no fictional products, fake engagement, artificial credits, fake votes or admin bootstrap listings are used.
- **Deferred three-credit enforcement:** The three-credit feedback system (`B07` signed challenges preserved; `B08` completion/credits planned) is deferred, not removed. Mandatory credits activate only after SubmitFarm has an adequate pool of real eligible published products and verified feedback functionality, and only upon **explicit owner approval** (never automatically from completing week one, receiving a Premium payment, user count, or an unapproved product threshold). Proposed policy (pending owner confirmation): exempt both Free and Premium launches during the founding phase and require three credits from both after activation; finalize transition behavior before implementation so existing confirmed founding-phase bookings never become invalid upon credit activation.
- Booking requires moderation approval and, once mandatory credits are active post-founding, three eligible unused credits covering distinct other makers' products. Reserve any required credits, seat and first-publication marker at booking and consume them atomically once on scheduled activation, rechecking eligibility. Free and Premium follow the same active gate rules.
- Google sign-in and sessions use Clerk; Supabase PostgreSQL/storage integrate with the authenticated Clerk identity and explicit authorization/RLS. Drafts remain private. Import browser drafts only with owner consent and safe conflict handling.
- On `/submit`, start with a URL-only entry (*"Paste your website. We'll prepare your product page."*) and guide makers through a four-step preparation wizard (`Website -> Product -> Details -> Launch`) with desktop two-column live preview, mobile preview bottom sheet, persistent action bar (`Back`, `Preview`, primary action), Step 1 logo/screenshots (up to 4), Step 2 renamed `Tagline` (120 chars), description (20–2,000 chars), optional technologies (up to 12), and optional validated social links (`GitHub`, `X`, `Threads`, `Instagram`, `Facebook`, `Reddit`), Step 3 `1–3` categories, product pricing, optional multi-select platforms, optional audience/alternatives (up to 500 chars each), and editable `/products/[slug]` uniqueness enforcement, and Step 4 optional private `Launch comment` (up to 1,500 chars; public posting deferred), automatic browser-local recovery across refresh and auth redirects, discoverable existing account-draft continuation without auto-opening a previous draft, explicit consent for account-draft creation/import, and a visible `Sign in` entry alongside `Launch` for signed-out visitors.
- Fetch available title/tagline/description/favicon/OpenGraph metadata within a five-second safe fetch budget. Manual editing remains possible if metadata is missing. Allow owner-scoped approved logo and screenshot uploads.
- Start and complete via canonical test-drive APIs. Challenges are signed, session-bound, single-use, with at least 15 server-measured seconds and a required feedback tag; comments optional.
- Reject self-tests, forged/expired/replayed challenges, ineligible targets and tester/product same-UTC-day duplicates. A new challenge invalidates the previous active challenge. Negative feedback counts equally.
- Elapsed time does not prove human attention or cross-origin usage. Directory automation cannot fulfill the maker's human feedback duties.
- Recommend published under-reviewed products, randomize ties and exclude own/tested-today targets. If insufficient eligible targets exist, show Pending rather than using fictional fixtures or admin bootstrap listings to mint credits.
- Completion creates feedback/credit and updates counts in one trusted transaction. Never optimistically increment accepted counters. Moderation can invalidate abuse, revoke unused credits and flag consumed-credit cases for review.

## Discovery, dashboard and public content

- Product cards and the searchable product table use shared records, filters and public attributes. Product URL is `/products/[slug]`.
- Product pages show descriptions, screenshots, access/pricing requirements, website action, maker and moderated feedback. Show completed tests and recorded outbound clicks, not visitor/sales promises.
- Most tested organic order: completed-test count descending, publication time descending, then product ID. Needs feedback is a separate allocation surface. Payment and sentiment never affect either score or growth.
- Existing growth thresholds remain: unpublished Seed; published Sprout 0-5, Crop 6-24, Tree 25-74, Golden Harvest 75+. These measure participation, not quality.
- Dashboard shows real owned products, launch requirements, feedback, campaigns, orders and later sale inquiries. Admin handles review, reports, directory maintenance and fulfillment exceptions through authorized audited actions.
- Every public HTML route has `.md` or Accept: text/markdown parity using the same authorized data. No private dashboard, admin, campaign, order, contact or diligence records enter public twins.
- Public maker locations are opt-in; technology is declared/observed with provenance. Editorial/research pages require real sources/methodology before indexing. Fictional fixtures stay noindex.
- Weekly scheduling, voting, consented Upcoming teasers and vote archives are now in the target launch workflow, specified in WEEKLY_LAUNCHES.md; current page shells still do not implement them. Awards and live AI comparisons remain deferred.

## Weekly scheduling and voting

[WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) is the detailed schedule/vote contract. Weeks run Monday 00:00 UTC to the next Monday 00:00 UTC, with only full future weeks bookable initially. Planning defaults: 35 Free seats plus 10 reserved Premium seats per week, next 21 future weeks, 24-hour booking cutoff and 15-minute checkout holds. These are configurable pilot defaults, not deployed capacity.

Free receives the earliest available Free week without a date picker. Premium chooses an available Premium week, potentially nearer than the Free queue, but never displaces a confirmed booking. Only approved products meeting active eligibility requirements (and three credits once mandatory credits are activated post-founding) can reserve seats; safe availability previews can appear earlier. A verified payment confirms Premium booking; late payment rechecks capacity and offers explicit rescheduling/refund if the seat is gone. Do not oversell or silently move paid bookings. Atomic pre-launch upgrade/rescheduling retains the old booking until the new one succeeds. A launched Free product may buy lifetime Premium without receiving another voting week.

Lifetime Premium status remains after its launch week; separately labelled Sponsored exposure lasts its launch week and never changes organic order. Public Upcoming requires owner consent and confirmed safe teasers; full product details wait for activation. Scheduled jobs activate/close launches idempotently; no recurring charge. Service-caused missed starts need explicit rescheduling/refund handling rather than an unannounced partial week.

Weekly board ranks valid weekly upvotes. One authenticated vote per account/product in the initial no-relaunch model; no self-votes or paid weighting. Allow withdrawal/recast during the open week without duplicates. Freeze closed weekly results with deterministic activation-time/product-ID ties and audited abuse corrections. Later eligible votes affect all-time votes only. Votes never grant feedback credit; Most tested and Needs feedback continue using accepted test counts independently. Growth does not use votes. Final vote privacy/retention policies are required before live release.

## Proposed revenue model

All prices USD; all payments one-time through Dodo when released. No subscriptions, automatic renewal, duplicate MCP license charge or silent card retention. Do not accept money for unreleased offers.

| Offer | Proposed price | Deliverable | Release condition |
| --- | --- | --- | --- |
| First product Free option | $0 | First product only; permanent page, assigned available Free week | Working live founding-phase launch/booking/activation/voting loop |
| Premium launch | $15 per product, one time | Optional for first, required for later products; lifetime Premium status, selectable available Premium week and launch-week Sponsored presentation | Working booking, entitlement, payment/activation/refund flow; final terms (and owner confirmation of founding-phase credit exemption) |
| Legacy day/week spotlight proposals | $9 / $29 historical | Optional additional advertising only if distinct inventory/value is later approved | Held; not the current primary paid launch offer |
| Directory Starter | $39 | One product campaign, up to 30 relevant acknowledged submissions | Proven coverage and campaign commerce |
| Directory Growth | $69 | Same automation, up to 60 | Proven relevant supported coverage |
| Directory Complete | $99 | Same automation, up to 100 | Proven relevant supported coverage |
| Marketplace | TBD | Potential one-time sale-listing/featuring service | Later demand pilot and explicit terms |

The directory prices are working hypotheses, not proof of profitability. Each directory package includes required campaign MCP access; no manual-service package. Old $69/35 and $129/75 manual packages are superseded. $9 day/$29 week spotlight proposals are held to avoid overlap with Premium and are not automatic charges. The first product may upgrade to Premium; if it launches paid, it cannot leave a free allowance for a later product.

Product pages are permanent for both tiers, subject to deletion/moderation/service continuity. Premium status does not expire weekly; its launch-week board/Sponsored window does. Sponsored presentation is labelled and separate from organic results. No charge again for ordinary edits or auto-renewal, no dofollow sale or mandatory SubmitFarm badge. Paid directory badges require specific owner authorization. Payment cannot buy gate bypass, votes, organic rank, growth, acceptance, visitors, sales, backlinks or AI citations.

## Directory automation requirements

- Directory purchases are independent of SubmitFarm publication; no listing purchase or three-test requirement applies to the campaign itself.
- Customer gives one starting prompt containing their product URL. The assistant reads the website, prepares facts for approval, chooses relevant eligible directories, fills forms and submits sequentially using its browser or authorized APIs.
- Curated guides describe observed steps, fields, eligibility, fees, login/badge requirements and freshness. Live pages take precedence; do not sell unsupported numerical coverage.
- Scope a batch approval to named targets, profile version and permitted free actions. Routine approved submissions proceed automatically. Ask again for new accounts/permissions, fees, badges, sensitive facts, legal declarations or prominent launches as required.
- Owner handles login, CAPTCHA, OTP and initial email verification in their own browser. Do not collect directory passwords, cookies or session tokens in SubmitFarm, model prompts, exports or remote logs. No bypass of anti-automation restrictions.
- A required badge or website edit needs specific separate authorization and a capable tool; otherwise skip/replace. Customer pays destination fees directly, only after approval. AI usage/assistant charges are separate.
- Maintain task leases/checkpoints and idempotency. Unknown outcomes are reconciled before retry. Completed tasks remain completed after restart. No fake success for a prepared packet or blocked form.
- Prepared, needs owner, unknown, submitted/pending, live, rejected and skipped/blocked are distinct states. Only acknowledged unique submissions consume delivered quota. A later verified-live state adds no extra quota. Invalid target/failed attempt is replaced/remedied under published terms; post-submission rejection is shown honestly.
- At checkout, snapshot a fixed contracted quantity only after a fit check. The package ceiling is not permission to keep the full price after arbitrary partial delivery; use approved replacements or a disclosed unused-capacity remedy. See END_TO_END_PLAN.md for provisional formula, expiry settlement and late-acknowledgement rules.
- A server-authoritative owner/campaign entitlement validates quotas and scoped connector access. A local editable license flag is insufficient. MCP tools provide knowledge, approvals and progress; the assistant's browser does the form execution.
- Proposed campaign window: 90 days. Finalize window, update/support access, retention/export, skipped-target handling and partial-delivery remedies before checkout. Customer must have a supported running execution environment; local browser work does not continue automatically while the assistant is closed.

## Marketplace later

Start with moderated sale summaries and authenticated private buyer inquiries. Support existing product owners and independently verified sale-asset records, without publishing an ungated discovery listing. Ask for price, included assets, revenue/profit period and reason for sale. Label financials Seller-reported unless a defined verification method exists. Ownership checks do not verify financial performance. Private evidence/customer data never enters public pages or Markdown.

The first version introduces buyers/sellers; it does not handle acquisition payments, agreements, escrow, transfer completion or commissions. Seller-marked Sold is not a verified acquisition. Pilot demand before selecting fees. Transaction support is a separate later scope with an appropriate provider and defined operational responsibilities.

## Payments and remedies

Validate identity/ownership, released SKU, exact server price/currency and eligibility/capacity. Provider-hosted checkout; verify raw provider webhooks, deduplicate events and fulfill once transactionally or through a durable outbox. Return URLs do not grant entitlements. Reconcile refund/lifecycle events and show actual order status.

Full refund for undeliverable paid launch/placement or rejected listing before delivery; final pre/post-launch cancellation and lifetime-service terms follow WEEKLY_LAUNCHES.md and must be published. Late payment must not resurrect cancelled bookings. For directory campaigns, propose full refund if no work can be delivered and replacements/proportional remedy for undeliverable capacity; finalize exact partial/skipped-target rules before sale. External submissions already sent cannot simply be undone. Third-party fees and customer AI costs are excluded. Refunds stop new unauthorized writes and adjust unused entitlements under disclosed terms.

## Execution tracking

[BUILD_PLAN.md](BUILD_PLAN.md) breaks release phases into individually verifiable units and records what is actually Done, in progress and pending. [BUILD_LOG.md](BUILD_LOG.md) records each authorized attempt. B01 baseline verification was authorized on 5 December 2026; read BUILD_PLAN.md for current execution status and authorized scope. Update both after every build, including incomplete attempts; documentation plans do not grant implementation or deployment authority.

## Release sequence

1. Align docs, hygiene and founding-phase policy; retain explicit preview truth.
2. Complete `B03`–`B06` live acceptance, founding-phase eligibility, UTC Free week booking/activation, real public discovery/Markdown parity, and weekly voting/results (`B09`–`B13`). Earlier direct-publication experiments stay private and labelled; public Free release requires the promised weekly scheduling/voting flow.
3. Verified one-time lifetime Premium commerce (`B14`–`B15`), selectable Premium seats, safe pre-launch upgrades/rescheduling/refunds and launch pilot hardening (`B16`). Legacy spotlights remain held.
4. Verify `B07` and implement/verify `B08` feedback completion/launch credits against real published products; activate the mandatory three-credit gate only on explicit owner approval once real target coverage and transition rules are confirmed.
5. In parallel where practical after `B03`–`B06` acceptance, test directory execution against 10 authorized real destinations/products (`B17`–`B22`), then release paid Starter (`B23`–`B24`) only after relevant 30-directory coverage, scoped access, evidence/quota and support/refund terms work. Larger packages (`B25`) follow proven capacity.
6. Marketplace introduction pilot (`B26`) later; acquisition transactions (`B27`) later still.

Defer live AI-generated comparisons, newsletters, awards, relaunch schedules, extra spotlight offers, elaborate animation and automatic inbox verification. Weekly launch booking/voting is now planned rather than deferred. Detailed weekly rules: [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md). Full route map, edge cases, phases and open decisions: [END_TO_END_PLAN.md](END_TO_END_PLAN.md).
