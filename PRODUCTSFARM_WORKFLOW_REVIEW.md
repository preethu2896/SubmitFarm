> Current workflow authority (updated 8 December 2026): **[WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) is the latest authoritative workflow document** and [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) governs visual tokens. The 6 December snapshot below is preserved as historical review evidence only and is superseded in four respects:
> 1. **Founding-phase credit exemption (7 Dec):** The mandatory three-credit feedback gate is disabled during the initial founding launch phase (and deferred until post-`B08` explicit owner approval); Section "Deliberate differences" & Step 3 below reflect pre-exemption 6 Dec wording.
> 2. **Implemented Phase 1 submission wizard (`604a4f7`):** `/submit` is now a URL-only initial entry + four-step guided wizard (`Website -> Product -> Details -> Launch`, renamed `Tagline` 120 chars, browser recovery & explicit draft continuation), superseding the 6 Dec snapshot description calling `/submit` a single manual editor (`B04`–`B06` hosted acceptance still pending).
> 3. **Implemented Phase A responsive navigation & CSS consolidation (`b9777fe`):** Header height is tightened (`60px`/`58px`), `Sign in` and `Launch` remain visible on mobile down to `320px`, active highlighting uses `usePathname()` (`More` popover + accessible grouped mobile drawer), green selection/dead CSS files are removed, and **Portfolios is permanently excluded** (replaced by deferred Marketplace, omitted from navigation).
> 4. **Public preview truth:** Main discovery/metrics remain fictional fixtures until `B09`–`B12` ship, and weekly booking/voting/checkout remain unimplemented.

# ProductsFarm workflow review and SubmitFarm implementation alignment

Reviewed 6 December 2026. This document separates public evidence, our requirements, and unverified private behavior. It updates workflow interpretation, not runtime functionality. Owner clarification: ProductsFarm is the WORKFLOW reference; Unfair.so remains the DESIGN reference. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Blue branding remains and pixel work is deferred.

## What was actually reviewed

Public homepage, submit entry, rules, FAQ, products, upcoming, weeks, top, categories, founders, directories, directory offer, tools index, SERP preview, comparison entry, representative product detail and terms. Sources were web-rendered text; some are cached with different crawl dates. This was not a complete desktop/mobile visual audit or a traversal of every product/tool record. Agent Reach Jina reader returned no usable body; public web-reader results supplied evidence.

Historical 6 December review: login, dashboard and portfolios could not be retrieved with the web reader. The supplied 7 December report now adds reported signed-in account observations; see WORKFLOW_ALIGNMENT.md for limits and revised conclusions. No competitor account was created, product submitted, vote cast or checkout purchased. Private editor fields, dashboard actions and checkout internals are NOT independently verified. Never describe the review as a completed end-to-end transaction.

## Public evidence

