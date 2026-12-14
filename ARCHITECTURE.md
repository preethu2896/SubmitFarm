> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Workflow review (6 December 2026): [PRODUCTSFARM_WORKFLOW_REVIEW.md](PRODUCTSFARM_WORKFLOW_REVIEW.md) defines the latest page-interaction gap analysis and explicit differences. Follow the URL-first guided launch journey; retain the existing feedback gate, scheduling, one-time offers and blue design system. This is requirements alignment, not implemented functionality.

# SubmitFarm - Architecture and Planned Contracts

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Updated 5 December 2026. See END_TO_END_PLAN.md for the complete public/private page map and workflow/state requirements. PRD.md is the commercial scope source; this document distinguishes existing preview code from planned trusted services.

Status: public-interface preview plus B02 core migrations applied/tested in hosted SubmitFarm-dev on 5 December 2026. Clerk login, app database wiring, Storage uploads and later trusted mutations remain pending. `lib/catalog.ts` holds explicitly fictional fixtures, `lib/content.ts` supplies informational content, and `lib/markdown.ts` serves corresponding public text. `middleware.ts` rewrites Markdown extensions/content negotiation to `app/api/markdown/route.ts`. Local drafts use browser storage and are never published.

## Stack and boundaries

Next.js 15 App Router and strict TypeScript serve HTML and Markdown. Supabase is planned for PostgreSQL/image storage; Clerk is the planned identity/session/Google sign-in provider. Clerk tokens/subjects must be verified and mapped into database ownership/RLS; no assumption that Supabase auth.users owns Clerk identities. These integrations are not connected. Dodo Payments is planned for one-time checkout and is not connected. Default to server components with small client components for interaction.

Use Node.js runtime for DNS-aware scraping and provider operations requiring Node APIs. Middleware may route Markdown requests to dedicated handlers; it is not the data-fetching or security boundary.

## Routes

| Surface | Path |
| --- | --- |
| Launch feed | `/` |
| Shared product cards/table | `/products` |
| External directory catalog | `/directories`, `/directories/[slug]` |
| Directory offer/setup | `/submit-to-directories`, `/mcp` |
| Product page | `/products/[slug]` |
| Category | `/categories/[slug]` |
| Submission | `/submit` |
| Maker dashboard | `/dashboard` |
| Admin moderation | `/admin` |
| Metadata | `POST /api/scrape` |
| Start test | `POST /api/test-drive/start` |
| Complete test | `POST /api/test-drive/complete` |
| Record outbound action | `POST /api/outbound` |
| Later activity badge | `GET /api/badge/[slug]` |
| Later checkout | `POST /api/checkout` |
| Later payment events | `POST /api/webhook/dodo` |

Every public HTML route supports `.md` or `Accept: text/markdown`, including `/index.md` for the homepage. HTML and Markdown share queries and permissions. Set `Vary: Accept` for negotiation and separate representation caches. Private dashboard/admin records never enter public twins.

## Publication

Save editable metadata as a private draft. Allow maker-scoped screenshot uploads. An approved product publishes only when three unused credits from distinct other products and the correct first-product Free or owner/product-bound paid publication entitlement can be consumed atomically. Approval and gate completion can happen in either order. Publication retries are idempotent; payment cannot substitute for credits.

Explicitly marked admin seed listings may bypass only the bootstrap publication gate and confer no launch credits or awards on their owners.

## Test-drive verification

1. Authenticate through a server-validated Clerk session. Reject own products, unpublished targets, and daily duplicates.
2. Create a challenge with random nonce, tester/product IDs, session binding, server start time, and 30-minute expiry. Sign it and return `sessionId`, `targetUrl`, `minimumSeconds`, and `expiresAt`.
3. Permit one active challenge per tester; a new challenge invalidates the previous one.
4. Preview where supported with a new-tab fallback. Explain that cross-origin attention and usage are not measured.
5. Completion validates signature, binding, expiry, target, at least 15 server-measured seconds, verdict, and comment length. Never trust client elapsed time.
6. One trusted transaction consumes the challenge, inserts the test, creates a credit, and updates count. Unique constraints prevent concurrent duplicate records.
7. Return `success`, `completedTestCount`, and `newGrowthStage`; update UI only after success.

