> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

# SubmitFarm - Build Tracker and Assistant Handoff

Updated: 5 December 2026. Implementation authorization: **B03 authorized by the user on 5 December 2026 ("okay start with b03")**. This covers Clerk/session/Supabase integration code, dependencies, tests and tracking. B02 migrations are already applied to hosted dev. Account/security settings or additional hosted permission changes must use the applicable confirmation flow; no real directory submission, payment or unrelated project is authorized.

This is the operational progress source of truth. Product rules remain in [PRD.md](PRD.md), [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md), [END_TO_END_PLAN.md](END_TO_END_PLAN.md), [ARCHITECTURE.md](ARCHITECTURE.md) and [AGENTS.md](AGENTS.md). [BUILD_LOG.md](BUILD_LOG.md) is the append-only history of completed attempts and handoffs. Installed skills and competitor research do not override these sources.

**13 December 2026. Directory campaign workflow finalized.** The owner approved the [independent directory campaign workflow](WORKFLOW_ALIGNMENT.md#approved-directory-campaign-workflow) as a documentation decision. The [directory implementation order](#directory-campaign-implementation-order) supersedes earlier campaign dependencies. No new build unit, checkout, hosted migration or external submission is authorized here.

## Site spacing pass - 14 December 2026

The Step 4 website badge uses a compact 246 × 84 px preview tile at its full size. Both themes use the same 220 × 48 px dimensions in the preview and copied HTML.

Shared page spacing adapts to screen width, and the footer uses a stable four-column grid on desktop and tablet with two columns on phones. The homepage uses the reference screenshot for desktop spacing. The centered launch form reaches 576px, and the weekly board and its sidebar sit 32px apart on wide screens. The guide and closing form use the wider homepage gutters. The board and sidebar stack on smaller screens.

## Global typography standardization — 14 December 2026

The site uses Instrument Serif Regular for display typography and Instrument Sans Variable for body and interface text. Local Next.js font loading and shared tokens apply across page families. Code and MCP configuration continue to use monospace. The owner authorized B18 private product preparation on 15 December 2026.

## B18 private campaign product preparation - 15 December 2026

The directory packages link to a signed-in preparation workspace, preserving the package through sign-in and account setup. The workspace can copy basic facts from an owned product or import a website using the existing scraper, with editable fields and manual entry. Campaign details use a separate owner-only table and do not change public product records.

**Current handoff:** B18 is Done. The owner applied [migration 014](supabase/migrations/202612150014_directory_campaign_products.sql), accepted the production report, and executed the fixture cleanup. Independent read-only checks returned zero in all five fixture categories. Zipora remained published with its 14 December booking, and its public HTML and Markdown returned 200.

## B19 directory matching and private review - 15 December 2026

The owner approved the [B19 plan](B19_DIRECTORY_MATCHING_PLAN.md) at `316e79b`. The saved-product workspace now leads to deterministic, source-backed directory matches and revision-bound batch review. Only the existing CurlShip route can qualify for the execution-ready group. Its verified Zipora listing is excluded as a duplicate. Owner-assisted and researched destinations retain their own evidence and limitations.

**Current handoff:** The owner applied [migration 015](supabase/migrations/202612150015_directory_matching_batches.sql) on SubmitFarm-dev, and all six postflight checks passed. Two real Clerk accounts passed production acceptance for matching, batch review, approval, reopening, cancellation and privacy. The simulator passed in embedded PostgreSQL. Approval grants neither payment entitlement nor external execution access. Purchasing and remote MCP execution remain disabled. Disposable fixtures await separately approved cleanup. B21 awaits explicit owner approval of the production acceptance report.

## Directory submission landing page — 14 December 2026

The public `/submit-to-directories` landing page presents Starter at $29, Growth at $49 and Complete at $79 for one product. All three packages are Coming soon. The page includes the real catalogue count, planned assistant compatibility, the campaign workflow, comparison, FAQ, and a public Markdown twin. The existing local brief remains available in an expandable panel. The pricing section leads directly into the plans.

The landing page uses a compact catalogue preview, aligned pricing cards and stacked comparison rows on phones. The build preview banner is hidden on this route. The local MCP brief is identified as a browser tool for the prototype. Paid campaigns and hosted MCP access are still coming soon.

The landing page is separate from campaign implementation. Starter opens first after eligible coverage, client compatibility, account-bound MCP access and checkout pass their release gates. Growth and Complete require additional proven coverage. Further B17 pilots and hosted campaign work follow the directory implementation order and await explicit authorization.

## Site redesign and B12 discovery — 11 December 2026

The landing page uses the wordmark's Instrument Serif for the hero, weekly board, guide and closing heading, with Instrument Sans for body text and controls. The hero uses the regular display face across widths. The voting status remains readable at narrow widths, and directory actions use quieter styling to keep the launch form prominent.

The homepage hero uses one line on desktop and two lines below 901px. On phones, the week controls sit directly beside the board heading.

The homepage introduction describes drafting a launch page from a website, reviewing it, and submitting it to the weekly board. The Markdown homepage uses the same copy.

The landing-page spacing pass groups the hero form and its note, and aligns launch row identity, metadata, and voting controls on desktop and mobile. A populated layout was verified privately using genuine product copy while the live board was empty.

The homepage uses a centered headline and URL form above a single ranked weekly feed. Directories and available historical results sit beside the board on desktop and follow it on mobile. The headline and body use Instrument Serif and Instrument Sans, with SubmitFarm's blue accent. B12 discovery work remains pending.

The homepage board has compact week and all-time controls. Its timer counts toward the next Monday 00:00 UTC opening when the board has no live voting, and toward the closing boundary when voting is live. At rollover the page refreshes for the scheduled state. The all-time view combines current and finalized vote totals using the existing public results functions.

The responsive homepage pass brings the weekly board closer to the URL form, adds verified ranking positions and directory links, and pairs the launch guide with a more prominent closing form. The mobile order places the directory guide after the first five launches, or after the shorter list. The homepage includes no advertising slots or sponsored treatment.

The owner requested a full redesign using the recorded ProductsFarm journey. SubmitFarm uses its own blue visual identity. The homepage, All Products, Recent, Most Tested, Upcoming and Archives now share discovery navigation. The homepage shows the previous week's leaders only when final results exist, with a matching Markdown section. Product detail, launch workspace, dashboard, authentication and directory campaign layouts received an interface pass. Compare now uses shareable selections of two published products with the same facts in HTML and Markdown. B12 remains in progress for approved public media, maker discovery and opt-in Upcoming records. B13 remains pending for launch management and sharing.

## Duplicate website notice — 11 December 2026

The launch form keeps the entered URL visible during its duplicate check, flags the field inline, and links a published duplicate to its public page and the dashboard. An approved, scheduled submission is identified to its owner through the dashboard link. Saved account drafts are managed in the dashboard. An explicit `/submit?draft=…` link can still open its owner's draft. B12 discovery implementation remains the next build unit.

## Weekly voting and rankings — 11 December 2026

B11 implements authenticated weekly upvotes and retractions, one vote per account and product, self-vote rejection, live board ordering, and saved results in the launch archive. Voting stops at Monday 00:00 UTC even if the closure worker is delayed. Migration 013 is installed on SubmitFarm-dev, and the owner’s Cron screenshot showed both jobs succeeding on 11 December at 11:28 IST. The live HTML and Markdown archive show that no weeks have closed yet. Check the signed-in board after ZIPora publishes, then verify the first real closed results after the following Monday.

## Scheduled founding launches — 11 December 2026

B10 implements automatic publication for any eligible founding Free claim, current-week board and permanent All Products visibility, owner cancellation before cutoff, and explicit rebooking for missed starts. Migration 012 is present on SubmitFarm-dev. The owner enabled Supabase Cron, and the Jobs screen showed a successful run on 11 December at 10:44 IST. Hosted readback confirmed ZIPora is approved for 14 December 2026 at 00:00 UTC and remains private. Verify the owner dashboard and public HTML/Markdown after the actual start.

## Founding Free launch — 10 December 2026

Step 4 saves and submits the current Free draft in one action. Server checks can approve the listing and reserve the earliest available Free seat, or queue it with a private reason for a moderator. Moderator approval also attempts assignment. Founding bookings consume zero feedback credits. On 11 December, the owner ran migration 011 and booked ZIPora on SubmitFarm-dev. Hosted readback confirmed one approved ZIPora listing for 14–20 December 2026, with 34 Free seats remaining after the owner's 35-to-34 check. Entering an existing listing URL now routes makers to their submission or the public listing.

## Sign-in, sign-out and draft handoff — 10 December 2026

Google and email code share the existing account completion route. Starting sign-in from the wizard hands the current browser draft to the selected account in the same tab, including the step, draft content and plan preview. Signed-in browser drafts are scoped to the account, and sign-out asks before discarding unsaved edits to a saved draft. The Clerk development instance used by the Vercel preview has passwordless sign-up enabled. Clerk reports that passwords are optional and that email code and Google are enabled. A fresh end-to-end sign-up after the settings change remains to be verified.

## Richer website preparation — 10 December 2026

The browser allows up to 20 seconds for preparation, with a bounded server scraper. It reads the submitted page and up to four linked pages on the same origin, one per purpose: pricing, product features, downloads and about. The preparation screen shows real stages and lets makers enter details manually while the import is running. It imports at most one usable cover and asks the maker to confirm pricing when it is unknown. Existing draft edits and the four-step flow remain available.

## Cross-site import accuracy — 10 December 2026

The importer uses product copy rather than footer or navigation for optional fields, verifies platform evidence from individual download and store links, and distinguishes free-to-start pricing from explicitly free products. It continues to return one usable cover. Verified against ZIPora, OBS, Cal.com, Anytype, ProductsFarm, and Unfair. Missing public evidence can leave fields unfilled for review.

## Better category and cover import — 10 December 2026

The importer prioritizes the product’s title, tagline, description and main heading when suggesting categories. It checks for one usable cover, preferring the declared social image. ZIPora’s public page now imports as Productivity and Video and audio with its main social cover. Re-import refreshes inferred categories and preserves manual selections or saved-draft categories.

## Guest badge verification — 10 December 2026

Step 4 can check a browser draft’s public badge before sign-in. The guest endpoint returns a result without writing records. A saved account draft still uses the authenticated endpoint to store verification for the current revision. Both paths use the same bounded public-page fetch and exact embed matcher.

## Original Step 4 badge artwork — 10 December 2026

Step 4 displays the original Featured light and dark PNGs and uses the same assets in the embed. Existing draft embed URLs continue to work before submission. Verification checks the saved draft’s embed on the maker’s site. The product link becomes available after publication, and award badge eligibility remains separate.

## Launch comment row — 10 December 2026

Step 4 presents the launch comment as a compact dashed row with a plain Write it action. The private comment editor and saved-draft behavior remain available.

## Badge theme toggle — 10 December 2026

Step 4 uses a compact segmented Light and Dark toggle with sun and moon icons and a visible selected state. The selected theme still controls the badge image and embed code.

## Step 4 copy cleanup — 10 December 2026

Removed the preparation summary, readiness checklist, founding-phase notice and duplicate sign-in panel from Step 4. The bottom action bar handles sign-in for guests, and clearing browser preparation remains available. Existing server-side requirements and review actions still apply.

## Step 4 launch plan preview — 10 December 2026

Step 4 now shows plan and week previews, an optional Free badge embed, the existing private launch comment, and the existing draft and moderation actions. Plan and week selection is transient and does not reserve or purchase a seat. Free displays the earliest eligible week and Premium can browse open Premium dates. Migration [010](supabase/migrations/202612100010_launch_week_preview.sql) is ready for owner review. It adds aggregate UTC availability and revision-bound private badge checks, with no seed inventory or hosted apply. Until approved and installed, availability and badge verification show a recoverable unavailable state. Real week inventory, transactional claims, eligibility checks, activation, voting, and Dodo are still pending.

## Submit-step sizing — 10 December 2026

Completed owner-requested sizing from the supplied screenshot across all four steps: 1152px workspace/action bar, responsive 348px preview, larger headings/help text. Existing design, content and logic preserved. Four-step Playwright workflow passed; CSS layout measurements passed at 1920/1440/1024/850/768/390/320px without document overflow. Authenticated acceptance was not rerun.

## Preview logo alignment — 10 December 2026

Completed the owner-requested vertical centering in the board preview with one CSS alignment change. PostCSS/scoped declaration checks passed; browser appearance remains for owner review.

## Submit-step wording update — 10 December 2026

Completed the owner-authorized text-only update for Steps 1–4: concise product details, private saving, moderation review and honest founding-phase/booking status. Restored layout, styles, fields and handlers remain unchanged. Targeted ESLint and all 8 submit-workflow tests passed; full TypeScript AST/JSX-attribute comparison confirmed copy-only changes. No hosted changes or browser acceptance performed.

## Latest owner rollback — 10 December 2026

Owner requested another rollback specifically for submit steps after the two submit-layout commits had already been reverted. Submit form/preview/modal code already matches `76f9dd5`; the remaining wizard styles and responsive rules are now restored from that baseline. Shared control/body styling is scoped back to the original values on the submit route only. The rest of the website’s public design and genuine-data changes remain. Do not reapply the rejected submit redesigns without a new request.

## Current redesign handoff — 10 December 2026

Owner authorized the complete visual alignment from the attached redesign brief, including relevant checks and automatic commit/push. **Implemented and locally verified:** shared Unfair-inspired styling, real-data public discovery/Markdown alignment and production browser verification (112 unit/integration tests, 12 E2E tests, 68 routes at five widths). Source committed and pushed as `032a4c1`. Vercel readiness is checked through the commit status; authenticated/populated owner review remains the next acceptance step. Preserve Antigravity's working wizard, auth, drafts, uploads, moderation, badges and branding. No database migrations, hosted records, pricing changes or pending Step 4 features are authorized by this pass.

The 7 December repair notes below are historical. Current verification, route coverage and honest limitations are recorded in REDESIGN_COVERAGE.md and the latest BUILD_LOG entry. Live authenticated/admin acceptance and deferred webhook delivery remain separate from visual work.

## Current repair handoff — 7 December 2026

Owner authorized fixing the second Muse audit and automatic push. Google login is now owner-reported working and Muse-observed with profile creation, session refresh and sign-out. Email-code live acceptance is still pending. This supersedes the historical login-unresolved summary below for Google only.

- Fixed code-level workspace loading issues: draft loading no longer waits on submissions/reports; requests and body parsing have a 12-second deadline; empty drafts, optional-panel failures and retry actions are visible. Test-drive initial loading is separate from empty/error/not-configured states, with bounded fetch and retry.
- Removed any implication that a public maker page is available during setup. No private profile publication or new public route was added.
- Comparison table containment/keyboard scrolling, bounded More menu and heading word spacing adjusted. Rendered visual acceptance remains pending; no claim that all reported missing spaces share one verified cause.
- Verification: typecheck and targeted lint passed; all 70 tests passed (12 files, including workspace request tests). Hosted signed-in retest remains required. No hosted migrations, settings, records or secret values changed.
- Next: verify account drafts/empty/error/retry in the deployed signed-in workspace, plus layout at 958px/mobile. Then complete B04–B06 acceptance and approved hosted B07 setup/start checks before B08. B03 webhook remains deferred.

## Audit repair override — 6 December 2026

The owner authorized the audit repairs ("okay lets do it"). This section supersedes older handoff claims below while repair acceptance is in progress.

- **Do not apply migration 007 yet.** Commit `740f481` contains only `wha`, not SQL. The previous B07 readiness/test claims do not establish that committed implementation. A replacement migration is now under local verification; no hosted application has occurred.
- Current work: restore B07 trusted issuance/RLS; correct directory offers and Markdown, legal preview accuracy, reported URL aliases and MCP path; consolidate CSS; diagnose deployed authentication.
- B07 now requires a dedicated `TEST_DRIVE_SIGNING_SECRET` (random, at least 32 characters). Clerk/Supabase keys are no longer reused. Configure privately before signed-in start acceptance.
- Hosted login remains **unresolved**. Muse observed email-code errors; owner reported Google failure. The app URL was previously corrected to the Vercel domain. New safe provider-code diagnostics are implemented locally, not deployed. Do not assert an origin/key/provider cause without the actual response.
- Current Git baseline: branch `main`, checkpoint `740f481`, remote `https://github.com/preethu2896/SubmitFarm.git`. These repairs are local and uncommitted until explicitly recorded otherwise.
- B03 deletion webhook remains deferred; B04–B06 live acceptance remains incomplete. B08 is not started. No payments, publications, account deletion or directory submissions are authorized by this repair pass.
- Local validation: 68/68 tests passed (single worker, 15-second test timeout); lint passed; isolated production build passed, including final type validation and 161 static pages. Browser navigation timed out, so visual/E2E acceptance is pending. Details are in `AUDIT_REPAIRS.md` and BUILD_LOG.md.

## Read this first: current handoff

| Field | Current value |
| --- | --- |
| Current phase | 10 December redesign implemented and locally verified; source commit `032a4c1` pushed. See REDESIGN_COVERAGE.md for 68-route coverage and remaining authenticated/populated acceptance. Earlier delivered foundations: Branding Assets, Favicon, Dynamic `/api/badge/[slug]` Endpoint, Medals & Sponsored Card Foundations implemented and verified locally (`origin/main` updating past `92e58a8600d18bd9916d025a926e7d2b0420552a`) over hosted `SubmitFarm-dev` (`lwhwmuykcrdgncjxjhvd`, Migrations `001`–`009` applied). **Pending manual acceptance & deferred work:** owner manual verification of the new brand logo, Instrument Serif wordmark, favicon, badge embed UI, medals, and `/api/badge/[slug]` endpoint on `https://submit-farm.vercel.app`; Step 4, payments, booking, ranking, and verified weekly winner achievements remain unimplemented; `B03`–`B06` authenticated acceptance & independent hosted concurrency/interrupted-transfer recovery remain pending. |
| Next unit | Review deployed redesign and genuine populated/authenticated/admin states listed in REDESIGN_COVERAGE.md; then owner performs manual verification of deployed branding/badges/wizard Steps 1–3 on `https://submit-farm.vercel.app`, then authorizes Step 4 / `B09`–`B13` or `B03`–`B06` acceptance as needed. |
| Last completed work | 10 December: Integrated branding assets (`public/brand/logo.png`, favicon `app/icon.png` + `app/apple-icon.png` replacing `app/icon.svg`, `Instrument Serif` `400` wordmark in navbar/drawer/footer/auth), optimized all 8 `public/badges/*.png` files cleanly to `220×48`px without aspect distortion, added `GET /api/badge/[slug]` (`lib/badges.ts`, `app/api/badge/[slug]/route.ts`, rejecting sample/unverified products and keeping winner badges unavailable until verified weekly results exist), added `<BadgeEmbedPanel />` (`components/badges/badge-embed-panel.tsx`, HTML/Markdown copy + light/dark previews) on published dashboard submissions (`components/account-drafts.tsx`), added `<MedalBadge />` (`components/ui/medal.tsx` using `public/medals/{gold,silver,bronze}.png`), added `<PremiumCrownIcon />` SVG (`components/ui/premium-crown.tsx`, white crown in `#0033FF` circle), and prepared `.is-sponsored` card styling (`#EBEFFF` background + subtle blue border in `app/theme.css`). Verification passed after final edits: `pnpm typecheck`, `pnpm lint` (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`), `pnpm test:run` (`16/16` files, `109/109` tests), `pnpm build` (`155` static/server routes + post-build `pnpm typecheck`), and `pnpm test:e2e --reporter=list` (`12/12` Chromium tests in `1.6m` against `next start`). |
| Current application | `origin/main` serves the updated SubmitFarm logo/favicon/Instrument Serif wordmark, optimized badge/medal assets, `/api/badge/[slug]`, and Steps 1–3 submission/extraction over `SubmitFarm-dev` migrations `001`–`009`. |
| Missing core integrations | Step 4 (`Launch`), weekly booking/voting/winners (`B09`–`B13`), Dodo payments (`B14`–`B15`), live `B07`–`B08` credits, interactive `B03`–`B06` hosted acceptance, canonical maker route selection (`/u/[handle]` vs `/founders/[handle]`), deletion webhook (deferred), and optional `anon` `source_draft_id` revoke. |
| Missing directory product | Product-bound hosted entitlements, complete assistant browser workflow, synchronized checkpoint/evidence tracking, campaign lifecycle and paid coverage |
| Marketplace | Later proposal only; omitted from initial navigation (`portfolios` removed); no fees, escrow or acquisition transaction service selected |
| Work in progress | `B03`–`B06` remain incomplete (`In progress` / `Implemented, verification pending`). Step 4, payments, booking, and ranking logic remain unstarted. Do not replay `001`–`008` or mark `B03`–`B06` or `B09`+ Done. |
| Current verification | Owner (earlier + 9 Dec preflight & Migration `009`): Google sessions, single-account email code, draft CRUD, `006` + `/admin` manual dev check, hosted `008` rollback permission test, hosted `SubmitFarm-dev` read-only `009` preflight, and all 12 consolidated `009` post-migration SQL checks confirmed cleanly. Local (10 Dec): `pnpm typecheck`, `pnpm lint` (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`), `pnpm test:run` (`16/16` files, `109/109` tests), `pnpm build` (`155` routes + post-build `pnpm typecheck`), and `pnpm test:e2e --reporter=list` (`12/12` Chromium tests in `1.6m` against `next start`) passed. Manual live verification of branding/badges on `https://submit-farm.vercel.app`, authenticated `B03`–`B06` acceptance, independent multi-connection concurrency, and interrupted-transfer recovery remain **pending owner verification, not passed**. |
| Git baseline/commit | Repository `main` updating `origin/main` past `92e58a8600d18bd9916d025a926e7d2b0420552a`. |
| Exact next owner action | Approve exact disposable hosted test accounts/records and cleanup rules (preserving `Zipora`, `Career Radar`, and existing product records) and run the interactive Muse `B03`–`B06` acceptance prompt with owner-entered auth steps; also confirm open founding-phase tier-parity, booking-transition, and canonical `/u/[handle]` vs `/founders/[handle]` maker-route decisions before `B09`/`B12`. |

### Existing work: do not rebuild blindly

| Existing area | Evidence in repository | Status relative to final product |
| --- | --- | --- |
| Public UI and discovery | `app/`, `components/`, `lib/catalog.ts`, `lib/reference-pages.ts` | Existing preview; fixtures, not live account data |
| Public Markdown | `middleware.ts`, `app/api/markdown/route.ts`, `lib/markdown.ts`, `lib/reference-markdown.ts` | Existing preview implementation; future routes/data need continued parity |
| Local drafts | `lib/drafts.ts`, draft form/dashboard components | Existing browser-only behavior; server import/persistence pending |
| Development DB foundation | `supabase/migrations/`, `supabase/tests/`, `supabase/README.md` | B02 applied to hosted dev; website is not wired to it and Clerk integration is pending |
| Local directory prototype | `mcp/server.ts`, `mcp/workflow.ts`, `mcp/smoke.ts`, `lib/directories/catalog.ts` | Single API adapter plus browser packets, not full campaign automation |
| Tests/scripts | `package.json`, `tests/`, Playwright/Vitest configs | Existing; re-establish baseline before claiming current pass results |
| Implementation limits | [REBUILD_COVERAGE.md](REBUILD_COVERAGE.md), [mcp/README.md](mcp/README.md) | Explicit historical/current prototype boundaries |
| Latest product plan | [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md), [PRD.md](PRD.md) | Target specification, not runtime implementation |

Historical documentation records 23 unit tests, six browser tests, production build/typecheck/lint and MCP smoke passing on 2 December. These are dated results, not verification of the current tree. Old UI/Markdown includes superseded manual-service offers, spotlight copy and practice/farm experiments. Bring it into alignment as its corresponding units ship; never assume updating docs already updated the application.

## Status and completion rules

- Pending: not implemented/verified in this tracker.
- In progress: an authorized unit has started; record actual files and remaining tasks before interruption.
- Implemented, verification pending: code exists but required checks are incomplete or unavailable. This is not Done.
- Done: acceptance criteria pass with recorded evidence and no missing requirement for that unit.
- Needs owner input: name the exact absent configuration/decision and which independent work can still proceed.
- Deferred: outside the current release or conditional on a later pilot decision.

Keep code completion, test completion and deployment separate. A mock proves only the mocked behavior. A local migration file does not prove remote schema/RLS applied; a fake browser packet does not prove a directory submitted. Never use budget/context pressure as a reason to mark work Done.

After each authorized unit, update this table, the current handoff, related specifications when behavior changed, and BUILD_LOG.md in the same work session. If incomplete, save the accurate partial state instead. Update after each unit inside an authorized multi-unit series; do not require a fresh permission question for every reversible action already authorized.

## Reorganized dependency-aware implementation sequence (7 December 2026)

Under the owner's founding launch strategy, the initial cold-start problem is solved by disabling the mandatory three-credit requirement during an initial founding launch phase (covering at least the first launch week) instead of using admin bootstrap listings, fictional products, fake engagement, or automatic publication upon moderation approval. Existing `B07` challenge-start code is preserved, and `B07`–`B08` verification/completion + mandatory credit activation move after initial real-product publication:

| Step | Milestone / scope | Mapped units | Depends on | Current status |
| --- | --- | --- | --- | --- |
| 1 | Repository hygiene & obsolete portfolio removal | Hygiene (`b9fefc0`) | Owner authorization | Done (local verified & pushed) |
| 2 | Founding policy, `/submit` wizard (Phase 1 & Page 02), Phase A design/navigation & Page 01 Homepage refinement | Docs alignment, `604a4f7`, `b9777fe`, `77b91cd`, Page 02 + `009` | Step 1 | Phase A (`b9777fe`) & Page 01 (`77b91cd`) done/pushed; Page 02 (`/` excluded, `/submit` + `009`) implemented & verified locally (9 Dec), **awaiting owner approval of migration `009` before hosted apply & push**; `B03`–`B06` hosted acceptance still pending |
| 3 | Complete outstanding `B03`–`B06` hosted acceptance | `B03`–`B06` (`B03` webhook deferred) | Steps 1–2 & explicit owner hosted test authorization | Matrix & Muse prompt prepared (8 Dec); execution pending (`B03`–`B06` remain incomplete) |
| 4 | Founding-phase launch eligibility (server-controlled 0-credit exemption; completeness, moderation, ownership, first-product checks still mandatory) | `B09` prerequisite | Step 3 | Pending |
| 5 | Weekly scheduling, booking and activation (Free queue, UTC weeks, Monday 00:00 UTC activation, 0-credit founding-phase reservation support) | `B09`, `B10` | Steps 3–4 | Pending |
| 6 | Real public product discovery and Markdown parity (replace fictional catalog on main surfaces with real published products, profiles, assets, `/upcoming`, `/weeks`, `/founders`, `/u/[handle]`) | `B12` | Step 5 | Pending |
| 7 | Weekly voting, rankings, results and maker/admin launch dashboards | `B11`, `B13` | Steps 5–6 | Pending |
| 8 | Premium launches, Dodo one-time payments and pilot hardening | `B14`, `B15`, `B16` | Steps 5–7, Dodo config, final terms & tier-parity confirmation | Pending |
| 9 | Complete and verify `B07`–`B08` feedback and launch-credit functionality against real published products | `B07`, `B08` | Step 6 (`B07` preserved; `B08` pending) | `B07` implemented, verification pending; `B08` Pending |
| 10 | Activate mandatory three-credit launch requirement | Post-`B08` policy gate | Step 9 + adequate real target pool + explicit owner approval & transition/grandfathering confirmation | Pending (requires explicit owner approval) |
| 11 | Independent, parallel directory campaign track | `B17`–`B24` (`B25` deferred) | `B01`; verified account/ownership boundaries for `B18`; campaign-specific provider readiness for `B23` | B17 partial; hosted campaign work pending |
| 12 | Deferred Marketplace | `B26`–`B27` | `B16`, `B24` & explicit prioritization | Deferred |

### Dependencies required for this sequence to work safely

- **Database schema decoupling (`B09`/`B10` before `B08`):** `launch_bookings`, `book_launch_week`, and `activate_launch_week` must not require `launch_credits` or `test_drives` tables to exist or be populated during the founding phase. Bookings must snapshot a server-authoritative `required_credits` (`0` during founding phase vs `3` post-activation) so confirmed founding-phase bookings remain valid across Step 10 credit activation.
- **Public approved asset & profile exposure (`B12`):** `public.products` already limits `anon` reads to `status = 'published' AND is_sample = false AND published_at <= now()`, while `product-assets` storage is currently private (signed URLs in maker/admin APIs). `B12` must expose approved assets of published products safely without exposing pending/rejected assets or private `account_drafts` / `moderation_internal_notes`.
- **Durable UTC scheduler (`B10`/`B11`):** Production hosting/cron infrastructure (not yet selected) must run Monday `00:00 UTC` activation and weekly vote closure idempotently with missed-start recovery and without double-consuming entitlements.
- **UI/API consistency while `B08` is deferred:** `/submit` and `/dashboard` readiness panels must derive requirements from server state (showing completeness, moderation, and tier/week eligibility during the founding phase without fake credit blockers), while preserving `/test-drive` and `B07` challenge issuance without claiming credits are already earned or required.
- **Security invariants:** Founding-phase credit exemption must live strictly in server-side configuration/policy snapshots (never client flags); `/api/admin/moderation` must remain strictly `approved` (never auto-publishing); `B03`–`B06` live isolation, uploads, and non-admin `403` boundaries must be verified before real user scheduling opens.

## Build queue

New build units begin Pending and change only with recorded work/evidence. Dependencies below reflect the reorganized 7 December founding-launch sequence; no unit is marked Done merely because it was reordered. A user can explicitly authorize a different sequence; record the dependency impact instead of silently bypassing it.

| ID | Build unit | Depends on | Status | Completion evidence to record |
| --- | --- | --- | --- | --- |
| B01 | Verify current code/tooling baseline and configuration inventory | User authorization | Done | 5 December checks passed; versions/configuration/limitations and safe commands recorded in BUILD_LOG.md |
| B02 | Core Supabase schema, identity mapping and permissions foundation | B01 | Done | 5 December: migrations 202612050001 and 202612050002 applied to lwhwmuykcrdgncjxjhvd; 61 assertions passed hosted and embedded; final counts/RLS verified, see BUILD_LOG.md |
| B03 | Clerk sign-in, sessions and Supabase authorization integration | B02 | In progress | Sign-in/sign-out/callback/return flow, authenticated DB requests, ownership isolation and deletion-event policy tested (webhook deferred) |
| B04 | Server product drafts and explicit browser-draft import | B03 webhook deferred explicitly | In progress | Save/restore/edit across sessions, consent/conflict handling, no cross-owner reads/writes |
| B05 | Safe metadata scraping and approved asset upload | B04 | Implemented, verification pending | Canonical scrape contract, SSRF/redirect/body/time-budget checks, manual fallback and ownership-scoped storage validation |
| B06 | Product moderation, ownership and duplicate handling | B05 | Implemented, verification pending | Server admin roles, approve/reject/edit/report flow, audit trail, no private-to-public leak; owner verified migration 006 + admin flow manually in dev (non-admin/multi-account checks pending) |
| B07 | Trusted test-drive start/challenge lifecycle | B06 (live start verification moves to Step 9 after real published products exist) | Implemented, verification pending | Signed session-bound challenge, target eligibility, 15-second server interval, expiry and one-active-session behavior |
| B08 | Feedback completion, launch credits and abuse handling (mandatory enforcement gated behind explicit Step 10 owner approval) | B07, B12 (real published targets) | Pending | Atomic accepted test/credit/count transaction, replay/concurrency/UTC duplicates, negative feedback and invalidation cases |
| B09 | Founding-phase eligibility, UTC launch weeks, tier eligibility and transactional reservations | B06 live acceptance, founding-phase eligibility policy | Partial | Founding Free review and booking use zero credits. Migration 011 and the ZIPora booking were verified on SubmitFarm-dev. Premium holds, credit-backed bookings and independent concurrency tests remain pending. |
| B10 | Free booking, scheduled activation and cancellation | B09 | Awaiting live launch verification | Migration 012 and a successful hosted Cron run confirmed. ZIPora’s first live activation and public visibility at the booked start remain pending. |
| B11 | Weekly voting and saved results | B10, B12 | Awaiting live ballot and closure | Hosted migration 013 and a successful vote-closure Cron run confirmed. Live ballot and final rankings verification pending. Separate all-time voting and audited corrections remain future work. |
| B12 | Live public launch/discovery pages and Markdown | B10 | In progress | Live board, previous-week leaders and two-product comparison implemented. Remaining: approved media shared across listings, opt-in Upcoming teasers, founder data, distinct tags, and SEO/accessibility checks with populated launch data. |
| B13 | Maker launch dashboard and moderation/week/vote admin | B11, B12 | Pending | Real readiness/bookings/actions, permitted edits, private workspace and audited admin exceptions |
| B14 | Dodo one-time orders, webhooks and product Premium entitlement | B09, B13, Dodo config & terms | Pending | Verified payment, snapshots, idempotent fulfillment, delayed/duplicate events, cancellation/refund paths and no renewal |
| B15 | Premium calendar, Free upgrade, reschedule and lifetime status | B14 | Pending | Select only available Premium weeks; atomic moves preserve old seat; first paid does not bank Free; late-upgrade race; no second launch for post-launch upgrade |
| B16 | Launch product pilot and release hardening | B10–B15 (Free founding launch needs B09–B13 + hardening; commercial Premium adds B14–B15) | Pending | Authorized real-maker pilot, end-to-end permission/security/mobile checks, monitored job recovery, published commercial/privacy/refund terms |
| B17 | Directory data model and 10 maintained pilot guides | B01; may follow launch work or be authorized separately | Partial. Ten v1.0.0 guides prepared. One Free CurlShip submission verified live. | Relevance/eligibility/fees/badges/logins/fields/freshness/source recorded; no invented scores or production coverage claim |
| B18 | Authenticated campaign product preparation | B03 identity and ownership verification, B17 catalogue/guide evidence | Done. Production acceptance approved and fixture cleanup independently verified on 15 December 2026. | Select an owned product or prepare a new URL privately. Verify nonpublication, account isolation and stale edit protection. Shared remote MCP access remains future work. |
| B19 | Destination matching, one-prompt planning and approved task claims | B18 and owner implementation approval | Production acceptance passed. Fixture cleanup and owner report approval pending. | Match permitted, eligible targets. Bind versioned product facts, guides and a named batch to approval. Exercise atomic claims and limits with a simulated executor. |
| B20 | Authorized live pilot with supported customer assistants | B22 | Pending | Verify ten relevant real destinations with approved products and writes. Test permitted browser/API execution, honest manual handoffs, acknowledgements and recovery. |
| B21 | Owner-action queue, verification and restart recovery | B19 | Pending | Test fail-closed login, verification, fee and badge handoffs, checkpoints, resume and duplicate prevention with controlled or simulated inputs before live runs. |
| B22 | Private campaign progress, evidence, reconciliation and quota accounting | B21 | Pending | Validate redacted evidence, acknowledged-only delivery, separate live checks, unknown outcomes, private dashboard and export before end-to-end pilot. |
| B23 | Independent campaign checkout, verified fulfillment and lifecycle | B20, campaign provider configuration and terms | Pending | Anonymous checkout denial, owned product binding, signed payment events, one-time entitlement grant, scope/revocation/refund/expiry and in-flight reconciliation. Reuse shared provider plumbing if available. |
| B24 | Paid 30-directory Starter readiness and release | B23 plus relevant tested coverage and release approval | Pending | Prove 30 relevant supported destinations for the served segment, clear owner-action and remedy terms, tested client, support/economics and explicit release readiness. |
| B25 | 60/100-directory expansion | B24 plus demonstrated relevant coverage | Deferred | New tested guides/fit, quota/upgrade checks, support capacity and no padded irrelevant targets |
| B26 | Buy-and-sell demand validation and introduction-only pilot | B16, B24 plus explicit user prioritization | Deferred | Buyer/seller demand evidence, ownership review, seller-reported finance labels, private inquiries/report/block; no escrow/closing claims |
| B27 | Full marketplace transactions or other held extensions | Separate approved specification | Deferred | Not selected; no fees, agreements/escrow/transfer service or recurring plan inferred |

B16 public Free release requires its weekly scheduling and voting contract. Earlier direct-publication experiments stay private and labelled. The directory track follows its own dependencies and B24 must not advertise paid coverage before it exists.

## Directory campaign implementation order

The approved sequence is `B17 → B18 → B19 → B21 → B22 → B20 → B23 → B24`. Keep `B25` deferred until the larger tiers have proven relevant coverage. The numbers identify existing units and do not imply order.

1. **B17:** Maintain the catalogue and ten pilot guides. Record permission, evidence and current coverage. The single verified CurlShip result is a starting point.
2. **B18–B19:** B18 delivered owned-product selection and private URL preparation with verified account and nonpublication boundaries. With migration 015 applied, B19 passed hosted matching, approval, cancellation and isolation checks. The task contract was tested with an embedded simulator. Shared authenticated MCP access remains future work.
3. **B21–B22:** Add owner-action states, checkpoints, private evidence, reconciliation and the campaign dashboard. Exercise failure, concurrency and ambiguous outcomes without external writes first.
4. **B20:** Run the separately approved live assistant pilot. The assistant executes only permitted destination actions with its own tools. Confirm evidence, owner handoffs and recovery with real outcomes. Record human-only handoffs separately from verified automated coverage.
5. **B23–B24:** Build and test authenticated campaign checkout, verified fulfillment and lifecycle independently of launch Premium. Gate live sales on relevant tested coverage and published terms. Reuse any safe Dodo provider infrastructure without requiring the `B14` launch entitlement, `B16` release, an on-site launch or launch credits.

## Acceptance detail and intended scope

### B01 - baseline before editing

Inspect workspace, AGENTS and source documents; identify uncommitted user changes, repository/commit status if Git is available, environment requirements and installed versions without printing secrets. Read `.env.example`, not secret values into logs. Establish actual current checks and the browser executable/server requirements. Do not reinstall/scaffold over the existing app. List pre-existing failures separately from any new failures. External project configuration can be requested when needed, not assumed available.

### B02-B06 - trusted accounts and product workspace

Use Clerk as planned identity, Supabase as PostgreSQL/storage, Next.js trusted services and server components by default. Validate Clerk subjects/tokens and map them deliberately; do not rely on a Supabase Auth UUID model. Keep admin roles server-controlled. Migrations are versioned and reviewed before applying to the explicitly selected hosted development project; production is separate. Use reproducible development-project tests rather than requiring Docker. Never apply to an unidentified database. Test real grants/RLS for anonymous, own-user, other-user and admin reads/writes, including storage where relevant. Authentication UI alone does not prove data authorization.

Draft import is explicit, idempotent and conflict-aware. Scraping uses the canonical API and public-address protections; manual entry remains possible. Approval and ownership checks cannot be faked by a local flag. Add no public indexing of drafts or fixture counts.

### B07-B08 - human feedback obligations (deferred activation)

Preserve the exact start/complete API contracts in AGENTS and existing B07 challenge-issuance code. At least 15 seconds is server-checked, not a human-attention claim. Signed session-bound one-use challenges, self-test exclusions, distinct-product credit allocation and UTC duplicate rules need concurrent/replay/early/expired/wrong-owner tests once real published products exist (Step 9). Directory automation and votes never earn these credits. Count updates happen after server acceptance. Moderation must account for already-consumed credits rather than quietly inventing replacements. Mandatory three-credit enforcement activates only in Step 10 after explicit owner approval.

### B09-B13 - founding-phase Free scheduled launch loop and real pages

Follow WEEKLY_LAUNCHES.md for boundaries and booking, with the 7 December founding-phase credit exemption. Server configuration (never client state) disables the three-credit requirement during the founding launch phase (at least week 1) while enforcing completeness, moderation approval, ownership, first-product position and seat reservations together, rechecking at Monday 00:00 UTC activation and consuming reserved credits (`0` for founding-phase bookings; `3` once owner-activated post-founding). The first product can choose either tier, with public paid checkout disabled honestly until B14-B15. A first successful Premium publication still consumes the account's first-product position. No current-week partial launches, pool stealing, auto-publication on moderation approval, fictional products, admin bootstrap listings or private Upcoming leakage. Vote state and test state are separate. Scheduled activation/closure jobs need safe retries and missed-start recovery. Update corresponding public HTML/Markdown and dashboard states together.

### B14-B16 - launch commerce and pilot release

Only provider-verified events grant entitlements. Use server offer snapshots and unique order/fulfillment keys; excess settlement is not a second product. Booking is not publication and redeeming a launch right does not expire lifetime Premium status. If Free activates while a delayed upgrade payment is pending, never create another launch week: owner explicitly chooses post-launch tier upgrade or refund. Set legal operator/contact, lifetime scope, vote retention/privacy, scheduling defaults and precise refund rules before public checkout. Verify actual test-mode scenarios before live payments and obtain whatever live deployment authorization applies to the session.

### B17-B22 - assistant execution first, not only prepared forms

13 December 2026. The [B17 directory research](research/directories/README.md) records the 134-candidate dataset. The private local follow-up includes both official Ahrefs ratings, a revised Top 30, four submission categories, and a proposed 10-entry free pilot. See the B18 handoff for the status of private product preparation.

Guide preparation is complete for this evidence snapshot. The [10 versioned guides](research/directories/guides/README.md) describe fields, evidence, duplicate prevention and operator permission. [Product preflight](research/directories/guides/pilot-products.md) found Zipora already listed on PeerPush and Tools Rodeo, and a Product Hunt match to verify with the owner. One owner-approved Zipora request through the existing MCP returned HTTP 201 and yielded a [verified public Free CurlShip listing](research/directories/guides/curlship-live-evidence.md). B17 remains partial. Further pilot destinations need their own product fit, permission, approval and observed outcomes. BuildVoyage requires the maker to submit directly. The existing MCP architecture remains in use.

The [public catalogue](DIRECTORY_CATALOG.md) exposes the verified 134-directory projection, ten public guides and attributed DR3/DR4 from the production server-only snapshot. The full-width single-page catalogue defaults to descending DR4 and includes link-attribute filters based only on observed samples. It uses one shared credit in the results header. Row arrows open official websites directly and names open local details. Signed-out checks from the rating rollout verified exact-host detail, Markdown output and raw download paths returning 404. Missing results still display Unknown. B17 submission coverage remains one live-tested destination.

One campaign prompt starts product and plan review, then routine permitted submissions after approval. The customer's assistant supplies the browser or authorized destination API execution. One shared remote MCP service supplies matching, guides, instructions, scoped tasks, owner actions, evidence and progress. Enforce account/product/campaign scope and entitlement server-side on every protected operation. Preserve the local stdio prototype and the existing catalogue and launch flow. No separate browser automation engine or per-directory adapter requirement is in scope. A maintained guide and observed outcome are needed for each tested destination. A mock does not establish live coverage.

Login, new accounts/OAuth scope, CAPTCHA/OTP, payments, badges, website edits, legal commitments and prominent launches have explicit owner-action boundaries. A waiting badge task does not stop independent approved destinations. If the assistant can edit the authorized repo/CMS it may prepare an approved badge change; otherwise the owner does it. Detect actual public deployment and destination verification, not just a chat saying done. Never collect passwords/session secrets or bypass directory restrictions.

Unknown results remain reserved until reconciled. Retrying a transport failure cannot send twice or consume twice. Submitted/pending counts once; live is separate. Redact private evidence before upload, require consent and enforce retention/access. A closed local assistant does not imply cloud browser execution continues.

### B23-B25 - managed campaigns, lifecycle and coverage

Require sign-in to purchase and bind verified payment to the owner, approved product and specific campaign. The package includes account-bound access to the shared remote MCP service. A copied endpoint or campaign identifier does not grant access. Check active entitlement before each protected operation, protect concurrent quota claims and revoke access on the applicable lifecycle event. Customer AI and destination fees remain separate.

Upgrade the same campaign, retaining completed work. Under the approved prices, the planned upgrade price differences are $20 from Starter to Growth, $50 from Starter to Complete, and $30 from Growth to Complete. Calculate with order/offer versions and disclosed discount/tax rules, not a client-supplied amount. Grants increase only after verified payment. Downgrades/refunds must not create negative coverage or undo external submissions.

Pause, disconnect, cancel, refund, expire and delete are distinct actions. Pause preserves work; disconnect revokes a connection; cancellation stops new work; refunds change unused entitlement; expiry/deletion still reconcile in-flight unknown outcomes. Never claim remote revocation uninstalls local software or erases exported material. Quota and remedy rules must be settled before paid release. Prove relevant supported coverage, not just a large URL catalog.

### B26-B27 - later, gated scope

Do not build a full acquisition platform as part of the directory or launch MVP. Validate buyer demand first. Initial sale listing/inquiry service does not handle acquisition funds, contractual close, escrow or asset transfer. Market fees and full transaction provider/process need a new explicit decision.

## Inputs and decisions ledger

No secret belongs in this file, logs, public Markdown or a handoff prompt. Record only configuration names, whether configured, and where the owner must set them.

| Input / decision | Needed for | Current evidence/status | Safe handling |
| --- | --- | --- | --- |
| Clerk app, allowed domains/redirects, Google sign-in | B03 | B02 schema is applied to hosted dev; no Clerk app configuration or website SDK integration yet | Use environment settings; validate issuer/subject integration |
| Supabase project/local DB, migrations/storage/RLS configuration | B02-B05 | SubmitFarm-dev (lwhwmuykcrdgncjxjhvd) verified and B02 applied/tested through SQL Editor, PostgreSQL 17.12. No programmatic DB/service credentials stored. Docker is not required | Version local changes; confirm target before remote mutations; do not log keys |
| Dodo test credentials/webhook config | B14/B23 | B01 found no local service environment file or integration; remote configuration unknown | Server-only environment and raw webhook verification |
| Hosting, durable scheduler, backups/monitoring and email | B10/B16/B24 | Not selected/verified | Evaluate current plan limits/compatibility; no deployment assumed |
| Scheduling defaults | B09 and public launch release | 35/10 seats, 21 future weeks, 24-hour cutoff, 15-minute hold are planning defaults | Confirm/configure deliberately; no fabricated scarcity |
| Founding-phase credit exemption & future activation | B09, B10, B14, Step 10 | Founding phase (at least week 1) disables mandatory 3-credit gate; Free + Premium exemption parity proposed; exact activation threshold and confirmed-booking transition/grandfathering rule pending owner confirmation | Server-controlled policy snapshot on booking; never auto-activate credits without explicit owner approval |
| Premium price/lifetime/service and before/after-launch remedies | B14-B16 | $15 once/product planning price and scope documented; precise published terms pending | No live checkout before working delivery/terms |
| Vote privacy/retention/deletion/abuse corrections | B11/B16 | Required policy, not finalized | Preserve safe public aggregate/private identity boundary |
| Real product/owner authority and approved assets | B20 onward | Zipora was approved for one Free CurlShip submission only; broader hosted pilot authorization remains pending | Obtain product and destination-specific approval before live writes |
| Supported assistant/browser setups | B20/B24 | No commercial compatibility matrix verified | Test real capability and documented owner takeover |
| Directory prices, campaign access/support window, skips/replacements and partial remedy | B23-B24 | Prices approved at $29/$49/$79. The 90-day window and refund formula remain proposals | Confirm before sale; no unlimited lifetime hosted campaign promise |
| Marketplace price/providers | B26-B27 | Undecided/deferred | Do not invent fees or transaction support |

If an input is absent, implement only independently testable authorized work and record the exact unverified part. Missing external credentials do not justify fake success or silently skipping required checks.

## Update protocol after every build

1. Before work: read this handoff, AGENTS, relevant specification and recent BUILD_LOG entries; inspect current code/user changes and confirm the authorized unit/series.
2. Mark the authorized unit In progress, with a short current objective. Do not rewrite past log results.
3. Implement the unit's bounded scope, preserving shared records, trusted invariants and private/public Markdown boundaries.
4. Run relevant checks. Record exact commands, dates, environment and results; distinguish passed, failed, not run and unable to verify. Do not expose credentials. A migration applied only locally remains locally verified.
5. Mark Done only if the acceptance criteria pass. Otherwise use the appropriate partial state and describe remaining work/blocker.
6. Append a BUILD_LOG entry with files/contracts/migrations changed, checks, known issues, decisions and exact next action. Include a commit hash only if verified; commit/push/deployment is not automatically implied by updating the tracker.
7. Refresh the current handoff and queue row with evidence links; update PRD/architecture/naming/security/testing if behavior or scope changed. If interrupted, preserve partial work and missing checks before yielding.
8. Tell the owner what works, what was tested, what remains and the recommended next unit. Continue an explicitly authorized series within scope; otherwise wait for the next build instruction. Never treat a new assistant/session as fresh authorization.

## Unit handoff template

```text
Unit ID / title:
Status:
Date:
User-authorized scope:
Delivered behavior:
Changed files and migrations:
Local/remote target (no secrets):
Checks actually run, with outcomes:
Checks not run / unavailable:
Unfinished tasks / known issues:
Decisions made / still needed:
Verified commit or working-tree state:
Running processes / side effects still active:
Exact next step:
Inputs needed:
```

## Hosted B03–B06 acceptance gate (prepared 8 December 2026)

Hosted acceptance requires explicit owner approval of test accounts (`Maker A`, `Maker B`, `Admin Staff`), temporary disposable records (`[Phase-B-Test]` prefix only; never modifying `Zipora`, `Career Radar`, or existing products), interactive browser sign-in/OTP input by the owner (never sharing passwords, OTPs, cookies, or secrets), and explicit cleanup of temporary drafts, `draft-assets` / `product-assets` storage objects, `products`, `moderation_events`, `moderation_internal_notes`, and `product_reports`. Public parity on `https://submit-farm.vercel.app/` does not prove which Supabase project/environment Vercel connects to or deploy `SHA` identity without Vercel dashboard/deployment logs. `B03` deletion-webhook delivery (`POST /api/webhooks/clerk` with `CLERK_WEBHOOK_SIGNING_SECRET`) remains explicitly deferred until configured.

## Prompt for continuing in another assistant

```text
Continue the SubmitFarm project from the repository, not from assumptions about this chat.

Read AGENTS.md, BUILD_PLAN.md (especially current handoff and queue), recent BUILD_LOG.md entries,
PRD.md, WEEKLY_LAUNCHES.md, END_TO_END_PLAN.md, and the relevant architecture/security/testing docs.
Inspect the current code, migrations, configuration availability and uncommitted changes before editing.

Explain the real current state, next eligible unit, missing inputs and required checks.
Do not rebuild existing preview work, claim planned controls already exist, print secrets,
rewrite unrelated user changes, enable unreleased offers or make real external submissions without authority.

I authorize: [fill in a specific build unit or series].
If this field is not filled and I have not otherwise authorized implementation, plan only and wait.

After each authorized unit, update BUILD_PLAN.md status/current handoff and append BUILD_LOG.md.
Record actual files, migrations, test commands/results, unfinished work and exact next action.
Never mark a unit Done because code exists while required integration/testing is incomplete.
```

Another tool needs access to this repository or these files; the chat does not automatically transfer project state or secrets. For a documentation-only handoff, provide the latest files and enough source context. No passwords/API keys belong in the prompt.


## 5 December — Unfair visual direction

User authorized site-wide restyling and design documentation. Inter and Instrument Serif installed pinned; shared palette migrated, productsfarm.css renamed interface.css, canonical theme.css added and imported last. Agent/design/reference/code-style docs updated. Exact That That New Pixel webfont requires an owner-supplied licensed asset. Browser review, build verification and legacy CSS consolidation remain pending. B03 authentication verification remains in progress; this design change does not complete B03.

6 December handoff: shared redesign implemented, verification partial. 36 tests pass; production compilation/static generation pass, lint does not (missing @next/eslint-plugin-next after react-hooks repair). Browser review and exact licensed font remain pending. See latest BUILD_LOG entry.


Latest handoff: lint dependency issue repaired; final isolated production build passed. Pricing aligned with current planning. Local browser connectivity still blocks reliable visual acceptance; do not mark visual redesign Done. Use scripts/review-design.mjs against review server, inspect actual successful screenshots, then fix remaining responsive differences. Font licensing remains pending.


6 December wordmark update: Farm now uses canonical action blue in shared navbar/footer and authentication branding. Source checked; browser acceptance remains pending.

B03 latest live check (6 December): email links still disabled (email_code only); webhook signing secret missing. Owner must save both email-link options in the configured Clerk development app and configure reachable signed user.deleted webhook. Then run real custom Google/email flows and second-account isolation. No B04 started.


Email callback repair and blue development templates applied 6 December. Next: request a NEW link from the running updated app and verify same-browser completion; do not reuse old email. B03 remains in progress until live flow/isolation/webhook verification.


Custom callback fallback corrected: incomplete ordinary email callback now returns to our /signin form, not Clerk /signin/verify. Real email completion remains unverified; retain B03 In progress.


Latest auth direction: use email CODES in our custom form, not magic links. Next: verify owner receives and enters a new code, session persists, then second-account/webhook checks. Do not retry magic links as the primary flow.


Owner confirmed email-code sign-in success. Verification state now hides duplicate email input and uses quiet resend control. Remaining B03: refresh/sign-out/custom Google/new-account coverage, second-account isolation and signed deletion webhook.


Real browser verification now recorded: both signed-in profiles return distinct own-account IDs; second account cannot select first account through profileId parameter on /api/account. No admin access. Do not describe this as direct PostgREST write testing. Webhook setup/delivery remains pending.


## B04 authorized 6 December

User authorized starting B04 while retaining B03 webhook delivery as pending. Account draft API/UI and versioned migration 004 implemented. Local TypeScript and targeted lint pass; three boundary tests and embedded policy suite pass. Hosted migration NOT applied. Deployment/live browser CRUD/import/reload/cross-owner verification remain pending. Do not call account saves live until migration applied.

B04 current handoff supersedes earlier unattempted notes: migration 004 APPLIED to hosted SubmitFarm-dev; rollback test ran successfully and count confirmed zero. Build/types/targeted lint and four tests passed. Real private dashboard loads on localhost:3100, but first UI save failed. B04 IN PROGRESS; investigate POST response before calling storage working. Do not rerun migration. Existing localhost:3000 server serves older app; preview session 68129 runs .next-b04 on 3100. B03 webhook delivery pending.

B04 latest: LIVE SAVE BLOCKER RESOLVED on configured localhost:3000. Real browser POST 200, dashboard list and full-refresh persistence verified. pnpm dev/start now use localhost. Account forms no longer load browser drafts automatically. Private disposable B04 verification draft retained. B04 hardened on 6 December for edit/delete/import retry/conflict edge cases and automated route boundary tests (9/9 in tests/account-drafts.test.ts), plus typecheck, lint, 45/45 Vitest, isolated build, and 6/6 Playwright E2E passing against http://localhost:3000. B04 still In progress awaiting live signed-in browser acceptance for edit/delete, 409 conflicts, import retry, cross-account isolation, and cross-device restoration. B03 deletion-webhook delivery remains deferred. Migrations 001–004 are applied; do NOT replay them.

## ProductsFarm journey alignment — 6 December 2026

User requested public competitor review and relevant Markdown alignment, not runtime implementation. Read PRODUCTSFARM_WORKFLOW_REVIEW.md before continuing. B04 remains In progress (live save/list/reload verified; edit/delete/import/cross-owner acceptance pending), B03 webhook deferred. Next implementation stays finish B04, then B05 URL-first extraction/manual fallback/images; B06 review; B07/B08 feedback; B09–B13 scheduling/votes/live discovery. Acceptance must connect these into a founder journey, not unrelated placeholder pages. Default homepage is weekly vote board, not test-count ranking; feedback discovery stays separately labelled. Do not change prices, replace feedback tests with votes, require Free badges, add relaunches/awards or revert blue design based on competitor observations.

## Latest owner design correction — 6 December 2026

CORRECTION from owner: Unfair.so is the DESIGN reference; ProductsFarm is the WORKFLOW reference. The earlier appearance-switch interpretation was wrong. Keep blue Farm/actions and defer pixel work. Read corrected DESIGN_SYSTEM and ANTIGRAVITY_HANDOFF. B04 and deferred B03 status unchanged.


Publishing authorization (6 December 2026): owner approved pushing this repair patch and future completed authorized changes automatically to origin/main, including the resulting Vercel deployments. Hosted migrations still require their own applicable approval.


## 7 December — Hosted B07 drift and corrective migration 008

Owner supplied SQL Editor evidence: table/RPC exist, but rollback permission test failed because a disabled tester was permitted. Supplied hosted function definition lacks the active-identity/tombstone guard. Added `202612070008_test_drive_active_identity.sql`: inject the missing guard into the existing RPC, preserve its other checks and table/data, reassert service-only execution; repeat application is safe. Hosted application is still pending. Do not replay 007.

Local embedded PostgreSQL test passed after deliberately removing the guard, applying 008 twice, and running all B07 permission assertions including disabled-tester denial. Command: installed Vitest runner for tests/database/core-permissions.test.ts (1 passed, no retained fixtures). No hosted changes were executed by the agent. Next owner step: run only migration 008 in SubmitFarm-dev, then rerun the entire rollback-only b07_test_drives.sql. Stop on any error. Live session-start acceptance remains pending.

Owner reports live draft create/list/refresh/edit/delete all working. Cross-account and browser-import acceptance remain pending.


7 December migration 008 retry: owner SQL Editor run stopped at the explicit format guard, with no change applied. Normalized stored CRLF to LF before matching the function body. Embedded regression now installs the unguarded function with CRLF, applies repair twice, and passes B07 permission assertions (1 database test passed). Owner must rollback any failed transaction, rerun the updated 008, then rerun the rollback-only B07 test. Hosted application and acceptance remain pending.
