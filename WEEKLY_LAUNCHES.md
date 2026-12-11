> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

# SubmitFarm - Weekly Launch, Voting and Premium Plan

Updated 7 December 2026. Target specification, not an implemented feature. This supersedes earlier deferred-week-booking notes and temporary Premium interpretations in project docs, and incorporates the 7 December 2026 founding launch phase policy (mandatory three-credit requirement disabled during the initial founding phase and deferred until explicit owner activation). See [PRD.md](PRD.md), [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md), and [END_TO_END_PLAN.md](END_TO_END_PLAN.md). Directory campaigns remain independent purchases.

## Offer and first-product allowance

| Product | Available launch tier | Scheduling | Product status |
| --- | --- | --- | --- |
| First product | Free or $15 one-time Premium, owner chooses | Free assigned; Premium chooses available Premium week | Free page permanent; Premium status lifetime for that product |
| Each additional product | $15 one-time Premium required | Choose available Premium week | Lifetime Premium for that product |

$15 is the current proposed launch price, not a released checkout offer. Every launch requires completeness, moderation approval, account ownership/eligibility checks and weekly booking/activation. During the **founding launch phase** (covering at least the first launch week), the mandatory three-credit launch requirement is disabled (proposed: exempt both Free and Premium during the founding phase and require three eligible unused feedback-test credits from distinct other makers' products from both after explicit owner activation; pending owner confirmation). Once mandatory credits are activated by explicit owner approval, Premium cannot bypass that gate, buy votes, change organic order, change feedback allocation or certify quality.

Only the first product is eligible for Free. If the first product launches as Premium, the second product cannot use a banked free launch. Record first successful product publication regardless of payment tier. Draft/rejection/cancellation before publication does not consume first-publication eligibility; deleting a published product does not restore it. Initial pilot allows only one pending first-product booking per account until it publishes or is cancelled, preventing conflicting first-free/first-Premium reservations. Additional drafts remain allowed.

Lifetime means no renewal or expiry of the purchased Premium status for that product while its listing remains available and SubmitFarm operates, subject to moderation and the published terms. It is not unlimited product licences, an immortal listing immune to deletion, a guaranteed permanent homepage advertising slot or unlimited free relaunches. Material edits do not recharge but can trigger re-review. Ownership/entitlement transfers and relaunches remain deferred.

Premium benefits: selectable available launch week, access to the reserved Premium seat pool, persistent factual Premium status, and a labelled Sponsored presentation during its launch week in a separate paid area. These do not alter the shared organic board. After launch week, keep Premium status on the product; do not promise continuing homepage inventory. Permanent public product pages are available to both tiers. No purchased dofollow benefit or mandatory SubmitFarm badge.

The earlier $9 day spotlight and $29 week spotlight are held as optional future advertising offers, not prerequisites or bundled automatic charges. Define distinct inventory/value before offering them alongside Premium; never bill twice for the same included slot/window. Premium and directory packages are the current primary commerce plan.

## Week boundaries, capacity and visibility

- A launch week is Monday 00:00 UTC inclusive through the next Monday 00:00 UTC exclusive. Show the UTC interval and the customer's local equivalent. In India the interval starts Monday at 05:30 IST.
- Initial configurable planning capacity: 35 Free seats plus 10 Premium seats per week, 45 total. These are launch caps, not claimed demand, guaranteed traffic or production settings already deployed.
- Pools are separate. Free cannot take an unused Premium seat and Premium cannot displace an existing Free booking. Leave unused seats empty; any future admin capacity adjustment is explicit and audited, never sold as extra demand.
- Use the next 21 future full launch weeks as the initial Premium calendar. Do not admit new launches partway through the current week in the first release. Date selection means a week starting Monday, not an arbitrary daily launch time.
- Proposed booking/edit cutoff: 24 hours before the week starts. Only weeks still before their cutoff can accept bookings; show this clearly. Administrators cannot silently move paid bookings.
- A Free applicant receives the earliest future week with an available Free seat after all launch requirements are satisfied. No week picker. Display the assigned dates before confirmation; the owner can cancel instead of accepting. If all open-window Free seats are full, show a waitlist with no invented guaranteed date.
- A Premium applicant can pick any open Premium week in the booking window, including an earlier one than the Free queue if capacity exists. Premium does not guarantee the nearest week if its Premium seats are full.
- Public Upcoming shows only approved, eligible, confirmed bookings whose public announcement the owner has enabled. Non-announced bookings still consume capacity but reveal no private product identity. Public counters may expose only safe capacity aggregates.
- Product details are not published early just because a booking exists. If the owner opts into an Upcoming announcement, publish only the explicitly approved teaser and ensure its Markdown twin has the same limited data. Full product detail becomes public at activation. Drafts and private pending notes never leak.

## Booking workflow

1. URL -> review private product draft -> Clerk sign-in -> completeness/ownership checks.
2. Obtain moderation approval (and, once mandatory credits are activated post-founding, earn three eligible unused credits, in either order). Show calendar availability earlier if useful, but do not hold a real seat or charge until requirements are ready.
3. Server determines first-product tier options. First product chooses Free or Premium; later products see Premium only. Clearly show the one-time price and lifetime scope.
4. Founding Free: show the earliest Free week in Step 4. The maker clicks **Launch for free** once. A clean listing is approved and assigned the earliest eligible seat; a flagged listing goes to admin and gets a seat if approved and eligible. Approvals and claims are written in one transaction. Migration 011 stores founding Free claims separately from any future credit-backed flow. These claims require zero credits and include no payment.
5. Premium: choose an open Premium week. Atomically create a short seat, first-publication marker (if first product), entitlement and (post-activation only) credit checkout reservation, proposed 15 minutes, and an idempotent one-time order.
6. Verify payment using the provider webhook, not a browser return parameter. Grant product-bound Premium once and convert the reservation to confirmed booking atomically. Any reserved credits stay reserved until activation; they cannot be used by another listing.
7. Checkout cancellation/timeout releases unpaid reservations. A payment arriving after expiry must recheck the requested seat and eligibility: confirm only if the week is still in the future, its 24-hour booking cutoff has not passed, the seat remains available and all eligibility checks pass. A hold expires no later than the booking cutoff. Otherwise enter Needs reschedule with explicit owner choice of another available week or full pre-delivery refund; never overbook or silently choose a different paid week.
8. Dashboard shows booking interval, tier, readiness, public teaser choice, reschedule/cancel actions and receipt. Confirmation email/in-app notice follows actual confirmed state, not a client optimism flag.
9. A durable scheduled job at the week's start rechecks approval, active credit validity (skipping credit consumption for confirmed founding-phase bookings per the finalized transition rule), entitlement and booking. In one idempotent transaction publish the product, consume any reserved credits once, record first publication if applicable and activate the launch-week entry/Sponsored placement.
10. If re-review, abuse or missing eligibility blocks activation, show a truthful blocked state, resolve or offer a paid pre-delivery refund. Do not publish ineligible content, silently roll a customer into another week or charge again. Service-caused missed starts get explicit communication and rescheduling/refund remedies; do not give a partial week while claiming a full week.

Use database-enforced unique booking/product/week constraints, locked seat/credit allocation, one active booking per product, bounded checkout leases and an audit trail. Current-week rank must not depend on tier, booking pool or payment time.

The founding Free implementation uses Supabase Cron once a minute. It checks the PostgreSQL clock in UTC and accepts retries during the first five minutes of the booked week. It records the actual publication time. A booking missed beyond that recovery window releases its seat and lets the maker explicitly rebook. A listing with an eligibility issue stays private and needs review. After publication, the product appears on the current launch board and remains in All Products after its launch week. Hosted setup is documented in [Supabase setup](supabase/README.md).

## Rescheduling, cancellation and upgrading

| Situation | Target behavior |
| --- | --- |
| Free before cutoff wants another date | No manual date choice; cancel releases reservation and rejoining uses the then-current earliest Free week. Offer Premium for date selection, not a gate bypass |
| Free upgrades before launch | Pay $15 once; choose open Premium week; retain old Free booking until payment and new reservation are safely confirmed; atomically switch pools and release old seat. If original Free launch activates before delayed upgrade settlement, never confirm a second week: release new seat, ask owner to apply the payment as a post-launch lifetime tier upgrade without relaunch, or receive a full upgrade-payment refund. Do not silently substitute the changed deliverable. One product never activates twice |
| Premium reschedules before cutoff | Choose another available Premium week without another Premium charge. Move atomically; retain old seat if new booking fails. Rate-limit repeated seat holds |
| No paid seats available | Show actual full state and later weeks; no fake urgency, sold-out bypass or overselling |
| Cancellation before activation | Release seat and reserved credits/first-publication marker. Paid launch cancelled before any delivery: proposed full refund and revoke refunded Premium entitlement; publish final terms before sale |
| After cutoff but before activation | Disable routine self-service moves; support handles cancellation/exception consistently. Do not convert a nondelivered service into a delivered one merely because cutoff passed |
| Free product already launched upgrades | Grant lifetime Premium for that product after verified payment; do not create another launch week or reset votes. Original seat allocation remains unchanged. Prominently explain that launch-date selection is no longer usable for this completed booking |
| Premium product finishes launch week | End launch-week board participation/Sponsored window, retain public product page and Premium status, and archive weekly result |
| Product hidden or deleted | Withdraw public content as appropriate, stop future activation and reconcile refund/booking state; no automatic restoration of first-free eligibility after publication |
| Duplicate or late payment | One entitlement/booking only; reconcile/refund excess payment. Delayed webhook must not resurrect a cancelled order |

No relaunch button, recurring fee, automatic weekly rebilling or new week entitlement is implied by lifetime Premium. Decide relaunch policy separately before implementation.

## Voting, feedback and ranking are separate

The initial B11 release implements the weekly vote and archive. It ends vote changes at the UTC boundary and saves standings through a separate Supabase Cron job. All-time voting and staff correction workflows described below remain planned.

1. Voting requires an authenticated account. Reject own-product votes, unpublished/hidden/deleted products and restricted accounts. A published product whose launch week has ended remains eligible for all-time-only voting; ended weekly participation is not an inactive product. A vote is not a completed test, a launch credit, or proof of human attention.
2. One active upvote per account/product for the initial non-relaunch model. Within launch week it contributes to both weekly and all-time totals. The owner can retract their vote while that week is open; if recast it must still count only once.
3. At week close, freeze the weekly vote result and tie-break deterministically by actual activation time, then product ID. Payment, tier and booking priority do not influence rank. Moderation corrections produce an audited revised result rather than pretending a fraud correction never happened.
4. Later eligible first-time votes on the public product count toward all-time totals only. Normal user retraction after weekly closure must not rewrite the closed result; support exceptional privacy/abuse removal through audited aggregate policy. Final retention/privacy rules are required before release.
5. Weekly board uses valid weekly votes only. Most tested continues to use completed-test count, then publication time/ID. Needs feedback remains lower completed-test counts first with fair randomized ties. All-time vote discovery, if exposed, has its own clearly named sort. Never substitute one counter for another.
6. Feedback tests retain the signed session-bound single-use challenge, at least 15 server-measured seconds and required verdict. Once mandatory credits are activated by explicit owner approval after the founding phase, three eligible distinct-product credits become the publication gate for Free and Premium (proposed tier parity pending owner confirmation). There is no requirement to positively upvote a product to earn a feedback credit.
7. Growth stages continue to derive from accepted tests/publication, not votes, payment or Premium. No automatic vote/test completion by the directory assistant.
8. Server records/validates vote mutations and updates visible counts only after acceptance. Use unique constraints, rate limits, abuse reports and audit tools. No optimistic accepted vote totals or paid vote weighting.
9. Initial weekly launch feature includes board and archives, not automatic awards, newsletters or monthly prizes. Any future awards need separate eligibility, tie, fraud-correction and zero-vote policies.

## Required page changes when implementing

| Page | Target change |
| --- | --- |
| `/` | This week's organic voting board, interval/countdown and separate Sponsored area; discovery links retain Most tested/Needs feedback meanings |
| `/submit` | First-product Free/Premium choice, later-product Premium-only, readiness checklist, assigned week or Premium calendar, date confirmation and payment |
| `/pricing` | Explain $15 once/product lifetime status and weekly selection; distinguish product permanence from time-bounded board exposure |
| `/upcoming` | Consented public teasers for confirmed future bookings only; safe availability aggregates |
| `/weeks`, `/weeks/[week]` | Actual launch-week entries and closed weekly results; current sample archive remains labelled until replaced |
| `/products/[slug]` | Launch interval, weekly/all-time votes, accepted tests, Premium status and website action with distinct labels |
| `/products` | Cards/table show the same relevant tier, launch state and counters; no paid organic sort |
| `/dashboard/products/[id]` | Readiness, actual booking, reschedule/cancel, tier upgrade and public teaser consent |
| `/dashboard/orders` | One-time payment, product entitlement, booking fulfillment and refund state |
| `/rules`, `/faq`, `/how-it-works`, legal/refund notices | Explain first-product allowance, scheduling pools/cutoffs, voting/test distinctions, lifetime meaning and cancellation |
| `/admin/launch-weeks` (proposed) | Configure future capacity/cutoffs, inspect reservations, resolve blocked starts and audited exceptions |
| `/admin/votes` (proposed) | Reports, abuse review and audited corrections; cannot sell rank |

All public HTML/Markdown representations share safe data and state. Current previews, local drafts and sample votes must not be presented as live scheduling or voting. Clerk identity is the planned authentication source; Supabase supplies planned PostgreSQL/storage and authorization policies. None of these new trusted flows is implemented by editing docs.

## Build and acceptance checks

Build real accounts/drafts/assets/moderation first, then founding-phase eligibility, minimum Free booking/week schema, first-publication accounting, scheduled activation/closure, live public discovery/Markdown, and vote rules before any public Free launch release. Earlier backend publication checks may run only in a labelled private pilot. Next add one-time Premium payment/entitlement handling, tier calendar/upgrades and the remaining recovery/admin screens (`B14`–`B16`), then verify `B07` and implement/verify `B08` feedback completion/launch credits against real published products before explicitly activating mandatory credits. Archives must reflect actual closed weeks. Do not publicly ship an unscheduled flow contradicting the Free offer. Directory automation can be developed against its independent campaign model in parallel; it grants no votes or launch credits.

Test week boundaries/cutoffs in UTC and local display, 35/10 concurrent capacity, no pool stealing, short reservation expiry, delayed/duplicate webhooks, cancelled/late payments, credit reservation/consumption, first-Premium consuming first-product position, upgrade/reschedule races, missed activation, hidden products, private Upcoming teasers/Markdown, self/duplicate votes, retraction, week closure, all-time-only later votes, abuse corrections and payment-independent rank. Public paid booking requires working fulfillment/refunds and published terms.

## Remaining decisions

- Confirm or adjust the configurable 35 Free/10 Premium capacity, next-21-week horizon, 24-hour cutoff and 15-minute checkout hold after pilot usage. These are planning defaults, not deployed settings.
- Confirm founding-phase credit exemption parity (proposed: exempt both Free and Premium during founding phase and require three credits from both after activation), the explicit owner-approved threshold/criteria to activate mandatory credits, and the exact booking transition/grandfathering rule so confirmed founding-phase bookings remain valid when credits activate.
- Publish precise before/after-launch refund and service-failure terms, lifetime/service-continuity wording and reschedule limits before checkout.
- Set vote evidence/retention, account-deletion and abuse-correction policy before live voting. No promise of verified human voters.
- Relaunch/transfer policy, awards, extra spotlight inventory and directory campaign execution/support windows remain separate future decisions.


## Premium status versus publication redemption

Keep the lifetime product tier separate from the one-time publication booking/redemption record. Activation consumes the reserved publication right and any reserved credits (zero for founding-phase bookings; three once mandatory credits are active), not the ongoing Premium status. A paid product remains Premium after redemption/week closure, while a refunded order cannot grant it. Post-launch upgrade adds the ongoing tier without inventing a second unused launch right. New credits or lifetime status alone do not permit an automatic relaunch.

## ProductsFarm review boundary — 6 December 2026

See PRODUCTSFARM_WORKFLOW_REVIEW.md. Its current rules describe current-week/early-opening entries, three prelaunch upvotes, relaunches and a Free badge requirement. These observations do NOT replace our future-week/cutoff/hold contract, our server-enforced feedback model (mandatory three-credit gate suspended during the founding phase and activated later only on explicit owner approval), assigned Free versus selectable Premium dates, or no-mandatory-badge policy. Relaunches/awards remain deferred. Public weekly/all-time board switching and grouped upcoming/archive navigation are required presentation for our own contract.
