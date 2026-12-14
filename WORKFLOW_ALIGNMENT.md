# SubmitFarm — Canonical connected workflow

Updated 8 December 2026 (Phase A closure at commit `b9777fe21048a5da46f0b2657a12cb777d5bdb22`). Owner authorized documentation alignment to the supplied ProductsFarm PDF and URL inventory, approved the founding launch phase policy (7 December 2026) disabling the mandatory three-credit gate during the initial launch phase, and completed Phase 1 submission foundation (`604a4f7`) and Phase A visual/responsive/navigation refinement (`b9777fe`). This remains the target workflow and planning alignment, not a claim that `B09`–`B27` or live `B03`–`B06` acceptance are complete.

## Authority and latest scope

The owner approved the independent directory campaign workflow on 13 December 2026. The [approved campaign workflow](#approved-directory-campaign-workflow) supersedes earlier campaign sequencing and connector assumptions. This is a documentation decision. Existing catalogue, launch and local MCP behavior stays in place.

Unfair.so remains the design reference. ProductsFarm supplies workflow inspiration. Retain blue Farm branding and existing design; pixel work remains deferred. Preserve PRD.md commercial rules and WEEKLY_LAUNCHES.md transactional contracts unless explicitly changed here.

**Permanent real-data rule (9 December 2026):** Pages modified in SubmitFarm must not display fictional, sample, synthetic, or fabricated content (including fake extracted data, fabricated technology/category detection, fake progress percentages, or sample metrics). Use only genuine extracted metadata, real user input, legitimate loading skeletons during active fetches, and truthful empty states. Existing untouched preview routes stay isolated until replaced in their scheduled milestone.

**Do not build portfolios.** Owner replaced the proposed portfolio area with a future buy/sell Marketplace. Omit Marketplace from initial navigation; do not add a working-looking placeholder, sell page, fee or checkout. A Coming soon label is an optional later UI decision, not required now. Existing portfolio routes/components are legacy preview code, not the desired product. Maker profiles and Founders remain separate, required identity/discovery concepts; they are not replaced by Marketplace.

## Evidence reviewed

User supplied `productsfarm-full-analysis-2026-12-07.pdf` (44 pages) and `productsfarm-all-urls-2026-12-07.txt` (2,836 unique URLs). Full report text reviewed; this is not an independent live transaction or visual audit. Its author reports signed-in observations but stopped before product creation, voting, comments, payment or publication. Screenshots were rendered from downloaded HTML, not all captured from live interactive states. Distinguish observed account screens from launch steps inferred from homepage/FAQ copy.

URL counts including index routes: compare 1,173; product 589; maker `/u/` 496; tags 181; directories 141; technology 106; countries 25; category `/c/` 20; week `/week/` 19. Counts are content/template instances, not independent features. The report's '23 categories' contains parsing fragments, and '1 week' contradicts the 19 week URLs. Do not copy those errors. Counts and prices are dated competitor observations, not our stock or offers. Research paths and directory quantities conflict within the PDF; do not assert a definitive unexercised checkout quantity.

## Where our earlier plan diverged

| Surface | Reported reference behaviour | Current SubmitFarm gap | Target |
| --- | --- | --- | --- |
| Homepage | Current week, vote ranking, URL entry | Sample test-count discovery | Actual weekly board plus URL launch entry |
| Launch | URL, extracted draft, edit, account, week | Separate editor/API pieces | One resumable guided journey |
| Dashboard | Owned drafts/launches, week, status, actions, results | Draft CRUD and partial submission panels | Product lifecycle and contextual next action |
| Public product | Permanent page, maker, website, votes/discussion | Fictional catalogue | One authorized published record across all views |
| Maker | Real handle profile, including empty profiles | Unresolved canonical route (`/u/[handle]` vs preview `/founders/[handle]`); no real public profile journey yet | Canonical handle route (`/u/[handle]` or `/founders/[handle]`), chosen public data, never private identity |
| Portfolio | Separate personal-site wizard/leaderboard | Incorrectly modelled as maker collection | Exclude; owner chose deferred Marketplace instead |
| Compare | Product-pair comparison routes | Wide all-fixture table | Pair selection and evidence-backed pair view, later expansion |
| Tags | Attributes distinct from categories | Duplicate category surface | Distinct taxonomy over published records |
| Directory orders | Separate manual order/tracking | Public directory catalogue and local packet/MCP prototype | Authenticated, product-specific campaigns through one shared remote MCP service |

## One founder journey

1. **Website:** enter URL from home or URL-only initial entry on `/submit` (*"Paste your website. We'll prepare your product page."*), triggering a preparation screen with real import stages and a 20-second browser limit. The importer reads the supplied website and up to four linked, same-origin pages with distinct purposes. It prioritizes product metadata for categories, looks for one usable cover, and requests pricing confirmation when evidence is missing. The maker can edit the recovered details or enter them manually. Logo upload and up to four manually added screenshots are available on Step 1 once an account draft exists.
2. **Product & Details (`Website -> Product -> Details -> Launch`):** desktop shows a centered two-column wizard (~2/3 form, ~1/3 sticky live preview) plus a persistent bottom action bar (`Back`, `Preview`, contextual primary action) and wizard-only footer suppression; mobile shows a full-width form, compact stepper, persistent bottom action bar, and accessible preview bottom sheet. Step 2 edits `Tagline` (120-character limit on existing `tagline` column), `About your product` (20–2,000 characters), optional manual `Built with` technologies (up to 12), and optional validated public social links (`GitHub`, `X`, `Threads`, `Instagram`, `Facebook`, `Reddit`). Step 3 edits 1–3 categories (preserving backward compatibility with primary `category`), segmented product pricing (`Free`, `Freemium`, `Paid`, `Open source`), optional platforms (`Web`, `iOS`, `Android`, `Mac`, `Windows`, `Linux`, `Chrome extension`, `API`, `CLI`), optional target audience (500 chars), optional alternatives note (500 chars, no synthetic competitor pages), and an editable `/products/[slug]` address with reserved-slug blocking, privacy-safe advisory `/api/products/slug-check`, and server uniqueness enforcement. Step 4 previews Free and Premium and shows genuine UTC availability when configured. Free displays the earliest eligible week, while Premium can choose an available week for preview. Free can copy and verify an optional badge embed before signing in. Verification on a saved account draft records the result for that revision. The Step 4 embed shows the original Featured artwork immediately. The product link becomes available after publication, and award badges retain their separate eligibility checks. Plan and week choices are session previews without reservations. It edits an optional private `Launch comment` (up to 1,500 chars; public posting deferred) and handles save, review and sign-in through the available wizard actions. Label inferred content, recover unsaved browser preparation automatically across refresh/auth redirects, and explicitly offer existing account-draft continuation on `/submit` without auto-opening an account's latest draft.
3. **Account:** signed-out visitors see `Sign in` next to `Launch` (plus mobile nav action) and can sign in before or at Step 4. Sign-in from the wizard returns to the same step, draft and plan preview in the same tab. Signed-in browser drafts are scoped to that account. Saving to the account remains an explicit action. Sign-out prompts before discarding unsaved edits to an account draft. Saved means private, not submitted or published.
4. **Product workspace:** show saved product immediately in Your products. Overview, Details, Preview, Review, Launch and Results are logical sections/tabs, not duplicate independent systems.
5. **Founding Free launch:** Step 4 shows the earliest available week. One **Launch for free** action saves and submits the current draft. The server checks the listing, approves a clean submission and assigns the earliest eligible Free seat transactionally. Flagged submissions go to admin with a private reason. If a moderator later approves one, it gets the earliest eligible Free seat at that time. Publishing remains a separate scheduled operation. Founding Free launches require zero feedback credits.
6. **Review:** owner confirms submission; status becomes In review with submitted revision. Staff approve, request changes or reject with reasons; owner edits/resubmits. Approval is not publication. Material changes may require re-review.
7. **Feedback:** the signed feedback exchange (`B07` challenge start preserved; `B08` completion/credits planned) remains part of SubmitFarm's product direction. When active/enabled, choose an eligible other-maker product, start signed session, visit website, return after server minimum, provide verdict/tag and optional comment. Server accepts once and issues credit atomically. Negative feedback counts; no required vote or positive comment. Mandatory credit gating activates only after explicit owner approval following `B07`–`B08` verification and an adequate pool of real published products.
8. **Launch setup:** once eligible, server determines tier. First product Free or $15 once Premium; later products Premium. Free presents earliest eligible Free week for explicit confirmation; Premium selects available Premium week.
9. **Booking:** during the founding phase, eligible Free launches book automatically with approval and reserve zero credits. After feedback activation, reserve the seat, first-publication position and three distinct-product credits atomically. Premium holds at most 15 minutes/before cutoff; a signed payment event confirms product entitlement and booking.
10. **Scheduled:** show confirmed UTC/local interval, tier, reserved credits (0 during founding phase), preview, permitted edits and cancellation/reschedule controls. Optional limited Upcoming announcement; full listing stays private until activation.
11. **Activation:** Monday 00:00 UTC recheck eligibility and activate idempotently; consume any reserved credits once (none for founding-phase bookings), record first publication, publish shared record and weekly entry. Explicit recovery/refund if the window cannot be honoured; no silent partial-week launch or date change.
12. **Live/results:** shared public listing appears across weekly board, All products/card/table, applicable filters and maker collection. Voting closes next Monday; freeze weekly archive, retain permanent product page and lifetime tier. No automatic relaunch.

## Page contract

| Destination | Records / purpose | Main next action |
| --- | --- | --- |
| Home | Current-week published cohort, dates/countdown and valid weekly votes | Open product or enter launch URL |
| All products | Shared published catalogue with search/filter/pagination/cards/table | Open product |
| Recent / Top | Same records ordered by publication / eligible all-time votes | Open product |
| Upcoming | Confirmed, approved, opted-in limited announcements only | View teaser/week; no early voting |
| Weeks/archive | Closed results plus current-week links | Open week/product |
| `/products/[slug]` | Permanent authorized public product, maker, media, website, feedback/votes | Visit, vote where eligible, discuss |
| `/u/[handle]` | Chosen public identity and published products; valid empty state | Open maker's product |
| Founders | Public discoverable makers; visibility policy explicit | Open maker profile |
| Categories/tags/stacks | Distinct filters over same published products | Open product |
| Dashboard / Your products | All owned drafts, submissions, bookings and live products | Highest-priority product action |
| Product workspace | Editor/preview/review/checklist/booking/results | Derived next action |
| Feedback | Targets, session and available/reserved/consumed credits | Start/complete eligible feedback |
| Profile/account | Separate chosen public facts and private account settings | Save settings/sign out |
| Directory catalog/guides | Relevant destinations, observed requirements and freshness | Read guide/start separate campaign |
| Campaigns/orders | Purchased product-bound tasks, owner actions, outcomes, receipts | Resolve next action |
| Tools/editorial/compare | Only supported functionality and factual sourced content | Complete task/open relevant record |
| Rules/pricing/legal/support | Consistent actual scope and actionable support | Resolve question/return to workspace |
| Marketplace | Future sell/buy listings and inquiries | Omitted initially; plan separately |

Every public route ships with a concise Markdown twin from the same public data. No private drafts, review notes, emails, orders or campaign evidence in public metadata/HTML/Markdown/cache. Main release discovery uses real records or honest empty states, never fictional popularity. Retain existing route contracts/aliases deliberately; competitor path names do not require renaming ours.

## State and recovery contract

Displayed state derives from separate preparation, moderation, credit, entitlement/payment, booking and publication facts.

| Display | Primary action |
| --- | --- |
| Draft | Continue details |
| In review | View submission |
| Changes requested / Rejected | Edit/resubmit where allowed / view reason |
| Approved, credits missing | Earn feedback credits (post-activation only; founding-phase approved products proceed to Ready to book) |
| Ready to book | Choose tier/week |
| Payment pending | View/reconcile payment |
| Scheduled | View confirmed details |
| Activation blocked | View recovery; no fake Live label |
| Live / launch week completed | Public listing/results; permanent listing remains |

Bound loading; preserve inputs on error; provide retry, true empty states and clear outcomes for stale edits, expired sessions, uploads, no targets, no seats, checkout expiry, delayed payments and failed activation. Do not make founders use SQL or know B-unit numbers for normal product tasks.

## Rules we retain instead of copying blindly

- Server-accepted feedback tests (not competitor visited-product upvotes) remain SubmitFarm's feedback model: at least 15 seconds; written comment optional; elapsed time is not attention proof. The mandatory three-credit launch requirement is deferred during the founding launch phase (at least the first launch week) and activates later only on explicit owner approval. Votes/tests/credits/clicks/growth remain distinct; growth uses accepted completed-test counts.
- First successful publication consumes first-product eligibility; drafts/rejection/pre-publication cancellation do not; deleting a publication does not restore it. One pending first-product booking initially.
- 35 Free/10 Premium planning pools, 21 future full UTC weeks, 24-hour cutoff, bounded holds. Free assigned / Premium selectable; no current-week entry in initial scope.
- $15 lifetime per product; no paid organic advantage. Labelled launch-week Sponsored presentation separate from ranking; no perpetual homepage placement, required badge or paid dofollow promise.
- Existing weekly/all-time vote and tie contracts remain in WEEKLY_LAUNCHES.md. Do not reopen them merely because the external chatbot marked them unresolved. Explicit policy changes need owner approval.
- Directory packages at $29/30, $49/60 and $79/100 are approved for the coming-soon landing page. Campaigns use assistant execution with included MCP access, not manual offers. Validate inventory before purchase; acknowledged evidence-backed unique submissions fulfil quota; live verification never double-counts. Owner decides login/verification/fees/badges; no blind unknown retries or credential collection.
- Marketplace buy/sell is separate later scope. No chosen fee, escrow or acquisition checkout.

## Approved directory campaign workflow

1. The customer signs in, then selects an existing product they own or enters a new website URL and privately reviews the recovered product information. Allow correction and manual fallback. A guest can browse the catalogue and offers. Saving a campaign product or purchasing a package requires an authenticated account.
2. SubmitFarm checks relevant supported destination availability and presents a one-time package for that product. A provider-verified payment grants the purchaser access to that product's campaign. An on-site launch, published listing, launch booking, Premium entitlement or feedback credit is never a prerequisite. A private campaign product appears only in its authorized workspace. Public launch requires a separate, explicit submission through the existing launch workflow.
3. The customer connects their AI assistant to one shared remote MCP server. Access is secure, revocable and bound to the account, product and campaign. The server enforces entitlements and campaign limits and checks scope on protected reads and writes. A copied setup URL or campaign ID does not grant access.
4. SubmitFarm supplies the approved product profile, destination matching, versioned guides and campaign instructions. The owner approves the named batch and action scope. The customer's assistant performs permitted submissions using its own browser or a destination's authorized API. Hand off owner-only or unconfirmed automation routes. SubmitFarm manages owner requests, evidence and progress. A documented API or guide does not establish permission for other execution methods.
5. Record acknowledged unique submissions, follow-up status and public listing evidence separately. Pending owner action, a prepared packet and an ambiguous request do not count as delivery. Enforce quota and duplicate protection at the server, including on resumed and concurrent sessions.

Preserve the public catalogue and the existing local stdio prototype, including its CurlShip adapter. The commercial service does not require a separate browser automation engine, a private MCP server per customer, or a connector adapter for every directory. Pricing, term length and partial-delivery remedies still require commercial validation. See [the purchase and execution journeys](END_TO_END_PLAN.md#8-directory-campaign-purchase-workflow) and [the campaign build order](BUILD_PLAN.md#directory-campaign-implementation-order).

## Founding launch phase and credit-activation policy (7 December 2026)

SubmitFarm resolves the cold-start problem with an initial **founding launch phase** rather than admin bootstrap listings, fictional products, artificial credits, fake votes or automatic publication on moderation approval.

During the founding phase (covering at least the first launch week):
- The mandatory three-credit launch requirement is disabled.
- Completeness requirements, admin moderation/approval, account ownership, security checks, first-product Free/Premium accounting and the full weekly booking, scheduling and Monday 00:00 UTC activation workflow remain mandatory.
- Moderation approval never automatically publishes a product.
- Existing `B07` signed test-drive challenge code is preserved, and `B08` feedback completion/credit functionality remains in the roadmap.

Mandatory feedback credits activate only after SubmitFarm has an adequate pool of real eligible published products and verified `B07`–`B08` functionality, with **explicit owner approval**. Activation must never trigger automatically from completion of the first launch week, receipt of the first Premium payment, an arbitrary registered-user count, or an unapproved product-count threshold.

Policy decisions still requiring explicit owner confirmation before implementation/activation:
- **Tier scope (proposed):** exempt both Free and Premium launches during the founding phase and require three credits from both after activation.
- **Activation criteria:** exact owner-approved readiness threshold to turn on mandatory credits.
- **Transition behavior:** precise handling so existing confirmed founding-phase bookings do not unexpectedly become invalid when mandatory credits are activated (e.g., grandfathering confirmed pre-activation bookings).

## Verified foundations versus missing journey

Owner-reported live: Google sign-in/session/sign-out; private draft create/list/refresh/edit/delete. Owner screenshots: hosted challenge table/RPC exist, corrective 008 succeeded, subsequent B07 rollback permission test completed without error. Owner reports signing secret added to Vercel and redeployed; actual secret not inspected. Live test-drive page settles to valid zero-target empty state. A successful signed live start remains unverified.

Code/local & live-parity verification: repository hygiene (`b9fefc0`), Phase 1 URL-first 4-step `/submit` wizard (`604a4f7`), and Phase A UI/CSS consolidation, responsive navigation, `320px` wizard/directory fixes, and founding-phase copy alignment (`b9777fe`) passed full local regression (`13` Vitest files / `79` tests, `10` Chromium Playwright tests) and live runtime parity checks on `https://submit-farm.vercel.app/` (`1440×900`, `390×844`, `320×568`; exact deployed Vercel SHA remains unverified via API; no physical mobile device testing performed). No backend, schema, or hosted configuration changes occurred in Phase A.

Still pending: hosted `B03`–`B06` multi-account/email-code/storage/moderation acceptance on `SubmitFarm-dev` (`B03` deletion-webhook delivery deferred), canonical maker route selection (`/u/[handle]` vs `/founders/[handle]`), founding-phase eligibility/scheduling/booking/activation (`B09`–`B10`), real public discovery & deferred `B12` (`BUG-7` distinct `/tags`, `BUG-8` `/compare` picker) / `B12+` (`/tools` availability labels), voting/archive (`B11`), maker/admin launch dashboards (`B13`), Dodo payments (`B14`–`B16`), `B07`–`B08` test-drive completion/credits, and hosted directory campaign implementation (`B18`–`B25`).

## Complete-journey implementation order (not authorization to code)

1. **Repository hygiene, Phase 1 submission foundation & Phase A design/navigation closure:** completed and pushed (`b9fefc0`, `604a4f7`, `b9777fe` — local/live UI parity observed; `BUG-1`–`BUG-6` & `BUG-9` resolved; `BUG-7` & `BUG-8` deferred to `B12`; `/tools` availability labels deferred to `B12+`).
2. **Complete `B03`–`B06` hosted acceptance:** finish live Google/email-code OTP, cross-account/concurrent/import draft persistence, storage asset upload/delete and `/admin` moderation acceptance against `SubmitFarm-dev` after explicit owner approval of test records/accounts/cleanup (`B03` deletion webhook deferred).
3. **Founding-phase launch eligibility (`B09` prerequisite):** server-controlled credit exemption while enforcing completeness, moderation approval, ownership and first-product rules.
4. **Weekly scheduling, booking and activation (`B09`–`B10`):** UTC launch weeks, Free assignment, first-product position reservation, Monday 00:00 UTC idempotent activation and recovery without blocking on `B08` credits.
5. **Real public discovery, canonical maker route & Markdown parity (`B12`):** replace fictional fixtures on main discovery with real published records across homepage, All products/cards/table, `/products/[slug]`, `/upcoming`, `/weeks`, `/founders` / canonical `/u/[handle]`, categories/distinct attribute `/tags` (`BUG-7`), `/compare` pair picker (`BUG-8`), tech-stack and `.md` twins; (`B12+`) add `/tools` browser vs. provider availability labels.
6. **Weekly voting, rankings, results & workspace (`B11`, `B13`):** authenticated weekly/all-time voting, week close/immutable archive, maker dashboard and moderation/week/vote admin.
7. **Premium launches & Dodo payments (`B14`–`B16`):** one-time `$15` Premium checkout, verified webhooks, selectable Premium weeks, atomic upgrades/reschedules, refunds and launch pilot hardening.
8. **Feedback completion & credit system (`B07`–`B08`):** verify live `B07` against real published products and implement/verify `B08` completion, atomic launch credits and abuse handling.
9. **Activate mandatory credits (post-`B08`, explicit owner approval):** enforce the three-credit requirement for new bookings per owner-approved tier scope and transition/grandfathering rules.
10. **Parallel directory track (`B17`–`B24`, `B25` deferred):** reuse the researched catalogue, then build the authenticated private product and shared remote MCP foundation, planning and claims, owner actions and evidence, authorized live assistant pilot, and independent campaign checkout and release. This track can start as its own dependencies are ready. It does not wait for Steps 4–9 or purchase through Premium checkout. [Campaign build order](BUILD_PLAN.md#directory-campaign-implementation-order)
11. **Expansion & deferred Marketplace (`B26`–`B27`):** comparison/tag/stack/editorial depth as real data supports it; buy/sell Marketplace remains deferred with no portfolio milestone.

Reuse working foundations. Mark a milestone complete only after its entire browser journey and relevant failure/recovery/permissions checks pass. Do not reset reported verified work to unbuilt or call mocks/SQL tests a live launch. Preserve historical BUILD_LOG entries as dated evidence, not current instructions.
