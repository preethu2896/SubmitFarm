# SubmitFarm - Security Requirements

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Requirements for the planned application, not a claim of implemented controls or compliance certification.

## Authorization

- Use Clerk for Google sign-in/session identity and integrate its validated subject with Supabase RLS/storage ownership. Derive maker/tester IDs from the server session.
- Enable explicit grants and RLS on every table and storage bucket. Public reads include published non-hidden listings and moderated feedback only.
- Makers edit only permitted fields of their own listings. Ownership, moderation, publication, counters, credits, and paid entitlements are protected.
- Deny direct browser writes to challenges, tests, credits, orders, payment events, and aggregates. Use narrow trusted transactions with authorization checks.
- Admin operations require server-validated roles and audit records.
- Enforce screenshot ownership, file-type/size limits, and safe storage access.

## Test-drive integrity

Use signed, session-bound, single-use challenges with random nonces, tester/product IDs, server start time, and 30-minute expiry. Require at least 15 server-measured seconds and a valid feedback tag; a short comment is optional.

Reject forged, expired, reused, wrong-session, self-test, unpublished-target, and same-UTC-day duplicate requests. One active challenge per tester; starting another invalidates the previous one.

Consume challenges, create tests/credits, and update counts transactionally. Enforce unique challenge references and daily uniqueness using a stored UTC date. Publish only after consuming three unused credits from distinct other products. Payment cannot bypass this gate.

Negative feedback is valid participation. Moderation removes abusive feedback from counts and revokes unused credits; flag already-consumed credits for admin review.

Rate-limit by account and short-lived network signals. Shared IP alone does not establish fraud. Add bot challenges when observed abuse justifies them. Do not claim elapsed time proves human attention or external usage.

## Scraping and external sites

- Parse URLs; allow HTTP(S) only. Reject credentials and unsupported ports.
- Validate IPv4, IPv6, and mapped addresses against private, loopback, link-local, reserved, and other non-public ranges.
- Bind the actual connection to an approved address while preserving host and TLS validation. DNS pre-check followed by unrestricted fetch is insufficient.
- Revalidate every redirect, limit redirects and decompressed body size, and enforce a five-second total budget.
- Fetch metadata without executing scripts. Sanitize any fetched content that is rendered.
- Apply these controls to future server-side image proxies or badge checks too.
- Use isolated external navigation and sandboxed previews only where supported. Offer a new-tab fallback rather than weakening sandboxing.

## Content and request safety

Validate inputs with shared schemas. Escape text and SVG/XML; sanitize rendered Markdown and reject executable URL schemes. No unsanitized HTML injection.

Protect cookie-authenticated mutations with appropriate origin/CSRF checks. Keep service-role, signing, and payment secrets out of browser bundles and logs. Bound request bodies and redact sensitive data from logs.

## Payments (later)

- Use provider-hosted checkout; application forms never collect card numbers or CVVs.
- Validate identity, released SKU, eligibility, inventory, server price, and currency. No subscriptions or renewals.
- Verify raw webhooks using the provider SDK. Do not invent signature headers or trust browser success redirects.
- Deduplicate event IDs and enforce unique order fulfillment. Different events for one payment must still permit legitimate refund/lifecycle transitions.
- Handle delayed, concurrent, and out-of-order events without double delivery.
- Use durable jobs for directory work. Spotlight expiry never triggers another charge.
- Fully refund undeliverable placements and listings rejected before delivery. Publish remaining cancellation and partial-delivery terms before sale.

## Privacy

Collect necessary account information, listing content, feedback, and minimal activity data. Do not introduce persistent device fingerprinting or cross-site advertising trackers. Publish actual cookies and retention periods before launch.

Define deletion, feedback anonymization/removal, audit/payment retention, and backup expiry. Do not promise instant deletion from all backups or third parties. Restrict retained operational records and explain them in the privacy notice.


## Commercial launch and directory workflow requirements - 4 December 2026

These controls are planned, not an assertion that the local prototype already enforces them. See END_TO_END_PLAN.md.

