# B19 directory matching and batch approval

**Approved scope · 15 December 2026.** The owner approved this plan at `316e79b`. See the [B19 build handoff](BUILD_PLAN.md#b19-directory-matching-and-private-review---15-december-2026) for implementation and verification status. Purchasing remains disabled and live submissions belong to the separately authorized B20 pilot.

## Customer workflow

1. Open a saved private campaign product and choose **Find matching directories**. Use its saved revision and selected package. Ask the owner only for missing facts that affect eligibility, such as product availability, platform or category. Contact details are collected later only when an approved destination requires them.
2. Show the matched directories and a reason for each recommendation. Each row shows the known fee, submission method, guide and evidence date, and any owner action. Show **Ready for batch review**, **Needs owner or verification**, and **Ineligible** with reasons. A known existing or pending listing shows **Already listed or pending**.
3. Let the owner remove directories and review the final product facts, approved asset links, named targets and exact permitted actions. Show the actual eligible count alongside the selected package ceiling. If only three destinations qualify, show three.
4. Record a single approval tied to that batch. The approval screen says what was approved and whether any action is available. During B19, approval prepares a private plan. The first assistant prompt can reference the approved plan and its status without including credentials, private links to assets, or instructions for external writes.

## Matching rules

Use the [public catalogue](DIRECTORY_CATALOG.md), [public guides](lib/directories/public-guides.ts), and verified [MCP registry](lib/directories/catalog.ts). The 134-directory catalogue is a discovery pool. A directory enters the ready batch only when the maintained guide and source evidence establish a current free intake, relevant eligibility, and a supported submission method with explicit permission. At initial rollout the maintained pilot guides constrain coverage. CurlShip is the sole live-tested adapter.

| Check | Proposed behavior |
| --- | --- |
| Product eligibility | Compare reviewed product facts against operator rules for category, product type, platform, availability, geography and any required assets. If a required fact is missing, show what needs review. |
| Fees and route | Require evidence of a free, currently accepting route. Show paid-only, closed, stale or unknown routes with reasons. A badge, owner login, verification or terms acceptance requires an explicit owner checkpoint. |
| Automation permission | Separate verified API/MCP or expressly permitted browser routes from draft assistance, owner-only, manual-only and unknown routes. An observed intake URL or working selector does not establish permission. |
| Duplicate evidence | Use stable directory IDs, approved aliases and shared intake relationships. Match both canonical product URL and confirmed domain or listing identity. Combine known campaign history with documented, permitted public listing checks where available. Treat an ambiguous lookup or unknown previous submission as needing reconciliation. Do not submit the same product through a shared intake twice. |
| Ordering | Rank verified category and audience fit first, then listing usefulness, evidence freshness and execution readiness. Use a stable directory ID to break ties. Directory authority is an optional secondary signal only if permitted under the data license. |
| Capacity | Cap the reviewed batch at the smaller of relevant eligible destinations and the selected package limit of 30, 60 or 100. Research listings, manual handoffs and unknown routes do not count as ready automated coverage. |

Use the verified Zipora CurlShip listing as a duplicate regression case. Its previous result is evidence of an existing listing for that product, and the prior approval covered that single submission.

The CurlShip preview uses the operator's public listing index without sending the saved website, contact or other product facts to CurlShip. It compares canonical hosts locally, including the `www` variant. A failed or unreadable index needs verification before batch approval. Later execution requires a fresh destination-specific duplicate check, including aliases or intake rules the catalogue may not expose. [CurlShip list contract](https://curlship.com/openapi.json)

## Approval and task boundaries

- Store an owner-scoped plan with the private product ID and revision, package, normalized website, reviewed facts, catalogue and rules versions, chosen destination IDs, evidence sources and dates, guide versions, and permitted action scope. Save an immutable snapshot and stable approval digest at approval. Private plans follow the same session and ownership boundaries as B18.
- Recheck owner access, product revision, named targets, permission, fee and guide versions at approval. An edit or material destination change requires a new review before affected tasks can proceed. Allow cancellation to block future claims. Keep approval separate from entitlement.
- Design and test the task claim contract with a local simulated executor. Select only a pending task on a current approved plan, atomically issue a time-limited lease and idempotency key, and enforce the configured claim limit on the server. Use separate lease and outcome states. A timeout after a possible external write becomes **Unknown** and needs reconciliation before retry. A dry run produces zero completed submissions.
- Keep the planned shared remote MCP service disabled for B19. B21 adds owner-action checkpoints and safe recovery. B22 adds private evidence, outcome tracking and quota accounting. B20 is the separately authorized live pilot. B23 covers purchase and entitlement activation.

## Implementation sequence after approval

1. **Eligibility data.** Map pilot guide facts to a small typed, source-backed policy record. Add human-readable skip reasons and explicit freshness requirements. Reuse the public catalogue and package registry and keep the evidence used for each match versioned.
2. **Match preview.** Add an authenticated, owner-scoped preview from the saved product workspace. Evaluate a deterministic set of rules on the server, keep missing facts explicit, and render the actual number of eligible targets and blockers.
3. **Batch review.** Add owner-only plan persistence and immutable approval snapshots. Present named targets and per-directory boundaries. Use a revision check to prevent a stale tab from approving edited facts. Prepare migration SQL for separate approval if new storage is needed.
4. **Task contract.** Add private claim and cancel invariants and exercise them with a simulated executor. Keep live external requests, hosted assistant access, checkout and third-party credential collection outside this implementation.

## Acceptance before handoff

- Test narrow and broad category matches, honest shortfalls and zero results, known duplicates, shared intake, unpublished but privately prepared products, stale guides, paid-only paths, unknown permission and missing product facts.
- Verify another account cannot list, approve, cancel or claim the owner's plans. Verify private output is excluded from public listings, search, Markdown and sitemaps.
- Test batch reordering, item removal, concurrent approvals, stale product and guide revisions, approval replay, cancellation, concurrent claims and ambiguous outcomes. Assert simulated runs make no external writes and consume no delivered quota.
- Confirm a saved product can enter this workflow without a public launch, and verify B18 private saving and the existing launch flow continue to work.
