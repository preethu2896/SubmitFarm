# SubmitFarm — Canonical connected workflow

Updated 7 December 2026. Owner authorized documentation alignment to the supplied ProductsFarm PDF and URL inventory. This is the target workflow, not a claim of completed implementation. No application changes are authorized by this update.

## Authority and latest scope

Unfair.so remains the design reference. ProductsFarm supplies workflow inspiration. Retain blue Farm branding and existing design; pixel work remains deferred. Preserve PRD.md commercial rules and WEEKLY_LAUNCHES.md transactional contracts unless explicitly changed here.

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
| Maker | Real handle profile, including empty profiles | No real public profile journey | `/u/[handle]`, chosen public data, never private identity |
| Portfolio | Separate personal-site wizard/leaderboard | Incorrectly modelled as maker collection | Exclude; owner chose deferred Marketplace instead |
| Compare | Product-pair comparison routes | Wide all-fixture table | Pair selection and evidence-backed pair view, later expansion |
| Tags | Attributes distinct from categories | Duplicate category surface | Distinct taxonomy over published records |
| Directory orders | Separate manual order/tracking | Local packet/MCP prototype | Separate automated product-bound campaigns |

## One founder journey

1. **Website:** enter URL from home or `/submit`; validate and fetch public metadata within the five-second safe budget. Explain progress. Manual fallback and retry preserve the URL.
2. **Details:** edit title/name, tagline, description, category, pricing/access, logo/media and website. Label inferred content and preview the eventual listing. Required media/field policy must be explicit, not invented from a competitor summary.
3. **Account:** sign in only when account persistence/continuation needs it. Return to the same draft; explicit local-draft import, no silent overwrite. Saved means private, not submitted or published.
4. **Product workspace:** show saved product immediately in Your products. Overview, Details, Preview, Review, Launch and Results are logical sections/tabs, not duplicate independent systems.
5. **Requirements:** completeness, moderation approval and three available eligible feedback credits are visible together. Review and feedback progress independently. Show plan/week availability early if helpful, but do not charge/reserve before eligibility.
6. **Review:** owner confirms submission; status becomes In review with submitted revision. Staff approve, request changes or reject with reasons; owner edits/resubmits. Approval is not publication. Material changes may require re-review.
7. **Feedback:** choose eligible other-maker product, start signed session, visit website, return after server minimum, provide verdict/tag and optional comment. Server accepts once and issues credit atomically. Negative feedback counts; no required vote or positive comment.
8. **Launch setup:** once eligible, server determines tier. First product Free or $15 once Premium; later products Premium. Free presents earliest eligible Free week for explicit confirmation; Premium selects available Premium week.
9. **Booking:** reserve seat, three distinct-product credits and first-publication position atomically. Free confirms without payment. Premium holds at most 15 minutes/before cutoff; signed payment event confirms product entitlement and booking, never browser redirect alone.
10. **Scheduled:** show confirmed UTC/local interval, tier, reserved credits, preview, permitted edits and cancellation/reschedule controls. Optional limited Upcoming announcement; full listing stays private until activation.
11. **Activation:** Monday 00:00 UTC recheck eligibility and activate idempotently; consume reserved credits once, record first publication, publish shared record and weekly entry. Explicit recovery/refund if the window cannot be honoured; no silent partial-week launch or date change.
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
| Approved, credits missing | Earn feedback credits |
| Ready to book | Choose tier/week |
| Payment pending | View/reconcile payment |
| Scheduled | View confirmed details |
| Activation blocked | View recovery; no fake Live label |
| Live / launch week completed | Public listing/results; permanent listing remains |

Bound loading; preserve inputs on error; provide retry, true empty states and clear outcomes for stale edits, expired sessions, uploads, no targets, no seats, checkout expiry, delayed payments and failed activation. Do not make founders use SQL or know B-unit numbers for normal product tasks.

## Rules we retain instead of copying blindly