Store a UTC `test_date`; enforce uniqueness on `(product_id, tester_id, test_date)`. This is one completion per UTC calendar day, not a rolling 24-hour window. Repeated tests on different days can count as activity, but each launch requires credits from three distinct products.

## Recommendations and ranking

Exclude own, hidden, and already-tested-today targets from recommendations. Prefer lower completed-test counts and randomize ties. If fewer than three eligible targets exist, show a pending state. Do not promise review counts or waiting times.

Organic ranking sorts completed-test count descending, publication time descending, then product ID. Sponsored inventory uses a separate query and label in both views. Payment and feedback sentiment do not change organic weighting.

## Data model

All entities require explicit grants and RLS. Public reads expose only published, non-hidden content and safe aggregates.

| Entity | Essential records and constraints |
| --- | --- |
| `profiles` | Auth ID, unique handle, display name, avatar; separate private account fields |
| `products` | Maker, unique slug, metadata, categories, screenshots, status, seed-listing flag, publication time, `completed_test_count`, `outbound_click_count` |
| `test_challenges` | Nonce hash, tester/product/session binding, start/expiry/consumption timestamps; trusted writes |
| `test_drives` | Unique challenge, product/tester, UTC test date, verdict, optional comment, moderation state; daily uniqueness |
| `launch_credits` | Unique test reference, maker, optional consumed-by-product; one-time consumption |
| `outbound_events` | Product, timestamp, minimal abuse controls; counts actions, not unique humans |
| `reports` | Reporter, target, reason, moderation state; restricted reads |
| `moderation_actions` | Admin audit records |
| `orders` (later) | Owner, optional product, SKU, server price/currency snapshot, provider payment ID, fulfillment/refund state |
| `payment_events` (later) | Unique provider event ID, order, processing state |
| `spotlights` (later) | Unique order, product, reserved slot, actual start/end; non-overlapping inventory |
| `directory_submissions` (later) | Order, target directory, attempt, evidence link, outcome |

Derive growth from publication and accepted-test count using NAMING_SYSTEM.md. Invalidated feedback leaves counts and revokes unused credits; consumed credits are flagged for admin review.

## Metadata

Fetch available title, description, favicon, and OpenGraph image within a five-second total budget, bounded redirects, and body-size limit. Validate every redirect and connect only to validated public addresses. Missing metadata allows manual entry. Automated screenshot capture and on-site AI draft generation remain deferred. This does not defer approved fact/description drafting by the customer's assistant in the directory workflow.

## Payments and fulfillment (later)

Validate released SKU, server price, identity, eligible owned published listing for spotlights, and inventory. Directory orders may be independent of listings. Reserve placement capacity during checkout; release expired reservations.

Verify raw webhook requests through the provider SDK. Process event IDs idempotently; reconcile order, amount, currency, and payment state. Fulfill transactionally or through a durable outbox. Browser redirects cannot authorize fulfillment.

Spotlight duration begins at activation and expires without renewal. Approved automated directory campaign quotas are up to 30/60/100 at $29/$49/$79 for one product; old manual packages are superseded. Snapshot contracted quantity, offer version, approved fit, price/currency and terms. Count unique acknowledged submissions, not drafts/skips or guaranteed live listings. Publish capacity, delivery, access/support and refund terms before sale. No recurring billing or Reddit/newsletter bundles.

## Caching

Cache only public published content. Invalidate both representations after publication, feedback, or moderation; invalidate sponsorship caches after placement changes. Private responses are never publicly cached. Badges may be briefly cached and never imply human-attention verification.


## Planned commercial Directory Assistant - 4 December 2026

The implemented local stdio MCP and four tools are documented in mcp/README.md. They are not a licensed multi-user service. The paid direction in PRD.md requires server-authoritative purchase entitlements, campaign ownership and limits, idempotent attempt accounting, revocation/refunds, tenant-isolated tracking and a tested client compatibility matrix. Final commercial terms and SKUs remain undecided.

