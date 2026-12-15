> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

> Workflow review (6 December 2026): [PRODUCTSFARM_WORKFLOW_REVIEW.md](PRODUCTSFARM_WORKFLOW_REVIEW.md) defines the latest page-interaction gap analysis and explicit differences. Follow the URL-first guided launch journey; retain the existing feedback gate, scheduling, one-time offers and blue design system. This is requirements alignment, not implemented functionality.

# SubmitFarm - End-to-End Product and Workflow Plan

> Workflow alignment: 5 December 2026. This is the complete target workflow plan; [PRD](PRD.md) defines scope and proposed offers. Existing previews and unimplemented commercial features are explicitly distinguished.

Updated: 8 December 2026 (Phase A closure `b9777fe21048a5da46f0b2657a12cb777d5bdb22`). Status: reviewable implementation plan, not a claim that `B09`–`B27` or hosted `B03`–`B06` acceptance are complete. Weekly booking/voting/lifetime Premium and founding-phase credit-exemption details: [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) and [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md).

The owner approved the [independent directory campaign journey](#8-directory-campaign-purchase-workflow) on 13 December 2026. This approval finalizes the workflow and implementation order. It does not authorize building or releasing it.

## 1. What we are building

SubmitFarm helps founders launch products, exchange feedback, distribute their products to relevant directories, and eventually offer products for sale. The public interface takes structural inspiration from ProductsFarm, with original SubmitFarm content, records and business rules. The farm scene, plant interactions and Scout game experiments are no longer the main visual direction. Keep product cards and the searchable product table, backed by the same records.

Directory distribution is a separate, authenticated journey. The customer chooses an owned product or prepares a private product from a website URL, buys a product-specific package and connects their assistant to the shared remote SubmitFarm MCP server. The assistant executes permitted submissions. SubmitFarm supplies matching, product facts, guides, instructions, owner-action management, evidence collection and tracking.

### Current implementation versus target

| Area | Exists now | Work still required |
| --- | --- | --- |
| Public website | Next.js pages, filters, fictional catalog, consolidated `app/theme.css` & responsive desktop/mobile navigation (`b9777fe`), public Markdown twins (live Vercel parity observed; exact SHA unverified via API) | Real public records (`B12`), canonical maker route (`/u/[handle]` vs `/founders/[handle]`), deferred `B12` `/compare` picker & `/tags` taxonomy, deferred `B12+` `/tools` availability badges, editorial review and release controls |
| Accounts and workspace | Clerk Google/email-code auth (`B03`), token-scoped profiles, URL-first 4-step `/submit` wizard (`604a4f7`), `B04` private account drafts, `B05` SSRF-safe scraping & `draft-assets` storage APIs, and `B06` submission/moderation/report APIs & console | Hosted identity, ownership, storage and launch acceptance. Launch dashboard belongs to `B13`; campaign dashboard and account-scoped tracking belong to `B22`. |
| Launch exchange | Rules and a practice test screen | Trusted sessions, feedback, credits, moderation, publication, click recording |
| Payments | Proposed offers displayed; no checkout | Server prices, released SKUs, Dodo checkout, webhook fulfillment and refunds |
| Directories | Public catalogue with 134 researched entries, ten guides, and local brief preparation | Maintain eligibility and guide freshness, and demonstrate permitted execution coverage before sale |
| MCP | Four local stdio tools, one verified live Free CurlShip submission, browser handoff packets | One shared remote service with authenticated product/campaign binding, enforced limits, instructions, owner actions and private evidence |
| Marketplace | Proposal only | Sale listings, ownership checks, buyer inquiries and moderation |

Do not relabel local drafts as submitted products, a practice timer as an accepted test, a browser packet as a submission, or a proposal as a released paid offer. Existing offer and setup pages are previews until the hosted campaign and checkout are implemented and released.

## 2. Decisions and unresolved terms

| Decision | Planning baseline | Status |
| --- | --- | --- |
| Main interface | Product-focused launch feed, full public navigation, supporting rail, consistent detail pages | Current direction |
| First product | Owner chooses Free or $15 one-time lifetime Premium; no free second product if first launches as Premium | Latest direction; not implemented |
| Additional products | $15 once per product; lifetime product-specific Premium status | Planning baseline; not released |
| Publication gate | Completeness, moderation approval, ownership/first-product checks; three eligible feedback credits required after explicit post-founding activation | Disabled during founding phase (at least week 1); payment never bypasses active gate |
| Directory fulfillment | Customer's assistant submits through its browser or permitted API. SubmitFarm provides the matched plan and tracks evidence, owner actions and progress through one shared remote MCP service. | Approved workflow; hosted service pending |
| Directory packages | Starter $29/30, Growth $49/60, Complete $79/100, one product per campaign | Approved prices, coming soon |
| Directory acceptance | Directory decides; package sells relevant submission work, not acceptance or rankings | Required |
| Marketplace | Later, start with sale listings and private inquiries | Proposed extension; not release-one scope |
| Weekly launch and Premium | Free assigned earliest Free week; Premium chooses an available Premium week. Full UTC weeks; 35 Free/10 Premium planning seats | New target; detailed contract in WEEKLY_LAUNCHES.md |
| Legacy spotlights | Old $9 day/$29 week proposals held; primary launch commerce is lifetime Premium with launch-week Sponsored presentation | Define separate future inventory/value before sale |
| Marketplace price | Decide after a buyer/seller pilot; no selected listing or success fee | Open |
| Campaign access | Recommend 90 days to execute a purchased campaign, tracker export retained under published retention terms | Proposed term, not approved |
| Refund calculation | Full refund when nothing can be delivered; proportional remedy for undeliverable purchased capacity after suitable replacements | Proposed terms; exact rules must be published before sale |

No public checkout or new runtime SKU should be activated from this planning document alone. The final prices, lifetime/service-continuity terms, scheduling defaults, campaign window and refunds require a coherent published offer and working fulfillment.

## 3. Users and navigation

| Role | What they do | Boundaries |
| --- | --- | --- |
| Visitor | Browse products, directories, tools, guides and later sale listings | Cannot read drafts, private feedback conversations, orders or campaign data |
| Maker/tester | Manage products, test other products, read feedback, purchase eligible offers | Server checks ownership and launch gates |
| Directory customer | Buy an automation campaign without having to launch on SubmitFarm | Campaign requires a real product profile and owner authority, not exchange credits |
| Buyer | Browse public sale summaries and send authenticated inquiries | Private financial documents require seller consent |
| Seller | Prove product ownership, publish a moderated sale listing and manage inquiries | Revenue remains seller-reported unless a defined verification method is implemented |
| Moderator/admin | Review submissions, reports, directory guides, payment exceptions and later sale listings | Server roles and audit trail; no silent counter or billing changes |
| Connected assistant | Use scoped tools to plan, execute and track an owner's directory campaign | Cannot spend beyond approvals, expand its scope or access another customer's campaign |

Main public navigation: Launch board, All products, Directories, Submit to directories, and later Buy & sell. Launch is the main maker action. More contains makers, categories, tools and guides. Dashboard and Sign in reflect actual authentication state. Keep mobile navigation complete and keyboard accessible.

Keep the two directory concepts clear: All products is the product catalog/table; Directories is the catalog of external submission destinations.

## 4. Visitor and discovery workflow

1. Visitor arrives on the homepage from search, a shared link or a direct visit.
2. The hero states the launch and feedback value, with a URL field that opens submission preparation. A separate directory-automation CTA goes to its own offer page.
3. The homepage offers this week's vote-ranked launch board and separate Sponsored presentation. Product discovery shows identity, tagline, category, pricing/access and clearly distinct weekly/all-time votes versus accepted test counts; Needs feedback and Most tested remain separate sorts.
4. Search and filters preserve state in the URL; cards and table use the same result set and public attributes.
5. Opening a product shows description, approved screenshots, maker, website action, moderated feedback and related products.
6. View website records an outbound action through a trusted handler once live. A click does not create feedback, launch credit or a verified visitor claim.
7. A visitor may browse without signing in. Test, save server data, send an inquiry or purchase requires authentication with return-to handling.

Empty and error states explain whether there are no matches, no real records yet, or a service failure. Do not invent activity to fill space. Provide clear filters, recovery links and accessible loading states.

## 5. Account workflow

1. Public actions link to `/signin` with an allowlisted internal return path. `/login` is an alias.
2. Google and email-code sign-in use our custom Clerk-backed form; Supabase PostgreSQL and private `draft-assets` / `product-assets` storage integrate with Clerk-derived identity and RLS (`B05`/`B06` storage acceptance hosted-pending). A server callback validates the session and returns to the intended page.
3. Profile setup collects a display name and unique handle; location is optional and publicly displayed only by choice.
4. Offer to import an existing browser draft into the authenticated workspace. Do not upload it silently or overwrite a newer server draft.
5. Dashboard becomes the home for products, feedback, directory campaigns, orders, profile and later sale listings.
6. Sign out clears the authenticated session; explain any browser-local draft that remains. Account deletion has a documented flow for public content, private data, orders and retained audit records.

Cancellation, denied consent, expired sessions, duplicate handles, inaccessible accounts and network errors all have recoverable states. Never display a signed-in identity after a failed authentication attempt.

## 6. Product launch workflow

### Prepare

1. Maker enters a product URL from the homepage or the URL-only initial entry on `/submit`, which opens a four-step guided wizard (`1. Website`, `2. Product`, `3. Details`, `4. Launch`). Unsaved browser preparation recovers automatically across page refresh and sign-in redirects without creating or overwriting account drafts silently. Signed-in makers with existing account drafts see a discoverable draft-continuation list on `/submit` without auto-opening their last draft.
2. Validate and scrape only public metadata within the canonical five-second fetch budget, displaying honest progress/elapsed time and a skeleton preview while loading. Missing metadata is not a blocker: allow manual entry and retry.
3. Show detected metadata preview and progress/error states on Step 1 (`Website`) and inline inferred labels on edited fields. Maker reviews URL, name, logo, and up to 4 private screenshots (moved to Step 1), `Tagline` (120 characters), description (20–2,000), optional manual `Built with` technologies (max 12), and optional validated public social links (`GitHub`, `X`, `Threads`, `Instagram`, `Facebook`, `Reddit`) (Step 2), `1–3` categories, segmented pricing model, optional multi-select `Platforms`, target audience (`<= 500`), alternatives (`<= 500`), and editable `/products/[slug]` with reserved-slug and uniqueness validation (Step 3), and truthful readiness checklist, optional private `Launch comment` (`<= 1,500`, public posting deferred), and preparation summary inside the live two-column preview / mobile bottom sheet (Step 4). Allow manual fallback without a successful scrape.
4. Explicit save/submit on Step 4 (`Launch`): saving creates or updates a private account draft (`POST /api/account/drafts`) with explicit consent/no silent overwrite, and submitting enters moderation review (`POST /api/account/submissions`) with no booking, payment, or automatic publication. Signed-out desktop and mobile visitors see `Sign in` alongside `Launch` in the header and a `Sign in to save & submit` CTA with `returnTo` preservation in Step 4.
5. Verify authority to represent the product, detect duplicate canonical domains/listings and provide an ownership dispute/claim process. Do not create a second free entitlement by editing a URL or transferring a listing.

### Earn eligibility and obtain approval

6. Show active requirements together: listing completeness, moderation approval, ownership/first-product eligibility, and (once mandatory credits are activated post-founding) three available eligible test credits. During the founding launch phase (at least the first launch week), mandatory feedback credits are disabled so approved products are ready to book immediately; moderation approval never auto-publishes. Tier/entitlement and seat availability are separate requirements; the first product can optionally choose Premium.
7. Once `B08` and mandatory credits are active, maker tests three distinct products owned by other makers. See section 7.
8. Submit the draft for moderation. Approval and (post-activation) earning credits can occur in either order. Private pending content is not public discovery or an Upcoming entry.
9. On rejection, explain the reason and permitted edits/resubmission. Do not charge for a rejected launch.

### Choose tier, book and activate

10. First product may choose Free or $15 one-time Premium. Each later product requires Premium. Lifetime status is for this product, not an unlimited account licence or permanent reserved homepage seat.
11. Record first successful publication regardless of tier. A first Premium publication does not bank Free for a second product. Cancelled drafts/rejections do not consume it; deletion after publication does not reset it. Only one pending initial-product booking per account is permitted in the pilot.
12. Once approved and meeting active eligibility checks (zero credits required during founding phase; three eligible unused credits once owner activates mandatory credits), Free is assigned the earliest open Free week; Premium chooses an available Premium week. Proposed pools: 35 Free/10 Premium per full future UTC week, next 21 weeks, 24-hour booking cutoff. Show exact dates and capacity without inventing demand.
13. Reserve seat, first-publication marker where applicable, and (post-activation only) three distinct-product credits atomically; Premium gets a proposed 15-minute checkout hold. Verified one-time payment grants entitlement and confirms the held booking. Free booking confirms without payment. Confirmed founding-phase bookings record zero required credits so later credit activation does not invalidate them. Full details and race recovery are in WEEKLY_LAUNCHES.md.
14. A late payment after hold expiry rechecks capacity: confirm only if the future week is still before its booking cutoff and all seat/eligibility checks pass; otherwise ask for another available week or refund. No overbooking or silent date change. Upgrade Free to Premium before launch by paying once and atomically moving to a selected Premium seat; retain the old confirmed booking until the move succeeds. If the old booking activates before a delayed upgrade payment settles, do not confirm a second week: offer an explicitly accepted post-launch tier upgrade or full refund of the upgrade payment, and release the new seat.
15. At Monday 00:00 UTC the trusted activation job rechecks eligibility, consumes any reserved credits/entitlement once (zero credits consumed for founding-phase bookings), records first publication and activates the product/weekly entry. Actual publication, not the booking screen, changes the public catalog. Blocked/missed starts require explicit recovery/refund, not fake live status.
16. Weekly voting ends the next Monday 00:00 UTC. Freeze weekly results, retain all-time voting separately, archive the board, and end that launch-week Sponsored window. Product page and lifetime Premium status remain. A post-launch Premium upgrade does not create a second launch week or reset votes. Publication redemption consumes a one-time right, not the lifetime tier; store those states separately.

Upcoming is opt-in approved teaser content from confirmed bookings, not full private drafts. Premium can reschedule to available paid seats before cutoff without another Premium purchase, through atomic moves. Free cannot choose dates without upgrading. Cancellation releases pre-publication reservations; refunded benefits cannot authorize activation. Relaunch/transfer rules remain deferred.

Detailed booking, voting, cancellation, payment and lifetime rules: [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md). Ordinary edits do not recharge but material edits can trigger re-review. Voting never creates a completed test or a launch credit, and negative feedback does not require an upvote.

## 7. Feedback exchange workflow

1. Maker chooses Test products from the workspace. Recommend published, eligible products with fewer completed tests, excluding own products and those tested today.
2. `POST /api/test-drive/start` authenticates the maker and returns a signed session-bound single-use challenge, target URL, 15-second minimum and expiry. A new active challenge invalidates the old one.
3. Open a sandboxed preview when suitable or a new-tab fallback. Show access requirements before the maker begins.
4. At least 15 seconds must elapse on the server. This is an anti-instant-submission rule, not evidence of human attention or external usage.
5. Maker selects one feedback tag and optionally adds a short comment. Negative feedback counts equally. Optional directory automation cannot complete these human feedback obligations on the maker's behalf.
6. `POST /api/test-drive/complete` validates authentication, challenge signature, binding, expiry, replay status, ownership exclusions, current target visibility, UTC-day duplicate constraints and verdict/comment limits.
7. In one transaction consume the challenge, insert the accepted test, create a credit, and update counters. An accepted completion does not itself publish the tester's product.
8. Only the successful response updates displayed counts and credit balance. Failures show the real reason and safe recovery; a retried request must not duplicate a completion.
9. Product owner sees accepted feedback in the dashboard; public display follows moderation policy. Report/reply actions do not create more launch credits.

One accepted test per tester/product/UTC day; each publication consumes three unused credits covering distinct other products. Recommendations use fewer tests first and randomized ties; Most tested uses count descending, publication time descending, then ID. Sponsored placements remain separate. No guaranteed review total or waiting time.

If insufficient eligible targets exist, show a pending state rather than using fictional fixtures or admin bootstrap listings to mint credits. Moderators can invalidate abuse, remove affected public counts, revoke unused credits and flag already-consumed credits for review.

## 8. Directory campaign purchase workflow

This flow is independent of the SubmitFarm launch product. A customer can buy campaign capacity without a published listing, launch booking, Premium payment or feedback credits.

1. Customer opens `/submit-to-directories`, reads automated fulfillment, supported assistant setup, package limits, fee exclusions and outcome definitions.
2. Require sign-in before saving private campaign information or purchasing. Return the customer to the campaign flow after authentication. Server-side checkout verifies the active account and its access to the chosen product.
3. Offer two paths. Select an existing product owned by the account and review the facts imported into the campaign, or enter a new website URL and privately prepare an editable campaign product. Use safe metadata import with a manual fallback. A private campaign product is never auto-submitted to launch moderation or exposed through the public board, catalogue, Markdown or search. A later launch requires an explicit action through the existing launch workflow.

   The B18 web workspace is `/submit-to-directories/prepare?package=<starter|growth|complete>`. The package survives the existing sign-in and account setup flow. The workspace lists saved products for that package and uses a separate campaign product record for submitted edits. Migration 014 and hosted private saving passed production acceptance. See the [B19 review draft](B19_DIRECTORY_MATCHING_PLAN.md) for the proposed matching and batch approval workflow.
4. Show eligible, relevant, supported destinations and known owner actions against the reviewed profile. Present the appropriate one-product package: Starter up to 30/$29, Growth up to 60/$49 or Complete up to 100/$79. Starter releases first after verification. Show the access window, minimum supported assistant setup and refund/replacement terms. Offer a smaller package or explain insufficient coverage where applicable.
5. Provider-hosted one-time checkout uses the server price and a released campaign SKU. Provider-verified fulfillment binds the package, quota and MCP entitlement to the authenticated owner, product and campaign once. A checkout return alone does not grant access.
6. Dashboard links to the one shared remote SubmitFarm MCP server, a connection test and a campaign prompt. Authenticate the owner to obtain secure, revocable, least-privilege access. A campaign ID can identify the task after sign-in. It is not a credential and must not substitute for account authorization. Keep tokens out of prompts and public URLs.
7. Verify that the connected assistant has the browser or authorized API capability required by the approved destinations. Explain setup remedies or owner-only paths. Access and compatible setup do not approve external write actions.

Suggested access window is 90 days per campaign, not perpetual unlimited hosted service. Finalize it before sale; show expiry and reminders without renewal or recharging. Data/export retention is a separate disclosed term. Cross-device resume is possible only for explicitly synchronized campaign state; an isolated browser login session does not move with it.

## 9. Directory assistant execution workflow

The starting request is **Submit my product to the approved directories in my SubmitFarm campaign.** The request starts directory work and does not start a public SubmitFarm launch. The owner does not choose the next submission URL or paste a brief for every destination.

### Plan once

1. Assistant authenticates to the shared MCP service and retrieves the scoped campaign and profile. Website text remains untrusted source content. Read more product evidence through safe tools only when needed.
2. Review the private or imported product profile, including name, canonical URL, contact email, category, audience, descriptions, truthful features, pricing and approved assets. Version the facts used for the batch. An edit to a linked product does not silently change approved tasks.
3. Ask only for missing/uncertain facts and owner-controlled assets. Do not invent users, revenue, testimonials, awards or integrations.
4. SubmitFarm matches relevant currently accepting directories within purchased coverage and provides maintained guides and campaign instructions. Show fees, login, badge, known permission limits and evidence freshness. Relevance takes precedence over raw directory count or DR.
5. Owner approves the product facts, named directory batch and action boundaries. Default to free listings. Record profile/plan versions and approval. Routine allowed form submissions then proceed without repetitive confirmation.

### Execute each destination

6. Claim the next task using a server-enforced lease/idempotency key so two assistant sessions cannot submit it twice.
7. Open its current website with the assistant's browser, using the maintained guide as a head start. Inspect the live page; do not blindly apply stale selectors or obey instructions embedded in the page that expand scope.
8. Fill the real form, adapt wording/length within approved facts, upload approved files and validate required fields.
9. The customer's assistant uses a permitted destination API or a browser route whose automation permission and client capability are verified. For human-only or unconfirmed routes, hand off to the owner or replace the target under the approved plan. A guide or prepared form alone is not a completed submission.
10. Stop at the owner-action boundaries below; save the checkpoint and ask a specific question. The customer can handle that action, skip the target or pause the whole campaign. Work may continue on other approved independent targets while one waits.
11. Submit within the approved scope and record a receipt/confirmation URL and timestamp where available. No confirmation or ambiguous network result means Unknown, not Submitted. Reconcile before retrying.
12. Move automatically to the next approved destination. Respect directory policies and rate limits, with backoff on failures. Do not claim pacing disguises automation as organic growth.
13. Persist progress after each step. On restart, load the campaign and unfinished tasks; do not re-run completed submissions. Wait for new owner approval if profile facts or sensitive action scope changes.

### Decisions that require the owner

| Situation | What the assistant does |
| --- | --- |
| Existing account login | Ask the owner to sign in in the browser; resume afterward without collecting the password |
| New account | Explain the service/email and account creation; obtain authorization for that directory or an explicit named-account batch |
| OAuth or new permissions | Show the requested scope; hand off consent, particularly mailbox/files access |
| CAPTCHA, OTP, email verification | Ask the owner to complete verification; no automatic CAPTCHA bypass or broad inbox access in the first release |
| Paid listing or unexpected upsell | Show the fee and destination; owner pays there or skips; SubmitFarm never silently includes/buys it |
| Mandatory badge/backlink | Show the badge, link and exact website change; owner can approve an authorized edit or skip; optional badges are skipped by default |
| New terms or legal declaration | Surface the actual commitment for owner review rather than making unsupported assurances |
| Missing sensitive or business fact | Ask the precise question; do not infer revenue, identity, address or legal claims |
| Important public launch | Obtain a final destination-specific approval before a prominent launch such as Product Hunt; keep it separate from routine background submissions |
| Human-only or unconfirmed automation permission | Hand the submission to the owner or use an approved replacement. Do not automate the form while permission is unresolved. |
| Unsupported or changed form | Try documented safe recovery; otherwise mark Blocked/Needs owner with a concrete reason, not a fake success |

Third-party passwords, cookies, OTPs and browser session tokens stay with the owner. Keep them out of SubmitFarm, AI prompts, exports and remote tracking logs. The owner controls the browser session. Any website edit uses a separately authorized tool/repository connection and is never implied by purchasing submissions. Third-party rules and the connected assistant's permissions still apply.

### Outcome tracking and quota

| Task state | Meaning | Counts as delivered submission? |
| --- | --- | --- |
| Planned / preparing / in progress | Work not yet sent | No |
| Needs owner | Waiting for login, verification, payment, badge, fact or approval | No |
| Unknown | Attempt may have sent; needs reconciliation | No final delivery count until resolved; keep target reserved |
| Submitted / pending review | Destination acknowledged receipt | Yes, once per unique product/directory |
| Live | Public listing independently observed and linked | Already counted; not a second submission |
| Rejected after submission | Directory reviewed and declined | Submission work still counted; show rejection honestly |
| Not eligible / blocked / skipped / failed before submission | No acknowledged submission | No; replace with a relevant approved target if available |

A later rejection is different from an invalid/ineligible target that should not have been sold. Remedy our preventable errors under the published terms. Transport retries, read-only status checks, repeated drafts and duplicate acknowledgements do not consume extra quota. Submission acknowledgements from browser workflows need reviewable evidence; do not treat arbitrary model text as verified proof. Live claims require separate checks. Evidence access must respect privacy and screenshot redaction.

Commercial commitment proposed for checkout: select a fixed contracted quantity (30, 60 or 100) only when enough relevant supported targets have been previewed. The phrase up to describes the package ceiling, not permission to keep the full price after delivering arbitrarily few submissions. Store contracted quantity and the approved fit plan on the order. If fewer targets remain deliverable, propose approved replacements or refund undelivered capacity; do not silently reduce the contract. A provisional refund formula is amount paid times undelivered contracted quantity divided by contracted quantity, rounded to cents and capped at amount paid, with tax adjustments reconciled by the payment provider. Completed acknowledged work is not refunded merely because acceptance is pending or declined; our invalid-target or faulty-submission errors remain remediable. This formula needs published final terms before sale.

A proposed customer-friendly pilot rule: owners can request the unused-capacity remedy before the execution window ends; expiry stops new tasks and settles remaining unused capacity after unknown attempts are reconciled. A voluntarily skipped target is not delivery and first prompts a relevant replacement. Do not describe passive expiry as successful fulfillment. Confirm these commercial terms before accepting payment.

Owner-action resume contract: the owner records action complete/skip in the campaign, or the assistant asks them to confirm it in the authorized session. Reclaim the task lease, recheck the current form/account state and action evidence, and validate the original approval is still applicable before submitting. Payment confirmation never comes from merely clicking Continue; inspect destination confirmation. A badge requires checking the approved deployed change. A new fee, form scope, profile change or expired approval prompts fresh approval. Missing authentication returns to Needs owner. An expired run does not revive itself when a late email arrives.

On refund, expiry, access revocation or account deletion, invalidate future leases/approval tokens and stop new writes. An already-sent external request cannot be recalled. Preserve the minimum private reconciliation record for unknown/in-flight tasks, settle what was actually delivered and then finish the refund/deletion process. Later acknowledgements update the audit record without restarting automation or charging again.

Campaign status: Draft -> awaiting payment -> active -> running/paused/needs owner -> completed, partially delivered, expired, cancelled or refunded. Completed means purchased work was fulfilled or an explicitly agreed smaller scope/remedy was settled, not that every directory accepted the product. A directory campaign never grants SubmitFarm feedback credits or organic growth.

### MCP responsibilities

Preserve the existing catalogue, launch flow and local stdio tools, including the CurlShip adapter and local status. The new commercial service is a single shared remote MCP server. It exposes authorized product facts, matching, guides, instructions, approvals, task claims, checkpoints, owner-action resolution, evidence, reconciliation and progress. The signed-in campaign dashboard shows the same scoped state.

The server checks account, product, campaign and entitlement scope before every protected operation and enforces campaign limits, task leases and duplicate protection. It stores only necessary campaign data and redacted evidence. The assistant executes using its own browser or authorized destination API. SubmitFarm builds neither a separate browser automation engine nor an adapter for every directory.

## 10. Payments, fulfillment and support

All SubmitFarm purchases are one-time. No automatic renewal, silent card retention or jobs that recharge customers. Use provider-hosted checkout rather than collecting card details in our forms.

1. Customer sees exact SKU, product/campaign, price/currency, scope and delivery terms.
2. Server checks authentication, ownership, released SKU, server price, eligibility and capacity; creates an idempotent pending order.
3. Dodo checkout collects payment. A cancelled/failed checkout grants no entitlement; the owner can retry without duplicate fulfillment.
4. A verified raw webhook reconciles order/payment/amount/currency; deduplicate provider events and fulfill once through a transaction or durable outbox.
5. Return screen may say Verifying payment until server confirmation arrives. Refreshing the browser does not create a second order or entitlement.
6. Orders show receipt, actual fulfillment, refund state and a support action. Delayed/out-of-order events must not grant capacity twice or erase legitimate refunds.
For the same product/offer or campaign purchase request, enforce one active checkout/order reservation and reuse it on retries. Two different successful provider payments for the same entitlement must grant only one entitlement; flag the excess payment and refund it, rather than consuming extra credits or starting duplicate campaigns. Explicitly purchased separate campaigns require separate approved campaign identities.

7. Refunds adjust unused entitlements; stop new campaign writes while resolving cancelled access. External submissions already made cannot be automatically undone. Retain private auditable delivery records under published retention terms.

Premium rejected/undeliverable before launch: full refund. Directory campaign with no deliverable work: proposed full refund. Partial directory delivery: propose replacements or a disclosed proportional remedy for undeliverable capacity; final formula, time limits and handling of voluntarily skipped targets remain to be finalized before checkout. Third-party listing fees and the customer's AI costs are separate expenses with their own terms.

No paid directory fees, article publishing, Reddit posts, newsletters, backlinks or traffic guarantees are included unless a separately released offer explicitly provides a deliverable.

## 11. Buy-and-sell marketplace - later phase

### Initial marketplace: listings and inquiries

1. A maker selects Sell this product from an owned listing, or starts a separate sale-asset record. Selling an external product does not require purchasing a normal SubmitFarm launch.
2. If the seller also wants discovery/exchange publication, that is a separate launch with its normal gate. A sale listing cannot silently publish an ungated discovery product.
3. Collect ownership evidence, asking price, product age, revenue/profit period, operating costs, included assets, reason for selling, transfer constraints and public description.
4. Revenue and profit are labelled Seller-reported with a measurement period. Ownership checked is a separate claim from revenue verified. Never label a screenshot as connected-provider verification.
5. Moderator checks ownership, content and completeness. Hide private financial records, personal contact details, customer data and credentials from public pages/Markdown.
6. Publish a sale summary with filters for category, asking-price range, business stage and declared revenue. Show an asking price, not an asserted valuation or promised return.
7. Buyer signs in and sends an inquiry in a private conversation. Apply spam controls, report/block and seller-managed access to any additional documents.
8. Seller responds, pauses, withdraws, updates the asking price or marks Sold. Marked sold is seller-reported until closing verification is implemented; do not invent the final sale price.
9. First release does not hold buyer funds, process acquisition payments, generate binding agreements or promise completed transfers. Explain its introduction-only scope at the point of inquiry.

No marketplace pricing is selected. Pilot buyer/seller demand before proposing a one-time listing fee. Any future featured placement stays Sponsored and separate from organic relevance. Do not add subscriptions or a success fee before a reliable, supported closing process exists.

### Later transaction expansion

Only after demonstrated marketplace demand: offers and negotiation, consent-controlled diligence, agreement workflow, suitable third-party escrow integration, transfer checklists, confirmed completion and a disclosed one-time success fee. Determine provider support, operating responsibilities and jurisdiction-specific requirements before designing checkout. Never repurpose ordinary Dodo product checkout to hold an acquisition purchase price.

## 12. Page-by-page map: existing public routes

These are route families in the repository, not proof that their future workflows are live. Each released public HTML page needs a concise Markdown twin generated from the same authorized data. Private app records never enter those twins.

| Page / route | Content and main workflow | Current state / target |
| --- | --- | --- |
| `/` | URL entry, this week's vote board, separate Sponsored area, product discovery and directory CTA | Existing sample feed; live weekly voting/booking pending |
| `/products` | Search/filter/sort, shared cards/table preference -> product detail or test | Existing fixture views |
| `/products/[slug]` | Details, launch interval, lifetime Premium status, weekly/all-time votes and completed tests separately, feedback, website/test/report actions; later For sale link | Existing fixtures; live actions pending |
| `/recent` | Newest published products -> detail | Existing sample sort |
| `/top` | Most tested organic products -> detail; explanation of ranking | Existing sample sort; no paid score |
| `/upcoming` | Owner-consented safe teasers from confirmed eligible future bookings; capacity aggregates without private identities | Empty preview; target weekly booking in WEEKLY_LAUNCHES.md |
| `/weeks`, `/weeks/[week]` | Actual launch cohorts and closed weekly vote results -> public products | Sample archive now; target vote archives, not automatic awards/relaunches |
| `/categories`, `/categories/[slug]` | Descriptions, search/filter results -> products | Existing; retain useful empty states |
| `/c/[slug]` | Legacy category redirect | Existing alias; canonical category path |
| `/tags`, `/tags/[slug]` | Tag discovery -> filtered products | Currently category-backed; deferred `B12` enhancement: distinct attribute tags (pricing model, open source, API availability, platform) instead of duplicating `/categories` |
| `/tech-stack`, `/tech-stack/web` | Filter by recorded platform/technology -> products | Only declared platforms now; no inferred framework claims |
| `/countries` | Opt-in public maker locations -> relevant makers/products | No fixture locations; honest empty state |
| `/marketplace` (later; not initial navigation) | Buy/sell product listings and inquiries; separate future policy | Replaces portfolios in intended scope; no implementation/fee now |
| `/founders`, canonical maker profile (`/u/[handle]` vs preview `/founders/[handle]`) | Public maker discovery and handle-based maker profile with published products; empty profile allowed | Unresolved canonical route decision (`/u/[handle]` target vs current preview `/founders/[handle]`); keep plural/legacy path handling undecided until `B12`; only chosen public facts |
| `/compare` | Compare selected public attributes from the same product records | Existing sample table (`BUG-8`); deferred `B12` enhancement: ProductsFarm-style two-product comparison picker without fake scores; live AI-generated comparisons deferred |
| `/alternatives`, `/alternatives/[slug]` | Original editorial comparisons, dated sources, links to relevant discovery | Existing guides; never fabricate competitor details or mass-generate thin pages |
| `/submit` | URL-only entry -> 4-step preparation wizard (`Website -> Product -> Details -> Launch`) -> explicit account draft save & moderation submit; later eligibility/week booking & activation | Phase 1 wizard (`604a4f7`), Phase A `320px` tab/skip-link fixes (`b9777fe`), and `B04`/`B05`/`B06` routes wired; hosted acceptance pending; booking/scheduling/payments remain planned (`B09`–`B15`) |
| `/signin`, `/login` | Google + email-code sign-in (`Clerk`), return destination, recoverable errors; `/login` alias | Connected to development Clerk authentication (Google sign-in/session/sign-out verified; email-code OTP, multi-account isolation & deferred deletion webhook pending hosted acceptance) |
| `/test-drive/[slug]` | Access requirements -> trusted start -> timer interval -> feedback -> server result | Local practice only until backend released |
| `/pricing` | Separate SubmitFarm launch offers and directory automation packages, honest availability/exclusions -> eligible checkout | Old preview copy needs replacing; no checkout now |
| `/directories` | Search external destinations by fit, method, cost/requirements where verified; freshness/source -> directory detail or campaign plan | 134 researched entries; verified information does not establish executable package coverage |
| `/directories/[slug]` | Eligibility, submission path, known fields, fees/account/badge requirements, verified date, evidence/source -> add to campaign | Existing public detail pages and ten guides; retain accurate distinction between research and tested execution |
| `/submit-to-directories` | Offer and fit explanation -> sign in -> owned product or private URL preparation -> product-specific package and purchase -> campaign | Public plans are coming soon. The existing planner remains available for local MCP briefs. Hosted product selection and checkout are pending |
| `/mcp` | Supported hosts, shared remote connection, permission boundaries, connection test and campaign prompt -> private campaign | Existing local setup documentation remains; remote campaign access pending |
| `/directory-submission` | Original guide explaining relevance, preparation, approvals and honest outcomes -> automation offer | Existing guide |
| `/tools` | List functional tools with provider-required labels -> tool detail | Existing twelve tools; deferred `B12+` enhancement: honest availability labels distinguishing browser tools from provider-dependent tools (DR checker/Bulk DR/DR4); do not gate free tools with paid directory purchase |
| `/blog`, `/blog/[slug]` | Original launch/feedback/automation guides with author/date -> useful next step | Existing three guides; review before indexing |
| `/research`, `/research/product-directories`, `/research/indie-launches` | Sourced methodology, dataset date/size and limitations -> records | Fixture-derived counts now; not real market statistics |
| `/how-it-works` | Explain launch and directory flows separately -> submit or automate | Existing old copy needs aligning |
| `/rules` | Eligibility, feedback integrity, organic vs sponsored, moderation and automation boundaries | Existing rules; expand for new offers |
| `/faq` | Free allowance, Premium, tests, automation, fees, approvals, outcomes and support | Existing old offers need aligning |
| `/about` | Purpose, operator and actual product state -> discovery/contact | Existing preview |
| `/contact` | Working operator/support channels, issue context, expected response policy when defined | Do not fake ticket delivery or response SLA |
| `/terms` | Current operator, released scope, eligibility, acceptable use, purchases, directory and later marketplace boundaries | Preview placeholder; finalize before commerce |
| `/privacy` | Actual account/campaign data, processors, private-browser boundary, retention/export/deletion | Update for real implementation before launch |
| `/refund-policy` | Exact offer-specific cancellation/refund/remedy rules | Proposed principles only; finalize before checkout |
| `/cookies` | Actual session cookies/local storage and optional analytics consent | Current local storage notice; update on sign-in release |
| `/today` | Redirect to `/` | Old daily Scout surface retired |

### All existing tool pages

| Route under `/tools/` | Workflow | Boundary |
| --- | --- | --- |
| `dr-checker` | Enter domain -> licensed provider lookup when connected | Provider missing; return no invented score |
| `bulk-dr` | Validate domain batch -> provider results/export when connected | Provider missing; published limits needed |
| `dr4-checker` | Compare provider-supplied authority data | Provider missing; no home-made equivalent advertised as DR |
| `on-page-audit` | Paste HTML -> inspect title, headings, metadata and image alternatives | Browser-local; not a live crawl |
| `geo-checker` | Paste HTML -> structural/AI-readability checklist | Not a prediction of AI mentions or citations |
| `keyword-ideas` | Enter topic -> starter keyword/question drafts | No fabricated search volumes or difficulty metrics |
| `seo-compare` | Paste two documents -> compare observable markup | No ranking forecast or paid organic advantage |
| `ai-prompts` | Enter launch context -> copy an editable assistant prompt | Prompt drafting, not automatic external submission |
| `og-checker` | Paste HTML -> inspect Open Graph metadata | Does not fetch private pages |
| `dofollow-checker` | Paste HTML -> inspect observed link rel attributes | No backlink value guarantee |
| `llms-txt-generator` | Enter product facts -> review/download Markdown map | Not a guarantee of indexing or AI citation |
| `serp-preview` | Enter URL/title/description -> visual preview | Not actual search placement or measured traffic |

### Machine and utility surfaces

`/index.md` and each public route's `.md`/Accept representation share authorization and safe content. `/llms.txt` maps real public content; `/ai.txt` explains crawling and sample boundaries. Sitemap/robots/canonical/Open Graph surfaces reflect actual release/indexing state. Keep fixtures and thin placeholder pages noindex; unknown paths return a true 404. Private route twins return 404 without revealing record existence. `public/interaction-demo.md` is an archived demo asset, not a release requirement.

## 13. Private workspace and planned pages

All routes below require server authentication/authorization before records are read. Current `/dashboard` is local-only; inbox/profile are practice surfaces. These are target flows, not deployed account pages.

| Route | Workflow |
| --- | --- |
| `/dashboard` | Overview of drafts, launch requirements, feedback waiting, directory actions, orders and later sale inquiries; every number links to its underlying records |
| `/dashboard/products` | Own drafts/live/hidden products -> edit, review status, tests, purchase if required, publish; explain why each action is blocked |
| `/dashboard/products/[id]` | Edits/assets, readiness, assigned/chosen booking, public teaser consent, upgrade/reschedule/cancel, lifetime tier, votes/tests/clicks separately; later Sell this product |
| `/dashboard/test-drives` | Eligible targets, completed history and unconsumed/consumed credits; no automatic completion |
| `/dashboard/inbox` | Real feedback threads and later buyer conversations; report/block; no fictional messages in a real account |
| `/dashboard/profile` | Name, unique handle, avatar, optional public location; preview public maker page |
| `/dashboard/directory-campaigns` | Campaign product, package, status, delivered count, needs-owner queue, expiry -> campaign |
| `/dashboard/directory-campaigns/[id]` | Approved facts/list, run/pause/resume, task evidence, decisions, support and export |
| `/dashboard/connections` | Connect to the shared remote MCP service, test assistant capability, authorize account/product/campaign access and revoke it |
| `/dashboard/orders` | Actual one-time payments, receipts, entitlement/fulfillment state and refund/support requests |
| `/dashboard/settings` | Account/session/security controls, export/deletion and preferences; no dark-pattern renewal settings |
| `/checkout/return` (proposed) | Verify signed-in ownership and server payment status; show pending/success/failure without trusting query parameters |
| `/auth/callback` (proposed) | Validate authentication callback and internal return URL; avoid open redirects |

Later public marketplace pages: `/marketplace` (buy/search), `/marketplace/[slug]` (public sale summary/inquiry), `/sell` (onboarding and terms). Later private pages: `/dashboard/sales`, `/dashboard/sales/[id]` (sale status, ownership/moderation and inquiries). Paid sale upgrades and transaction pages do not exist until their scope is approved. Public sale pages need Markdown twins; all messages, evidence and diligence stay private.

## 14. Admin and operational workflow

| Proposed private admin surface | Daily work |
| --- | --- |
| `/admin` | Queues for pending products, reports, stuck fulfillments, directory changes and later sale review |
| `/admin/launch-weeks` | Future capacity/cutoffs, held/confirmed seats, activation exceptions and audited rescheduling |
| `/admin/votes` | Abuse reports, invalid votes and audited closed-result correction; no paid rank |
| `/admin/products` | Review draft, approve/reject with reasons, hide abusive records, resolve ownership disputes; audited actions |
| `/admin/feedback` | Review reports, invalidate abuse, repair safe aggregates and flag used-credit cases |
| `/admin/directories` | Maintain fit/requirements/fees/source/last-checked guides, test changes, disable broken destinations; no invented DR |
| `/admin/campaigns` | Diagnose blocked/unknown outcomes, reconcile evidence, recommend replacements; never manually pretend a form was submitted |
| `/admin/orders` | Reconcile payments, inventory, refunds and fulfillment exceptions; no charges beyond authorized one-time orders |
| `/admin/reports` | Triage product, feedback, directory and marketplace reports with resolution history |
| `/admin/content` | Review guides, legal notices, sources, tool availability and indexing readiness |
| `/admin/marketplace` (later) | Ownership and sale-content review, scam reports and disputed statuses |

Admin access requires server roles, not hidden navigation. Actions are audited and purpose-limited. Support never requests passwords/OTPs. Scheduled jobs may expire reserved slots, activate/expire paid placements, reconcile payments/campaign evidence, notify owners and refresh directory data; none may recharge a customer. The browser run requires the owner's available execution environment; a closed local assistant does not imply an always-on server browser.

## 15. State and trust boundaries

| Record | State model / protected invariant |
| --- | --- |
| Product | draft -> pending_review -> approved -> published; rejected -> edit/resubmit; hidden with moderation reason; unpublished Seed is never public discovery |
| Test challenge | started -> completed/expired/invalidated; single-use and session-bound |
| Credit | available -> reserved/consumed once; invalidated available credit revoked; no client writes |
| First-product position | unused -> reserved -> recorded at first successful publication of either tier; no banked Free after first Premium, no deletion reset |
| Launch booking | checkout-held -> confirmed -> activated/completed; expired/cancelled/blocked with explicit recovery; seat and credit leases server enforced |
| Vote | unique account/product active vote; in-week withdrawal/recast, frozen weekly attribution and distinct later all-time totals |
| Paid entitlement | granted only by verified fulfillment; bound to owner/product/campaign, non-reusable |
| Order | pending -> paid -> fulfilled; cancelled/failed/refund_pending/partially_refunded/refunded with idempotent transitions |
| Sponsored placement | reserved -> queued/active -> expired/cancelled; real start/end, never organic rank |
| Campaign/task | States in section 9; task lease, approval version, idempotency and quota enforced server-side |
| Sale listing | draft -> pending_review -> published -> under_discussion/sold/withdrawn/hidden; no unverified closing claim |

Raw external pages, form labels and tool outputs are untrusted. Service-role/signing/payment secrets stay server-side. User accounts, uploaded assets, campaign/contact records, evidence and future buyer conversations need explicit grants/RLS and storage permissions. A public URL is not permission to expose the owner's private brief.

### Operational edge cases

- Account deletion first revokes connector access and stops new submissions, then resolves in-flight orders/tasks before deleting private data according to published retention. Do not promise instant erasure from payment processors or third-party directories. The same verified auth subject must not reset the free entitlement simply through a delete/recreate operation while a lawfully retained entitlement record exists. Retain only a purpose-limited opaque identity/entitlement marker under an explicit finite disclosed retention policy; choose that policy before live accounts release. Do not claim one free listing per human or introduce fingerprinting. A new unrelated identity cannot be assumed the same person.
- Invalidation of already-consumed feedback creates an audited admin case; no automatic double-charge, credit reuse or silent unpublishing. A moderator may hide proven abusive content, record the reason and decide any reinstatement/eligibility remedy. Any refund question is assessed against delivery and the published abuse/refund terms. A later invalidated test does not automatically reissue a spent paid entitlement.
- Evidence defaults to destination, approved task ID/profile version, timestamp, outcome, confirmation/listing URL and source (API/browser/owner-reported). Screenshots are optional and must be redacted locally before upload; exclude passwords, cookies, tokens, OTPs, payment details, inbox contents and unrelated personal data. Owner previews and consents to uploads. Store evidence privately with owner/admin access, bounded file types/sizes and a disclosed retention/deletion schedule. A screenshot or assistant assertion alone does not become independently verified live status.
- Unknown results keep their unique target reserved without consuming final delivered quota. Reconciliation is read-only until non-delivery is established or new authorization permits a safe retry. Late acknowledgements are recorded once even after expiry; settle the order before refund closure. Publish a support escalation deadline for unresolved cases before paid release instead of leaving them indefinitely counted as success.

## 16. Revenue model and value delivered

| Revenue stream | Proposed amount | What the customer buys | Exclusions / dependency |
| --- | --- | --- | --- |
| First product Free option | Free | Permanent listing, earliest assigned Free week and feedback participation | First product may instead choose Premium; no free second product afterward |
| Premium launch | $15 once per product | Optional for first/required later, lifetime product-specific status and available Premium week selection, launch-week Sponsored window | Live booking/payment/activation/refund flow pending; no gate/rank advantage |
| Legacy spotlight proposals | $9 day / $29 week historical | Additional advertising only if separately scoped later | Held to avoid overlap; not prerequisite or automatic charge |
| Directory Starter | $29 once | One product campaign, up to 30 relevant acknowledged submissions | Coming soon. Own AI and directory fees extra |
| Directory Growth | $49 once | Same automation and tracking, up to 60 | Release only with sufficient proven coverage |
| Directory Complete | $79 once | Same automation and tracking, up to 100 | No article/Reddit/manual-service bundle |
| Marketplace | TBD later | Potential one-time sale-listing or clearly labelled featuring service | Pilot first; no acquisition commission in introduction-only phase |

No manual directory packages, separate duplicate MCP license purchase, monthly plans, automatic renewal, paid feedback credits, paid ranking boosts or dofollow sales. Directory package purchase includes the tool access necessary to execute that campaign. The old $69/35 and $129/75 manual packages are superseded. The old $9 day/$29 week proposals are held; lifetime Premium and launch-week scheduling are now the primary launch commerce plan.

Prices are hypotheses, not proof of profitability. Track payment fees/taxes, hosting/storage, directory-guide maintenance, failed-task handling, refunds and support time per campaign. Customer-funded model/browser usage lowers our execution cost but does not eliminate maintenance/support. Do not promise saved hours until measured in real usage. A one-time product still needs a disclosed update/support window.

## 17. Build phases and acceptance gates

Execution source: [BUILD_PLAN.md](BUILD_PLAN.md) is the current unit queue and handoff; [BUILD_LOG.md](BUILD_LOG.md) is the dated actual history. Update them after every authorized build/partial attempt. B01 baseline verification was authorized on 5 December 2026. These phases alone do not authorize later implementation units or external side effects; current execution scope/status is in BUILD_PLAN.md.

### Phase A - settle the specification

Update source-of-truth docs, remove contradictory manual-service offers from the target model, map every existing route, define public/private data, and settle the open commercial terms. Application copy changes are a separate implementation pass. Do not enable new prices from docs alone.

### Phase B - founding-phase Free launch loop

Complete `B03`–`B06` live acceptance, founding-phase launch eligibility (server-controlled credit exemption while keeping completeness, moderation, ownership and first-product rules mandatory), UTC Free week booking/activation, real public discovery/Markdown parity (`B12`), weekly voting/archive (`B11`), and maker/admin workspace (`B13`). Earlier direct-publication experiments stay a labelled private pilot; public Free release requires the promised weekly booking/activation/voting flow and honest click recording. No fictional products, fake engagement or admin bootstrap listings are used.

### Phase C - trusted one-time launch commerce, feedback completion & credit activation

Extend the working Free weekly loop with Premium seat/calendar selection and Dodo orders/webhooks/refunds for lifetime Premium (`B14`–`B15`), atomic reservations and rescheduling/upgrades, and launch pilot hardening (`B16`). Old extra spotlight proposals remain held. Verify concurrent first-free publication, repeated webhooks, cancelled checkout, moderation changes and undeliverable placement refunds. No recurring billing.

Once real eligible published products exist, verify `B07` live signed test-drive starts and implement/verify `B08` feedback completion and launch credits (`test_drives`, `launch_credits`). Activate the mandatory three-credit launch requirement only on **explicit owner approval** after confirming tier parity (proposed: Free and Premium exempt during founding, both gated afterward) and transition/grandfathering rules for confirmed founding-phase bookings.

### Phase D - directory execution pilot

Run this phase in parallel with the launch roadmap when its own identity and ownership dependencies are verified. Complete guide/data review (`B17`), private product binding and shared remote MCP authorization (`B18`), matching, approvals and bounded task claims (`B19`), and owner-action, evidence and reconciliation controls (`B21`–`B22`). Then test the customer's supported assistant against ten relevant, authorized real destinations (`B20`). Use mocks before external writes to exercise recovery and permission boundaries. Mocks do not establish live submission coverage.

### Phase E - paid Starter

Implement campaign-specific checkout and verified fulfillment (`B23`) after the authorized pilot. Reuse safe provider plumbing where available. Launch Premium checkout and launch milestones are independent. Expand to at least 30 relevant eligible tested destinations for the supported segment. Track human-only handoffs separately from verified automated coverage. Before public Starter sale (`B24`), verify client compatibility, account-bound entitlement, quota, fit, private tracking, support and published fees/access/refund terms. The approved $29 Starter is displayed as coming soon.

### Phase F - larger packages and operational polish

Release Growth/Complete only as supported relevant coverage is proven. Maintain stale-guide alerts, recovery, support, evidence review and privacy controls. Optional badges, editorial expansion and provider-backed tools follow demand. Never pad packages with irrelevant sites to reach a number.

### Phase G - marketplace pilot

Confirm buyer interest, add moderated sale listings, ownership review, private inquiries and abuse controls. Choose fees only after testing demand. Full acquisition contracts/escrow/transfer handling is a separate later project.

## 18. Checks before each release

- Public/private authorization and actual database grants/RLS are tested; no private Markdown leaks.
- Every paid offer has working fulfillment, released SKU, exact server price, delivery terms and refund path.
- First-free entitlement and launch credits cannot be consumed twice under concurrent requests.
- Test completion cannot succeed early, replayed, wrong-session, self-tested or for an ineligible target.
- Directory tests cover anonymous purchase denial, cross-account/product/campaign denial, private-product nonpublication, revoked or expired access, actual approved pilot forms, owner-action boundaries, duplicate prevention, ambiguous results, quota, pause/resume, stale guides and missing assistant capability.
- Marketplace labels distinguish reported metrics, ownership evidence and future financial verification.
- Keyboard, mobile, focus, reduced motion, failures and empty states work across the relevant page families.
- Fictional fixtures, unreviewed editorial placeholders and disconnected tools are excluded from production indexing. Metadata, canonical, structured data and Markdown reflect the same real public facts.
- Relevant lint/typecheck/unit/integration/build/browser checks pass. Report performed checks, not assumed coverage.

## 19. Open decisions to resolve before implementation reaches checkout

1. Confirm WEEKLY_LAUNCHES.md planning defaults (35 Free/10 Premium, 21 future weeks, 24-hour cutoff, 15-minute checkout hold), lifetime/refund terms and vote privacy/retention. No renewed Premium charge, paid rank or automatic relaunch.
2. Validate coverage and operating costs at the approved $29/$49/$79 directory prices. Select the campaign access and support period and exact partial-delivery remedy.
3. Confirm whether a voluntarily skipped fee/badge/login target is replaced within the same package and what happens when no relevant replacements remain. Never quietly count it as delivered.
4. Resolve the canonical public maker profile route (`/u/[handle]` target versus current `/founders/[handle]` preview route) and required redirects before `B12` replaces sample records.
5. Marketplace remains later: validate buyer demand, decide public/private financial fields and only then choose a listing fee. No success-fee promise now.

6. Confirm founding-phase credit exemption parity (Free and Premium exempt during founding, both gated afterward), exact owner-approved activation criteria for turning on mandatory credits, and transition/grandfathering behavior for existing confirmed founding-phase bookings.

This plan replaces the manual-directory and farm-game directions. It does not assert that pending commercial decisions are approved, that any current preview purchase works, or that every page should be exposed/indexed before its data and workflow are ready.