- Three server-accepted feedback tests, not the competitor's three visited-product upvotes. At least 15 seconds; written comment optional; elapsed time is not attention proof. Votes/tests/credits/clicks/growth are distinct. Growth uses accepted completed-test counts.
- First successful publication consumes first-product eligibility; drafts/rejection/pre-publication cancellation do not; deleting a publication does not restore it. One pending first-product booking initially.
- 35 Free/10 Premium planning pools, 21 future full UTC weeks, 24-hour cutoff, bounded holds. Free assigned / Premium selectable; no current-week entry in initial scope.
- $15 lifetime per product; no paid organic advantage. Labelled launch-week Sponsored presentation separate from ranking; no perpetual homepage placement, required badge or paid dofollow promise.
- Existing weekly/all-time vote and tie contracts remain in WEEKLY_LAUNCHES.md. Do not reopen them merely because the external chatbot marked them unresolved. Explicit policy changes need owner approval.
- Directory $39/30, $69/60, $99/100 are proposed automated campaigns with included MCP access, not manual offers. Validate inventory before purchase; acknowledged evidence-backed unique submissions fulfil quota; live verification never double-counts. Owner decides login/verification/fees/badges; no blind unknown retries or credential collection.
- Directory purchases do not require a SubmitFarm launch or feedback credits. Marketplace buy/sell is separate later scope; no chosen fee, escrow or acquisition checkout.

## Cold start — decision still open

Current trusted eligibility requires published non-sample products from other makers. The PDF does not resolve our stricter gate. Existing PRD mentioned explicit admin bootstrap listings; this is not permission to publish customer products or waive gates silently. Approved opted-in pre-launch feedback previews are an alternative PROPOSAL, not implemented/approved. Agree on a real consenting initial target pool before promising the first end-to-end launch. Never use fictional fixtures to earn credits or silently bypass tests for first founders.

## Verified foundations versus missing journey

Owner-reported live: Google sign-in/session/sign-out; private draft create/list/refresh/edit/delete. Owner screenshots: hosted challenge table/RPC exist, corrective 008 succeeded, subsequent B07 rollback permission test completed without error. Owner reports signing secret added to Vercel and redeployed; actual secret not inspected. Live test-drive page settles to valid zero-target empty state. A successful signed live start remains unverified.

Code/local verification: scrape/assets/moderation APIs and local MCP prototype exist; last full suite 70 passed before migration-008 changes; targeted embedded migration regression passed after CRLF repair. These do not prove every hosted journey.

Still pending: cross-account/import acceptance, full scrape/media/review journey, real test-drive start, B08 completion/credits, booking/activation, live public records, voting/archive, payments, real maker journey and commercial campaign execution. Existing public portfolio/compare/fixture shells are not completed target workflows. Email-code acceptance and deletion-webhook delivery remain unverified/deferred respectively.

## Complete-journey implementation order (not authorization to code)

1. **Preparation/workspace/review:** URL extraction/manual fallback, draft preservation/account save, editor/media/preview, owner submission, staff decision and resubmission. Product visible with accurate status and next action; ownership boundaries pass.
2. **Feedback:** settle initial targets; real eligible signed start, accepted feedback, atomic credits, replay/concurrency/expiry/self/disabled protection and no-target recovery. Existing B07 verification remains explicit; implement B08 only when authorized.
3. **First Free launch plus public discovery:** eligibility, week confirmation, reservations, activation and immediate real homepage/catalog/product/maker visibility with Markdown. Publication is not accepted without public discovery working in the same milestone.
4. **Weekly voting/results:** valid authenticated voting, independent test/credit metrics, week close and immutable archive with audit corrections.
5. **Premium commerce:** first/later product rules, holds, signed payment, receipts, upgrades/reschedules/cancellation/late payment/refund recovery; never bypass review/credits.
6. **Directory pilot then commerce:** one product-bound approved assistant campaign, owner-action/resume, acknowledgement/evidence, quotas/revocation and validated coverage before selling.
7. **Expansion:** useful comparison/tag/stack/editorial depth as real data supports it. Marketplace remains deferred; no portfolio milestone.

Reuse working foundations. Mark a milestone complete only after its entire browser journey and relevant failure/recovery/permissions checks pass. Do not reset reported verified work to unbuilt or call mocks/SQL tests a live launch. Preserve historical BUILD_LOG entries as dated evidence, not current instructions.