Keep directory credentials and browser sessions on the customer device. An authorized local browser runner is a separate capability from MCP transport; the current server only provides browser-required packets. Keep secrets out of prompts/logs and scope runner actions to approved destinations/profile. Validate each write against approval and entitlement, expose new decision points to the owner, and reconcile ambiguous attempts before retrying. Capture acknowledgement separately from independently verified live evidence. No paid tier, badge install or website modification without separate owner approval. Never bypass destination automation restrictions.

If hosted entitlement/catalog services are added, use authenticated account-bound requests and durable transactional limits; a local license flag alone cannot secure downloadable code. One-time orders grant explicitly bounded access, with no automatic recharge. Public HTML/Markdown never exposes campaign payloads, contact details, entitlements or submission logs.


## Planned free/Premium publication entitlements

First product can choose Free or $15 once Premium; later products require product-bound Premium. Record first successful publication regardless of tier, so a first Premium product does not leave a banked Free second launch. Draft creation/approval alone does not consume first-product eligibility. Booking reserves three eligible credits and a seat; scheduled activation atomically consumes credits/publication entitlement once after rechecking moderation. Every launch still requires the same feedback gate. Lock/reserve the first-product position, week seat and credit allocation against concurrent requests; a second concurrent launch cannot reuse it. A paid webhook grants the entitlement once, not direct public status. Edits do not recharge, deletion does not restore the free allowance, and a material changed draft is re-reviewed. Premium status is lifetime for that product while listing/service available under published terms, with no renewal or automatic relaunch. Sponsored presentation covers its launch week; no indefinite reserved homepage slot. Scheduling and voting contract: WEEKLY_LAUNCHES.md.

Proposed records beyond the original model: `publication_entitlements`, `directory_campaigns`, `campaign_profiles` (versioned approved facts), `campaign_plan_items`, `campaign_approvals`, `campaign_task_attempts`, `campaign_checkpoints`, `owner_action_requests`, `campaign_evidence`, and `connector_authorizations`. Final schema names require implementation review; these tables do not exist yet. Every mutation derives owner identity server-side and uses explicit grants/RLS and ownership constraints. Do not retrofit changed prices/quotas onto historical order snapshots.

One active checkout reservation per purchase target/request prevents duplicate paid orders. Reconcile unexpected double-settled payments into one entitlement plus an excess-payment refund. Campaign task leases, idempotency keys and unique campaign/product/directory constraints prevent duplicate submissions; uncertain outcomes remain reserved until reconciled. At the checkpoint boundary the browser runner records evidence and the backend validates scope/quota; do not interpret arbitrary model text as externally verified publication.

## Campaign execution boundary

The customer's assistant supplies browser capability and model execution. Our MCP supplies directory guides, planning, scoped approvals, next-task claims, checkpoints, owner-action resolution, evidence/status and exports. Existing four-tool local stdio workflow is only a prototype. A remotely authenticated entitlement/catalog gateway must be built before commercial licensing. Required MCP access is included with the campaign, not another purchase.

Use a finite, least-privilege, revocable connector authorization tied to the owner and permitted campaigns. Keep browser sessions on the user device. A website plan approval permits only named targets/profile/actions; fees, accounts, new OAuth scopes, badges, legal commitments and prominent launches need explicit owner authorization as described in END_TO_END_PLAN.md. Recheck approval/version/lease/current form on resume. Closed local execution environments do not continue processing in the cloud. Snapshot state only with explicit data sync consent; never sync credentials or pretend cross-device browser sessions transfer.

Submitted/pending means acknowledged receipt and one delivered quota unit. Live requires a separate public check and no extra unit. Unknown has no final delivery count and is reconciled read-only before retry. Failed, skipped, blocked and not eligible are not delivered; replacements/remedies follow the contracted scope. Revocation/refund/expiry/deletion stops new writes and preserves only the minimum unresolved-attempt reconciliation record under the published retention policy.