| Surface | Observation | Source |
| --- | --- | --- |
| Home | URL-led entry, current-week board, weekly/all-time switching and a route into preparation. | [Home](https://productsfarm.com/) |
| Preparation | Starts with website URL; promises an editable generated listing rather than a long initial form. | [Submit](https://productsfarm.com/submit) |
| Rules | Describes UTC weekly boards, 35 Free/10 Premium seats, three visited-product upvotes before listing, no self-votes, withdrawal during the live week, and one Free product then $15 Premium. Also describes current-week entry, four-week relaunch eligibility and a Free badge requirement. These are the site's stated rules, not independently exercised backend behavior. | [Rules](https://productsfarm.com/rules) |
| Products | Catalog offers category/pricing/platform narrowing, Top/New order and pagination; entries carry product identity and votes. | [Products](https://productsfarm.com/products) |
| Upcoming | Groups products under future weeks; indicates when voting starts. | [Upcoming](https://productsfarm.com/upcoming) |
| Archives | Lists weeks with launch totals and links to completed rankings. | [Weeks](https://productsfarm.com/weeks) |
| Detail | Representative page contains website action, vote action, tier, launch context, maker, screenshot, description, discussion and related/comparison navigation. | [Product example](https://productsfarm.com/product/posthell) |
| Comparisons | Select two products for a structured comparison; not necessarily an AI-generated verdict. | [Compare](https://productsfarm.com/compare) |
| Directories | Separate browsing catalog, outbound-listing choices and paid-service conversion. Catalog data/metrics are its claims, not ours to reproduce. | [Directories](https://productsfarm.com/directories) |
| Service | Public offer displayed manual 30/60/100 packages at $99/$149/$249, independent of launching, with progress tracking. FAQ instead displayed $59/$99/$199. Treat this as conflicting public evidence; do not assert a confirmed transaction price. | [Offer](https://productsfarm.com/submit-to-directories), [FAQ](https://productsfarm.com/faq) |
| Tools | Tools are a separate acquisition surface. Representative SERP tool accepts manual input or page loading, has desktop/mobile previews, checks and exportable tags. | [Tools](https://productsfarm.com/tools), [SERP preview](https://productsfarm.com/tools/serp-preview) |
| Content lifecycle | Terms describe ownership responsibility, reviewed edits and continued permanent pages; not proof of its implementation. Do not copy its operator identity or legal text. | [Terms](https://productsfarm.com/terms) |

Historical November research in `productsfarm/` has superseded prices and behavior. This dated review takes precedence for current observations only. Our product rules still take precedence over all competitor research.

## What SubmitFarm should feel like

A weekly product-launch service with a short, guided preparation flow. The default public journey is browse launches or enter a URL, review the product, complete eligibility, choose an eligible offer/week, then manage a real launch. The dashboard must lead to the next missing action. A collection of disconnected placeholder routes, a permanent manual entry wall and a browser-draft demo do not fulfill this experience.

### Required page and interaction contracts

| Our route/family | Required journey and state | Current implementation gap / build unit |
| --- | --- | --- |
| `/` | Launch URL entry and current UTC weekly board; explicit weekly/all-time views; separate feedback-discovery links. Show real launch identity, tier, comments and appropriately labelled votes. | Current sample feed/test counts are not a weekly board. B09–B13; keep fixture notices until real data. |
| `/submit` | Start with URL. B05 metadata progress, editable results and manual fallback. Preserve URL through sign-in. Later reveal review, eligibility, tier/week and final confirmation as successive steps. | B04 draft form is an interim editor, not the final launch flow. B05/B06/B09/B14. |
| `/signin`, `/signup` | Our single-card Google/email-code UI; restore safe destination; explicit profile setup only when needed. | Real sign-in exists; no return to broken magic links as primary flow. |
| `/dashboard` | Private product list with draft, needs-review, rejected, approved, scheduled and live states; one clear next action per product. Separate feedback, directory campaigns and orders. | Account draft list exists; later states/providers are unimplemented. Finish B04 acceptance first. |
| `/products` | Search and category/pricing/platform filters; URL-persisted sort/pagination; Cards and Directory table contain the same records and attributes. Vote counts must not be called tests. | Fixtures now; B13 live integration. |
| `/products/[slug]` | Identity, media, maker, factual description, visit action, weekly/all-time votes, discussion, related products and read-as-Markdown. Feedback testing is its own explicit action. | Public sample detail exists; live moderation/metrics/discussion pending. Preserve our plural route. |
| `/upcoming` | Approved confirmed bookings grouped by week, with dates; no voting before activation. No private pending drafts. | Current shell does not constitute bookings. B09/B10/B13. |
| `/weeks`, week detail | UTC date ranges, participation, live/closed state, immutable closed ranking with audited correction policy. | B10/B11/B13; awards remain deferred. |
| `/top`, `/recent` | Explicit all-time vote ranking versus approval/publication recency. Most tested is separate and labelled. | Do not relabel existing completed-test ordering as vote ranking. |
| Category/tag/stack/country/maker pages | Filtered views of the same approved public records with valid counts and empty states; no fabricated taxonomy metrics. | Wire as part of B13; only public opted-in profile fields. |
| `/compare` | If released, compare factual shared attributes with source links. | Static factual comparison can be planned; live AI comparison remains deferred. |
| Portfolios (competitor only) | Report describes a separate five-step personal-site wizard and leaderboard, not maker profiles. | Owner excludes portfolios from SubmitFarm; future buy/sell Marketplace instead. |
| `/directories` | Useful search/filter catalog, reviewed eligibility, last-checked date and clear free/paid/unknown fields. | Maintained catalog and provider evidence needed; never fake DR. |
| `/submit-to-directories`, campaign dashboard | One-product URL intake, facts approval, scoped assistant execution, owner decision queue, statuses/evidence/export. Must work without buying a SubmitFarm launch. | Automated campaign product, not competitor's manual agency; B17 onward. |
| Tools | Input → actionable result → limits/data source → copy/export where meaningful. No placeholder provider numbers. | Keep local calculators distinct from disconnected external lookups. |
| Rules/FAQ/pricing/legal | Consistent configuration-driven offers, eligibility, dates and refunds. Distinguish plans from released services. | Remove stale copy when corresponding units ship; docs alone do not release offers. |
| Public machine routes | Safe Markdown twin, metadata, canonical URLs, sitemap and crawlable public links. | Maintain parity; private drafts/account data never enter these routes. |

These are SubmitFarm requirements, not claims that all competitor interactions were exercised.

## Deliberate differences that remain

- Keep the server-enforced three distinct eligible feedback tests, 15-second minimum and signed single-use challenges. Competitor upvotes do not replace this gate. Weekly votes never generate feedback credits.
- Keep first-product Free or optional $15 once; subsequent products require their own lifetime Premium. Free receives its assigned earliest eligible week; Premium chooses available Premium inventory. Preserve our future-week cutoff/hold policy, not competitor current-week/early-open behavior.
- Do not add a mandatory Free badge, sell dofollow links, promise SEO/AI results, or silently install a badge. Existing owner-approval rules apply to external directories.
- Keep automated directory campaigns at approved prices of $29/30, $49/60 and $79/100. No manual service, included paid-directory fees, Reddit posting or copied competitor perks.
- Relaunches, weekly/monthly awards, newsletter and marketplace remain deferred. Do not add them as dependencies of B04/B05.
- Keep organic ranking independent of payments and Sponsored presentation separately labelled. Weekly votes, all-time votes, accepted tests and recorded clicks are separate data.
- Keep the blue Farm wordmark and blue actions. Use Unfair-inspired appearance to implement ProductsFarm-inspired journeys; do not substitute ProductsFarm styling. Pixel work remains deferred.

## Implementation sequence and acceptance

1. Finish B04 live edit/delete/import retry, cross-owner draft denial and restoration acceptance. The successful save/reload and migration 004 must not be rebuilt or replayed.
2. B05 delivers URL-first preparation with safe extraction/manual fallback and approved image handling. Until then, honest manual draft entry stays available.
3. B06 supplies product identity, deduplication and moderation. B07/B08 add trusted feedback eligibility.
4. B09–B13 connect booking, UTC activation, votes, live catalog and public detail/Markdown pages into one usable journey.
5. B14–B16 add released one-time offers and checkout; no dead purchase CTAs before fulfillment works. Campaign execution follows its existing queue.
6. Acceptance must exercise a new founder from URL to dashboard, draft recovery, eligibility, scheduling, live product and after-week archive, including failures. Do not call this workflow complete because the page shells resemble a competitor.

B03 signed deletion-webhook delivery remains explicitly deferred pending a reachable development endpoint. No new runtime work, payment, directory execution or competitor account activity was performed for this documentation review.

## SubmitFarm runtime comparison — 6 December
Read current route/component/API sources and checked local public responses. Rendered home and URL-prefilled submit both returned 200; browser confirmed URL carried into website field. Home still exposes Needs feedback/Most tested and fictional catalog; submit is a manual draft editor, not generated preview or guided launch. HTTP upcoming and pricing returned 200; upcoming source is an empty placeholder, pricing explicitly disables purchases. API inventory contains account/bootstrap/drafts, Clerk webhook and Markdown only: no scrape, moderation, trusted-test, booking, vote, checkout or publication endpoints. Existing private draft save/list/reload evidence remains valid; no new private-session test in this audit. Therefore current workflow is NOT equivalent to the target competitor-inspired launch journey. No runtime changes made in this comparison.

