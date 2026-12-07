> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

# SubmitFarm - Names, Fields, and Enums

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Updated 5 December 2026. Requirements: PRD.md. Full journeys: END_TO_END_PLAN.md. Documented planned names are not automatically implemented runtime types or released checkout SKUs.

## Product language

Use Launch product, Product cards, Directory table, Test product, Submit feedback and View website. All products refers to our product catalog; Directories refers to external submission destinations. Directory campaign is an automated run for one product executed by the customer's assistant, not a manual service. MCP access is included with a purchased campaign, not sold a second time.

## Existing growth compatibility

| Display name | Existing enum | Rule |
| --- | --- | --- |
| Seed | `seed` | Unpublished draft/pending |
| Sprout | `sprout` | Published, 0-5 accepted tests |
| Crop | `crop` | 6-24 |
| Tree | `tree` | 25-74 |
| Golden Harvest | `golden_harvest` | 75+ |

Stages reflect participation, not sentiment, payment or quality. Keeping these enums does not require farm illustrations. Do not change existing persisted values without a migration.

## Metrics and actions

| UI label | Canonical name | Meaning |
| --- | --- | --- |
| Launch product | `submit_product` | Prepare a private draft |
| Test product | `test_drive` | Start a trusted session/open target |
| Submit feedback | `complete_test_drive` | Submit verdict for server validation |
| Completed test-drives | `completed_test_count` | Accepted non-invalidated completions |
| Website clicks | `outbound_click_count` | Recorded actions, not unique people |
| Launch credits | `launch_credits` | Unused eligible tests available for publication allocation |
| Sponsored | `sponsored` | Paid presentation separate from organic rank |
| Weekly votes | Proposed `weekly_vote_count` | Accepted votes attributed to a launch week; closed results frozen except audited corrections |
| All-time votes | Proposed `all_time_vote_count` | Accepted product votes, distinct from completed tests |
| Premium | Proposed product tier | Lifetime paid product status; not quality verification or renewed exposure |
| Delivered directory submissions | Proposed `delivered_submission_count` | Unique acknowledged submissions, not packets or guaranteed live listings |

Verdict tags remain `easy_onboarding`, `clear_value`, `pricing_needs_work`, `unclear_purpose`, `found_bug`. Comments optional. Do not equate timer seconds with human attention.

## Offer definitions and proposed identifiers

| Offer | Identifier | Proposed USD | Scope |
| --- | --- | --- | --- |
| First product Free option | No payment SKU; first-product position | $0 | Only first product, automatically assigned Free week; optional Premium instead |
| Premium launch | Proposed `premium_launch` | $15 once/product | First optionally paid, additional products required; lifetime status, available Premium week selection and launch-week Sponsored presentation |
| Day spotlight | Legacy planned `spotlight_day`, held | $9 old proposal | Distinct future advertising only, not current required release |
| Directory Starter | Planned `directory_starter`, requires changed scope/version | $39 | One product, up to 30 relevant acknowledged submissions |
| Directory Growth | Proposed `directory_growth` | $69 | Same automation, up to 60 |
| Directory Complete | Planned `directory_complete`, requires changed scope/version | $99 | Same automation, up to 100 |
| Week spotlight | Legacy planned `spotlight_week`, held | $29 old proposal | Distinct future advertising only; avoid Premium overlap |
| Marketplace | No selected SKU | TBD | Later sale-listing pilot |

The older $69/35 and $129/75 manual offers are superseded in the target model. Do not reinterpret historical orders under changed package scopes; snapshot amount/currency, offer version, quota and deliverables at checkout. No new SKU or runtime PaidSku edit until implementation/release review. Existing documentation examples of planned PaidSku values may lag this proposed model.

## Planned state vocabulary

- Product: draft, pending_review, approved, published, rejected, hidden.
- Test: active challenge, completed, expired, invalidated; accepted test and launch publication are distinct events.
- First-product position: unused, reserved, recorded on first successful publication of either tier. First Premium does not bank Free for a later product; deleting a published product does not reset it.
- Premium entitlement: product/owner-bound lifetime status while listing/service available, subject to moderation/terms; no renewal or unlimited relaunches.
- Launch booking: checkout_held, confirmed, activated, completed, expired, cancelled, blocked/needs_reschedule.
- Vote: unique account/product, active/retracted during open week; frozen weekly attribution, separate all-time aggregate and audited abuse corrections.
- Campaign: draft, awaiting_payment, active, running, paused, needs_owner, completed, partially_delivered, expired, cancelled, refunded.
- Directory task: planned, preparing, in_progress, needs_owner, unknown, submitted, pending_review, live, rejected, not_eligible, blocked, skipped, failed.
- Sale listing later: draft, pending_review, published, under_discussion, sold, withdrawn, hidden.

Campaign/task vocabulary is proposed for the commercial workflow. Existing local MCP statuses remain documented by its implementation until explicitly migrated. Submitted/pending consumes one delivery; live does not consume another. Unknown is unresolved, not success. Ownership checked, Seller-reported revenue and Verified revenue are different claims; only use the last after a defined verification implementation.

## Example copy

- Launch your product. Get useful feedback.
- Your first product can launch Free or Premium. Premium is $15 once per product and required for additional products.
- Approval and three eligible tests are required for every launch.
- Launch this product through my SubmitFarm directory campaign.
- Needs your action: sign in at this directory to continue.
- Submitted; awaiting directory review.
- Seller-reported revenue for the stated period. Asking price is not a verified valuation.


## Weekly naming contract - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md). Use Assigned launch week for Free; Choose launch week for Premium; Lifetime Premium for the product entitlement; Weekly votes, All-time votes and Completed test-drives as separate counters. Calendar starts Monday 00:00 UTC. Capacity defaults are planning values, not invented live scarcity. A reservation is not publication. A paid Premium status is not a guaranteed immediate slot. No award/verified-human claim follows from voting.
