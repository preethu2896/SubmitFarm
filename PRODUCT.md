> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

# SubmitFarm - Product

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Updated 5 December 2026. [PRD.md](PRD.md) defines scope and offers; [END_TO_END_PLAN.md](END_TO_END_PLAN.md) maps every journey and page.

## Users and purpose

Founders launch products, exchange feedback and automate directory distribution through their own browser-capable assistants. Buyers and sellers may use a later product-sale marketplace. The first product may choose Free or $15 once Premium, while later products require Premium. Lifetime Premium and assigned/chosen weekly launches are separate from unreleased $29/$49/$79 product-bound directory campaigns. All payments are one-time; no manual directory service or duplicate MCP license purchase.

## Brand personality

Direct, useful, welcoming. Product information and clear outcomes take priority over illustrations. Use a launch-feed interface inspired structurally by ProductsFarm, with original SubmitFarm content. The farm scene, planting/watering animations and Scout game are retired experiments. Internal growth enums remain compatible without defining the visual identity.

## Product principles

- One initial prompt starts directory planning and execution; customers do not work through a list of submission URLs.
- An approved assistant batch continues automatically; owner decisions pause at login, verification, fees, badges or new commitments.
- Distinguish a draft, a prepared packet, an acknowledged submission and a verified-live listing.
- Preserve shared product cards/table, independent ranking and public Markdown parity.
- Approval, three eligible feedback tests and correct launch entitlement are separate requirements; payment does not bypass tests.
- Private workspace, contact data, evidence, orders and later buyer messages stay private.
- No fabricated activity, financial verification, rankings, acceptance or revenue claims.

## Actual status

Local public interface with fictional catalog, browser drafts, practice surfaces and local MCP prototype. B02 core schema and permissions exist and are tested in hosted development. Live Clerk login, website DB wiring, uploads/moderation/exchange/publication/payments, commercial directory execution and marketplace are pending. App copy still needs an implementation pass to reflect this plan.

## Accessibility

Keyboard/touch support, visible focus, labelled forms, understandable errors, mobile reflow, readable contrast and reduced motion are required. See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).


## Weekly launch alignment - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for the target contract: first product Free or optional $15 once lifetime Premium; later products Premium required. Free receives earliest available Free week; Premium chooses an available Premium week. Initial configurable defaults are 35 Free/10 Premium seats, full future Monday-Sunday UTC weeks, next 21 weeks, 24-hour cutoff and 15-minute checkout holds. Record the first successful publication of either tier, with no banked second-product Free allowance.

Weekly votes, all-time votes and accepted feedback tests are different records/counters. Voting grants no launch credits and paid status never changes organic ordering. Reserve seat/credits transactionally, verify payment, activate at the week boundary and close results idempotently. Lifetime status survives weekly exposure; no renewed charge or automatic relaunch. Old $9/$29 advertising proposals are held. Current preview code does not implement these controls. Clerk supplies planned account/session identity; Supabase supplies planned database/storage with appropriate ownership/RLS.
