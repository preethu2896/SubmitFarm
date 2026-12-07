> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

# ProductsFarm-based rebuild — coverage and limits

> Workflow alignment: 4 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Implementation snapshot: 2 December 2026. Planning note added 4 December: END_TO_END_PLAN.md and PRD.md define the new first-free/$15 additional-product direction, automated directory packages and later marketplace. These are not implemented by updating docs. Some current HTML/Markdown still describes old manual offers and requires a separate implementation pass.

Updated 2 December 2026. The live reference was inspected in the browser, including its navigation, home, directories, tools and submission page families. SubmitFarm uses its own copy, sample products, prices and three-test exchange rules. No competitor code, customer data, testimonials, ratings, brand assets, proprietary DR data or market statistics were copied.

## Implemented page families

| Family | SubmitFarm routes | Behavior |
| --- | --- | --- |
| Launch feed | `/`, `/products`, `/recent`, `/top` | Shared sample records, feed rows, cards/table, server filters, counters labelled sample |
| Product detail | `/products/[slug]` | Descriptions, features, activity, related listings, Markdown twins |
| Submit/account | `/submit`, `/dashboard`, `/login`, `/signin` | URL-to-draft prefill, local draft restore/delete, honest sign-in availability |
| Makers | `/portfolios`, `/portfolios/[slug]`, `/founders`, `/founders/[slug]` | Fictional profiles linked to their sample products |
| Discovery taxonomy | `/categories`, `/categories/[slug]`, `/c/[slug]`, `/tags`, `/tags/[slug]`, `/tech-stack`, `/tech-stack/web`, `/countries` | Shared categories, filters, aliases; unknown locations/stacks are not invented |
| Publication | `/upcoming`, `/weeks`, `/weeks/2026-48` | Empty upcoming state, explicit sample publication archive; no fake weekly timer |
| Directories | `/directories`, `/directories/[slug]`, `/submit-to-directories`, `/directory-submission` | Search/method/category filters, source links, local approved-brief preparation |
| MCP | `/mcp`, local `mcp/server.ts` | Four tested stdio tools; verified free CurlShip API adapter; browser-required packets elsewhere |
| Tools | `/tools`, twelve `/tools/[slug]` routes | Pasted-HTML inspection, comparison, keyword drafts, prompts, llms.txt draft, search preview; DR pages explicitly need a provider |
| Editorial | `/blog`, three `/blog/[slug]` guides, `/alternatives`, sixteen `/alternatives/[slug]` guides, `/research` and sample subreports | Original guidance and derived fixture counts; no invented competitor or market statistics |
| Existing public info | `/how-it-works`, `/rules`, `/faq`, `/about`, `/contact`, legal pages, `/pricing` | Original contracts and one-time proposed offers retained |

Public HTML pages support Markdown twins. Private dashboard paths, local notes, contact details and MCP submission records are not published. Sample product indexing remains disabled.

## Material limits

This is not a complete production copy of ProductsFarm. Live Supabase authentication/database/storage, moderation, the trusted test-drive exchange, actual publication, account analytics, and Dodo checkout are not connected. UI pages do not fake successful operations. No Supabase/Dodo credentials were provided. Domain-rating tools require a licensed data provider. Browser-based directory destinations need fresh eligibility/form/fee checks and may need owner handoff. No live directory submission was made in this build.

## Directory MCP

`pnpm mcp:build` produces `dist/mcp/server.js`. Use `mcp-config.example.json` to connect a local assistant. The server lists directories, prepares immutable review packets, submits approved packets via the fixed CurlShip free endpoint, and returns local outcomes. Only URL and email are sent to CurlShip, never a paid tier. Duplicate/ambiguous attempts are not automatically retried. Packets are private under `.submitfarm` and git-ignored. See `mcp/README.md` for setup and the actual workflow.


## New target plan - 5 December 2026

WEEKLY_LAUNCHES.md and PRD.md now specify optional first-product/required later-product $15 lifetime Premium, Free assigned versus Premium-chosen available launch weeks, separate weekly/all-time voting and launch-week Sponsored exposure. Clerk replaces the earlier Supabase Auth choice; Supabase remains database/storage. These are planning changes only: the current sample frontend, local drafts and MCP prototype do not provide live scheduling, votes, identity, billing or verified feedback. Extra old $9/$29 spotlight proposals are held, not new checkout offers.


## B02 database progress - 5 December 2026

Core database schema/grants/RLS now exists and passed the 61-assertion suite in hosted SubmitFarm-dev; see supabase/README.md and BUILD_LOG.md. This does not change the existing fictional catalog/local-draft frontend, create real login, enable uploads/publishing/payments, or turn browser packets into directory execution. Clerk application integration is next.