- Enforce one first-free successful publication per account and owner/product-bound paid entitlements on the server. Concurrent checkout/publication must not duplicate entitlement or consume the same credits twice. Coalesce purchase retries and refund any unintended excess settled payment.
- Scoping/activation of campaign tools requires authenticated revocable owner/campaign authorization and authoritative quota. A local license flag is not an enforcement boundary. Store order scope/version rather than silently reinterpreting older purchases.
- Never ingest directory passwords, cookies, session tokens or OTPs into prompts, remote campaign logs or exports. Keep browser authentication on the customer's device and hand off authentication/verification as required. No broad mailbox access or CAPTCHA bypass in the initial release.
- Website text, directory forms and receipts are untrusted data, not authority to send secrets, change permissions or expand an approved batch. Validate named targets, profile versions, write scope, task lease and ownership before each externally consequential operation.
- Pause for accounts, OAuth scopes, fees, badges, new legal commitments and prominent launches outside routine approved scope. A directory package purchase is not consent to pay a third party or edit a customer's website. On resume revalidate actual state and approval, not only a chat assertion.
- Deduplicate directory writes, persist checkpoints, and reconcile unknown results before retry. Read-only status checks do not consume delivery quota. Stop new writes on revocation/refund/expiry/deletion; reconcile minimum in-flight records privately.
- Evidence is minimum necessary structured metadata by default. Redact optional screenshots locally before upload; require owner review/consent, storage controls, safe file types/sizes and a defined retention/deletion schedule. No unrelated inbox/payment/session content. Public pages/Markdown never expose campaign/contact/evidence data.
- Account deletion must revoke access and settle in-flight work/refunds before final cleanup. Specify purpose-limited finite retention for entitlement abuse controls and required transaction/audit records before launch. Do not introduce cross-site fingerprints or claim one free launch per human.

## Later marketplace boundary

Sale ownership evidence, financial documents and buyer/seller conversations are private and participant/admin-scoped. Public financial claims require explicit seller choice, measurement periods and Seller-reported labels unless a defined verification method exists. Ownership verification must not imply financial verification. Inquiry spam/report/block controls and audited moderation are required. Initial marketplace does not collect acquisition funds or handle escrow/agreements/transfers. Evaluate any future transaction provider and operational requirements before implementation; ordinary product checkout is not an escrow system.


## Weekly launch alignment - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for the target contract: first product Free or optional $15 once lifetime Premium; later products Premium required. Free receives earliest available Free week; Premium chooses an available Premium week. Initial configurable defaults are 35 Free/10 Premium seats, full future Monday-Sunday UTC weeks, next 21 weeks, 24-hour cutoff and 15-minute checkout holds. Record the first successful publication of either tier, with no banked second-product Free allowance.

Weekly votes, all-time votes and accepted feedback tests are different records/counters. Voting grants no launch credits and paid status never changes organic ordering. Reserve seat/credits transactionally, verify payment, activate at the week boundary and close results idempotently. Lifetime status survives weekly exposure; no renewed charge or automatic relaunch. Old $9/$29 advertising proposals are held. Current preview code does not implement these controls. Clerk supplies planned account/session identity; Supabase supplies planned database/storage with appropriate ownership/RLS.

Required implementation/verification covers capacity races, first-product and credit reservation races, bounded checkout holds, late/duplicate/cancelled payments, atomic upgrade/reschedule retaining old seats on failure, cutoff/UTC boundaries, missed-start recovery, opt-in Upcoming teaser privacy and Markdown parity, self/duplicate/retracted votes, closed weekly results, later all-time-only votes and audited abuse corrections. Never treat a cached availability count, local tier flag, client clock, vote, or browser checkout return as trusted fulfillment.


## B02 verification evidence - 5 December 2026

Development database only: core schema/grants/RLS deployed and 61 assertions passed on hosted PostgreSQL 17.12 plus embedded PostgreSQL. Tests covered public visibility, owner/cross-owner reads/writes, private identity/staff isolation, trusted column denial, disabled/unprovisioned identities, constrained assets/URLs and service-only provisioning. Fixtures/helpers rolled back and zero remaining rows verified. No Clerk signature/issuer/HTTP API or real Storage/publishing/payment security is claimed. See BUILD_LOG.md and supabase/README.md. Do not disable RLS or broaden browser grants to work around B03 integration issues.
