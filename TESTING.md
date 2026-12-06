# SubmitFarm - Planned Testing and Acceptance Checks

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Status: Phase 1 now has Vitest coverage for catalog filtering, growth thresholds, draft validation, and public/private Markdown boundaries, plus Playwright browser smoke tests. Live exchange/database/payment checks below remain planned until those features are implemented. Scripts exist for lint, typecheck, unit tests, build, and browser tests; CI has not yet been configured.

## Historical Phase 1 verification - 2026-11-28

The following results were recorded on that date; they are not a fresh test run or current dependency/security audit.

- Lint and strict TypeScript checks pass.
- 16 Vitest checks pass.
- Browser checks pass for discovery/filtering and both views, local draft save/restore/delete, Markdown content negotiation/private-path exclusion, and document overflow at 320px, 375px, and 768px across five representative routes.
- Desktop and mobile screenshots were visually reviewed in the in-app browser.
- Browser automation used the existing installed Chromium through `PLAYWRIGHT_EXECUTABLE_PATH`; the default matching-browser download stalled and was stopped.
- The production dependency audit reports no known vulnerabilities, and peer dependency checks pass. PostCSS is pinned through a workspace override to include the framework's transitive dependency.
- These checks cover the interface preview, not the unimplemented live exchange, database permissions, or payments.

## Core exchange

- Submit a URL, handle missing metadata, edit a draft, sign in, complete three eligible tests, obtain approval, and publish.
- Neither approval nor credits alone permits publication; check the account's unused free entitlement or verified paid entitlement for the specific product as well.
- Require tests of three distinct other products. Concurrent publication cannot consume credits twice.
- Show a pending state when fewer than three targets exist. Explicit admin seed listings supply targets without giving owners credits or awards.
- Reject completion before 15 seconds; accept valid completion at 15 seconds. Ignore client clock changes.
- Reject forged, expired, replayed, wrong-session, self-test, hidden-target, and same-UTC-day duplicate requests.
- New challenges invalidate previous active challenges. Concurrent completion creates one record and one credit.
- Accept negative feedback equally. Moderation updates counts, revokes unused credits, and flags consumed-credit cases.

## Authorization

Test actual PostgreSQL grants, RLS, and trusted transactions against a local test database. Mocks alone cannot validate these controls.

- Anonymous users cannot read drafts, private reports, challenges, or orders.
- Makers cannot edit other listings or protected fields, counters, credits, and entitlements.
- Direct browser writes cannot fabricate tests or credits.
- Non-admin users cannot approve or moderate.
- Storage rules prevent unauthorized access and cross-owner screenshot replacement.

## Discovery and growth

- Product cards and directory table show consistent records, counts, and stages; no farm-scene interface is required.
- Search, categories, mobile layouts, and keyboard navigation work.
- Recommendations prioritize lower counts and exclude ineligible targets. Test randomized ties without assuming fixed order.
- Organic ranking follows count descending, publication time descending, then product ID. Payment and sentiment have no effect.
- Seed is unpublished; published counts 0/5 use Sprout, 6/24 Crop, 25/74 Tree, 75+ Golden Harvest.
- Outbound clicks remain separate from tests and are not presented as unique people or conversions.
- Test blocked embedding, new-tab fallback, session expiry, failed completion, and retry states. Counters update only after server success.

## Scraping and content

Use controlled fixtures for private IPv4/IPv6, mapped addresses, invalid protocols, credentials, DNS rebinding, redirects to private targets, oversized/decompressed bodies, and the five-second budget.

Verify scraped fields, user content, Markdown, and badge SVG cannot execute scripts. Test upload sizes, types, and ownership.

## Markdown parity

Check every released public HTML route through its Markdown representation, including the homepage. Verify equivalent public data, content type, cache separation, and no private leakage. Content/moderation changes invalidate both representations.

## Payments when released

- Primary Premium launch uses one-time checkout at the released server price and a reserved Premium launch-week seat. Old $9/$29 extra spotlight proposals are held until distinctly scoped.
- Unreleased SKUs and unavailable slots cannot be purchased.
- Fake signatures, mismatched amounts, and browser success redirects cannot fulfill orders.
- Duplicate/concurrent/out-of-order events cannot double-fulfill or block legitimate refunds.
- Launch-week exposure begins at scheduled activation and ends at week closure; lifetime Premium product status remains. No renewal charge, automatic relaunch or implied perpetual homepage ad.
- Sponsored labels appear in both views; rank, recommendations, growth, and gate remain unaffected.
- Undeliverable placements and pre-delivery rejection trigger full refunds.
- Proposed automated directory orders independently track contracted 30/60/100 coverage; old manual 35/75 plans are superseded. No acceptance guarantee or unlisted extras.

## Release checks

Once scripts exist, require lint/format, TypeScript, relevant unit/integration tests, production build, and browser smoke tests. Check accessibility, reduced motion, and mobile performance. Report measured results rather than unrun coverage or Lighthouse claims.

First milestone: ten pilot makers complete the exchange and report whether feedback helped. Measure activation, waiting time, and review distribution before setting growth targets.


## Latest plan coverage - 4 December 2026

