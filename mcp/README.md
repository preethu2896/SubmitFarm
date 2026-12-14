# SubmitFarm directory MCP

> Workflow alignment: 4 December 2026. Follow the [end-to-end plan](../END_TO_END_PLAN.md) and [PRD](../PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Run from the project directory with `pnpm mcp:directories`. This is a local stdio server; it is not a public unauthenticated HTTP endpoint.

## Existing prototype setup - not the target commercial onboarding

Build with `pnpm mcp:build`, then configure a local MCP host:

```json
{"mcpServers":{"submitfarm-directories":{"command":"node","args":["C:/Users/preet/OneDrive/Desktop/submitfarm/dist/mcp/server.js"],"env":{"SUBMITFARM_DATA_DIR":"C:/Users/preet/OneDrive/Desktop/submitfarm/.submitfarm"}}}}
```

1. Call `submitfarm_list_directories`.
2. Call `submitfarm_prepare_submission` with one destination and your approved product name, public HTTPS URL, contact email, tagline, description and category.
3. Review the returned destination and exact external fields with the owner.
4. Call `submitfarm_submit_approved` using the intent ID and review digest only after authorization.
5. Read `submitfarm_submission_status`. Submitted means acknowledged by the API, not independently verified public visibility.

CurlShip is the first working API adapter. Its [official API](https://curlship.com/openapi.json) documents `POST /api/submit` with URL and email. This implementation deliberately omits every paid tier and auction operation. Other directories return browser-required packets; they are not silently claimed as submitted. Use an authorized browser assistant to inspect and complete those forms. Hand off login, CAPTCHA, acceptance of terms and payment when required by that assistant's policies.

No live submission is made by tests. Tests inject a local mock transport and the stdio smoke check only lists tools and directories.

Local packets contain contact details. They are stored under `.submitfarm`, outside public routes and excluded from git. Unknown/attempting outcomes are not retried automatically; verify at the destination first. One process owns a file lock during state changes. A stale lock after a crash must be inspected before removal. Do not expose this stdio process as a remote multi-user endpoint.


## Target commercial workflow - planning update, 4 December 2026

This README describes the existing four-tool local prototype, not the finished paid product. See [END_TO_END_PLAN.md](../END_TO_END_PLAN.md) and [PRD.md](../PRD.md) for the latest target: one prompt with a product URL, approved profile/targets, automatic browser/API submissions by the customer's assistant, owner-action checkpoints, persistent resume, private tracking and package entitlements. Planned campaign packages are $29/30, $49/60 and $79/100 for one product, with required MCP access included and no manual-service plan or second license charge. Campaign capacity, access and refund terms require validation before release.

Commercial server-enforced entitlement/quota, next-task planning/leases, browser outcome recording, owner-action resolution, synchronized dashboard and live reconciliation are not implemented yet. Current non-API packets do not execute browser forms. Browser access belongs to the connected assistant and must be tested in supported client setups. Account/login verification, fees, badges and new commitments require owner handling/authorization; no secret collection or silent paid tier. Unknown results remain unresolved rather than fake submitted/live status.
