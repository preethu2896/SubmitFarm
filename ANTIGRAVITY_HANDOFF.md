> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

# Antigravity handoff — SubmitFarm

Updated 6 December 2026. Read AGENTS.md, DESIGN_SYSTEM.md, PRODUCTSFARM_WORKFLOW_REVIEW.md, BUILD_PLAN.md and latest BUILD_LOG.md first. Inspect the actual checkout; do not infer test success or authorization from historical notes.

## Latest owner instruction

Unfair.so is the DESIGN reference: visual style, typography hierarchy, blue/neutral colours, spacing, surfaces and components. ProductsFarm is the WORKFLOW reference: URL-first launch preparation, weekly boards, booking and product/dashboard journeys. The previous appearance-switch instruction was an assistant misunderstanding, explicitly corrected by the owner. Do not restyle the website to ProductsFarm. Keep blue Farm branding/actions and defer all pixel-font work. Current visual/workflow parity remains incomplete.

## Working state

Next.js 15, Clerk custom Google/email-CODE sign-in, Supabase. Native two-browser account separation verified; private draft save/list/full-refresh persistence verified on localhost:3000. Migration 004 account_drafts is already applied to hosted SubmitFarm-dev (lwhwmuykcrdgncjxjhvd). Do NOT replay migrations. Never print .env.local or session tokens.

B03 signed deletion-webhook delivery is deferred by agreement; no tunnel configured. B04 remains In progress: live edit/delete/import retry/conflicts and second-account draft access/cross-device acceptance remain. A clearly labelled private B04 verification draft was retained. No real product publication or checkout.

## How to run

Use pnpm dev and http://localhost:3000. Scripts bind localhost. Another port previously produced unauthenticated draft POSTs despite cached client sign-in. Do not relax auth/origin rules to work around a preview. Avoid concurrent Next processes sharing output; next.config.ts supports SUBMITFARM_BUILD_DIR for isolated checks. Inspect running processes before restarting them.

## Work sequence

Finish B04 acceptance and record evidence. Then B05 URL-first public metadata extraction/manual fallback/assets; B06 moderation; B07/B08 feedback; B09–B13 weekly booking/votes/live public catalog. Use Unfair styling throughout while following ProductsFarm-inspired workflows. Plan controlled page-by-page work and compare each dimension with its correct reference, preserving the working backend. Existing page shells do not make a launch flow live.

Preserve our three eligible feedback tests (not competitor upvotes), first-product Free/Premium rules, Free-assigned/Premium-selected dates, one-time payments, automated customer-assistant directory service, Markdown parity and no mandatory badges. Relaunch/awards/marketplace are deferred. Proposed campaign prices remain 39/30, 69/60, 99/100 USD, not the competitor manual offers.

## Verification and handoff

Run relevant tests, typecheck, lint and production build after changes; inspect desktop/mobile renders. Current visual review is incomplete. Log actual work and remaining tasks in BUILD_PLAN and BUILD_LOG after each unit. Do not deploy, migrate hosted access settings, send submissions or accept payments based on this handoff alone; honor the owner's authorized scope.