END_TO_END_PLAN.md maps every existing route family and planned extension. This was a documentation planning pass, not a rerun of application/security suites. Historical 2 December verification recorded 23 unit tests, six browser tests, build/typecheck/lint and local MCP smoke checks. Those do not prove a live backend, actual directory-form coverage or any commercial marketplace capability. Current test inventory is the implementation reference; earlier 16-test figures above are dated history.

Additional acceptance tests required as features are built:

- First-free entitlement consumed only on successful publication, not draft/rejection; deletion does not restore it. Parallel publication and duplicate checkouts cannot grant free or paid entitlements twice.
- Optional first-product and required additional-product Premium still require approval and three distinct eligible credits. First paid publication consumes first-product position. Reserve credits at booking and consume once at activation. Price/inventory change needs a new explicit choice; no duplicate placement billing.
- Server-webhook fulfillment, delayed confirmation, duplicate/out-of-order events, excess payment refund, cancelled checkout and entitlement revocation are reconciled.
- Directory pilot validates the complete prompt-to-browser path against authorized real products and actual destination forms, not just mocked APIs or prepared packets.
- Approved product/profile/version and named target scope constrain every write. Login, new accounts/permissions, CAPTCHA/OTP, fees, badges, legal commitments and major launches pause correctly. Owner-action completion is revalidated before resume.
- Unknown outcomes are not retried blindly or counted as delivered. Task leases prevent two assistants submitting the same target. Restart preserves progress. Submitted/pending/live/rejected/skipped/blocked states and source/evidence remain distinct.
- Contracted scope is fit-checked before payment; attempted/invalid/skipped forms do not count as acknowledged deliveries. Replacements/partial remedies follow the actual published contract. Later live observation never consumes another quota unit.
- Refund/expiry/deletion/revocation stops new tasks; in-flight outcomes settle once. Local browser sessions are not assumed to migrate across devices or continue while execution is closed.
- Browser/session secrets never enter prompts/logs/exports; evidence upload is consented/redacted/private. RLS isolates campaign, order, evidence and future buyer conversation records.
- Future marketplace tests include ownership checks, seller-reported vs verified labels, private inquiry access, abuse controls and seller-marked sale status. No acquisition payment is simulated as completed in introduction-only scope.
- Verify current offer copy in HTML and Markdown against PRD before release; this planning pass does not itself update stale application copy.


## Weekly launch alignment - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for the target contract: first product Free or optional $15 once lifetime Premium; later products Premium required. Free receives earliest available Free week; Premium chooses an available Premium week. Initial configurable defaults are 35 Free/10 Premium seats, full future Monday-Sunday UTC weeks, next 21 weeks, 24-hour cutoff and 15-minute checkout holds. Record the first successful publication of either tier, with no banked second-product Free allowance.

Weekly votes, all-time votes and accepted feedback tests are different records/counters. Voting grants no launch credits and paid status never changes organic ordering. Reserve seat/credits transactionally, verify payment, activate at the week boundary and close results idempotently. Lifetime status survives weekly exposure; no renewed charge or automatic relaunch. Old $9/$29 advertising proposals are held. Current preview code does not implement these controls. Clerk supplies planned account/session identity; Supabase supplies planned database/storage with appropriate ownership/RLS.

Required implementation/verification covers capacity races, first-product and credit reservation races, bounded checkout holds, late/duplicate/cancelled payments, atomic upgrade/reschedule retaining old seats on failure, cutoff/UTC boundaries, missed-start recovery, opt-in Upcoming teaser privacy and Markdown parity, self/duplicate/retracted votes, closed weekly results, later all-time-only votes and audited abuse corrections. Never treat a cached availability count, local tier flag, client clock, vote, or browser checkout return as trusted fulfillment.


## B01 baseline reverified - 5 December 2026

`pnpm lint`, `pnpm typecheck`, `pnpm test:run` (23 tests), `pnpm build` (160 static pages), `pnpm mcp:build`, `pnpm mcp:smoke` and `pnpm test:e2e` (6 tests, production preview) passed. Browser tests used the installed Chromium executable via PLAYWRIGHT_EXECUTABLE_PATH; no browser download or live directory write occurred. See BUILD_LOG.md for exact commands/environment and BUILD_PLAN.md for next unit B02. No application source changes were required.

Database RLS/integration, Clerk, Dodo, live weekly booking/voting and real directory-form coverage are unimplemented/unverified, not implied by this pass. Docker CLI exists but its Linux engine is unavailable; Supabase CLI/psql are absent from PATH. No dependency/security audit was run in this baseline.


## B02 SQL permissions verified - 5 December 2026

`pnpm test:run` passed 24 tests across 3 files, including a development-only PGlite PostgreSQL test applying both versioned migrations and the 61-assertion SQL permission suite. Lint and typecheck passed. `pnpm test:db` runs the targeted database test without Docker. Supabase roles/auth.jwt() are shimmed only in this embedded test; that is not end-to-end authentication.

The identical migration files and rollback-only SQL suite were then run successfully in the identified hosted SubmitFarm-dev project, PostgreSQL 17.12. Postflight verified 20 categories, 7 RLS-enabled tables, zero product/profile/private-identity/staff fixtures and zero temporary test helpers, with authenticated provisioning/test-counter mutation privileges false. The app still uses sample/local data. Clerk/native JWT/PostgREST, Storage buckets/uploads and later trusted workflows require subsequent tests. Build/e2e were not rerun for this SQL/test-only unit; B01 results remain dated evidence.