## Marketplace extension (later, not implemented)

Plan separate `sale_listings`, ownership-review records and access-controlled buyer/seller inquiry threads. A sale asset can exist without a SubmitFarm discovery launch; it must not bypass publication gates by creating an ungated product. Public summaries expose seller-selected safe fields with Seller-reported financial labels and periods. Private evidence and diligence/messages require owner/participant authorization and never public Markdown. Ownership checked is not verified revenue. Seller-marked Sold is not confirmed closing.

Initial scope is introduction only, no acquisition payment, agreement generation, escrow or transfer execution. Full transactions need a suitable separately scoped provider/process; ordinary Dodo product checkout must not hold acquisition funds. Marketplace prices and success fees are not selected.


## Weekly booking and vote architecture - 5 December 2026

Authoritative detailed contract: [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md). New planned entities: `launch_weeks` (UTC bounds, per-pool capacity/cutoff/version), `launch_bookings` (product/owner/week/pool/state, bounded hold), `booking_credit_reservations`, `product_entitlements`, `votes` (unique account/product for no-relaunch pilot), and `weekly_vote_results` (closure snapshot with audit revisions). Names are proposals, not implemented migrations.

Free has no date picker and receives earliest available Free week. Premium selects an available Premium week. Planning defaults 35/10 seats, next 21 future full weeks, 24-hour cutoff, 15-minute checkout holds. Lock pool capacity and credits, prevent duplicate product activation, and keep only one pending initial-product booking/account. Never infer capacity from cached client counts.

Payment fulfillment converts a valid held reservation to confirmed booking and grants lifetime product entitlement once. Expired holds require capacity/eligibility recheck; if requested seat is unavailable, owner chooses another available week or refund. Do not silently move paid launches or restore a cancelled booking after a late webhook. Atomic upgrade/reschedule keeps original confirmed booking unless new seat/payment conversion succeeds; refund duplicate settlements.

Scheduled activation at Monday 00:00 UTC publishes an eligible product and consumes reserved credits/first-publication position once. Scheduled closure freezes weekly vote attribution/results and ends the Sponsored exposure, but retains product page/Premium status. Jobs are idempotent and never recharge. Service-caused missed starts enter explicit reschedule/refund recovery, not a partial-week success claim.

Weekly board uses valid weekly votes; Most tested and under-reviewed allocation still use accepted feedback tests. Vote mutations are server-authorized, no self-votes, one account/product vote in this pilot, in-week retract/recast without duplicates, later votes all-time only. Stable tie order is activation timestamp then product ID; no paid weight. Moderation corrections audit result revisions. Final privacy/deletion/retention rules must be set before release.

Upcoming reads only owner-consented safe teasers from confirmed approved bookings. Full private drafts/order/credit data stay private. Public product/board/archive HTML and Markdown expose the same separately labelled counters; signed-in draft previews, bookings and administration never leak. Proposed `/admin/launch-weeks` and `/admin/votes` require audited server roles.


## B02 implemented boundary - 5 December 2026

Core SQL: [supabase/README.md](supabase/README.md). Applied migrations 202612050001 and 202612050002 to SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`) via approved SQL Editor execution. Public tables: profiles, products, categories, product_categories, product_assets. Private tables: app_private.identities and staff_members. All seven have RLS. Text Clerk subjects map to UUID profiles; no auth.users dependency or provider identity in public rows. Five public tables have explicit role/column grants. Narrow policy readers have fixed empty search_path; identity provisioning executes only for service_role. No admin user or product fixture is seeded; 20 categories only.

Owner draft edits cannot alter protected ownership/status/counters; pending asset records do not create a Storage bucket or prove a file is uploaded. The same 61 SQL assertions passed embedded PostgreSQL and actual hosted PostgreSQL 17.12, and final verification found zero retained fixtures. Clerk token validation/PostgREST integration and file upload permissions remain B03/B05 work. Schema presence does not implement feedback/booking/publication gates or switch public UI off its fixtures. Manual SQL Editor application must be reconciled before future CLI migrations, rather than blindly replayed.
