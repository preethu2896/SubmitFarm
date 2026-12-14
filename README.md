> Current workflow authority (7 December 2026): [WORKFLOW_ALIGNMENT.md](WORKFLOW_ALIGNMENT.md) aligns the supplied ProductsFarm report with our actual state. ProductsFarm = workflow; Unfair.so = design. No portfolios: future buy/sell Marketplace replaces that planned area and is omitted initially. Maker profiles/Founders remain. This supersedes older conflicting workflow/status notes; it does not make planned features live.

> Owner clarification (6 December 2026): Unfair.so is the DESIGN reference (visual style, typography hierarchy, colours, spacing and components). ProductsFarm is the WORKFLOW reference (page jobs, launch steps, weekly discovery and dashboard journeys). Do not replace the Unfair design with ProductsFarm styling. Keep the blue Farm wordmark/actions; pixel-font work remains deferred. See DESIGN_SYSTEM.md and ANTIGRAVITY_HANDOFF.md.

# SubmitFarm

> Workflow alignment: 5 December 2026. Follow the [end-to-end plan](END_TO_END_PLAN.md) and [PRD](PRD.md) for current product requirements and proposed offers. Current implementation snapshots and historical verification in this document do not make planned features live.

Launch a product, exchange useful feedback, automate directory submissions through your own browser-capable assistant, and later optionally offer a product for sale.

## Status and sources of truth

Updated 5 December 2026. The current application is a public-interface preview with fictional product records, shared cards/table, public Markdown pages and browser-local drafts. The local stdio MCP supports reviewed API submission packets and one free CurlShip adapter; other directories require browser handoff. B02 core database schema/grants/RLS are applied and tested in hosted development. Clerk sign-in, website database wiring, Storage uploads, trusted exchange/moderation/publication, payments, commercial campaign execution and marketplace remain pending.

The documentation now describes the latest target plan. The application still shows some old manual-service offers/copy; a separate implementation pass must align UI, Markdown and types. No paid offers are live.

- [BUILD_PLAN.md](BUILD_PLAN.md): current implementation tracker, dependencies, acceptance checks and continuation prompt.
- [BUILD_LOG.md](BUILD_LOG.md): append-only actual build/check/handoff history.
- [supabase/README.md](supabase/README.md): B02 applied development schema, SQL Editor procedure and test boundaries.
- [END_TO_END_PLAN.md](END_TO_END_PLAN.md): complete journeys, every page family, permissions, states, revenue, operations and phases.
- [PRD.md](PRD.md): authoritative product scope and proposed offers.
- [REBUILD_COVERAGE.md](REBUILD_COVERAGE.md): actual frontend coverage and limits.
- [mcp/README.md](mcp/README.md): current local prototype setup, not the finished commercial workflow.

## Run locally

Requirements: Node.js 22.12+ and pnpm 11.6.0. From the repository root:

```bash
pnpm install
pnpm dev
```

Open http://127.0.0.1:3000. Optional settings are documented in `.env.example`; copy it to `.env.local` if you need a different canonical application URL. No credentials are needed for Phase 1.

```bash
pnpm lint
pnpm typecheck
pnpm test:run
pnpm test:db
pnpm build
pnpm start
```

`pnpm test:e2e` runs the browser smoke suite using a locally installed Playwright Chromium runtime. If it is missing, install it with `pnpm exec playwright install chromium --only-shell`. To reuse an existing Chromium installation, set `PLAYWRIGHT_EXECUTABLE_PATH` to its executable for the test process. The suite reuses a server on port 3000 or starts the development server itself. In a sandboxed agent session, the server and browser runner may need host-network permission to reach each other.

Preview indexing is disabled by default, the sitemap is empty, and fictional product pages are always marked noindex. Do not enable indexing for a real launch before replacing sample data and finalizing operator/support/legal details. Markdown responses carry canonical links to their HTML pages and a noindex header.

Useful routes: `/`, `/products`, `/products/margin`, `/categories`, `/how-it-works`, `/pricing`, `/submit`, and `/dashboard`. Use `/products/margin.md` or `Accept: text/markdown` to read the public text representation. Private `/dashboard.md` returns 404.

## Planned customer flows

Product launch: URL -> draft -> Clerk sign-in -> moderation and three eligible tests -> tier choice/eligibility -> assigned Free week or chosen available Premium week -> booking -> scheduled activation -> weekly votes/feedback. First product chooses Free or $15 one-time lifetime Premium; later products require Premium. Free receives an assigned week; Premium selects an available paid week. First Premium does not bank Free for a later product. Payment cannot bypass tests or change rank.

Directory campaign: URL -> one-time campaign purchase -> connect assistant -> approve product facts/list -> assistant fills and submits forms via browser/APIs -> owner-action pauses -> resume/track. No manual-service package and no separate duplicate MCP license purchase. First package release depends on tested directory coverage.

Marketplace later: ownership-reviewed sale listing -> private buyer inquiries. No acquisition checkout, contracts, escrow or success fee in the initial proposal.

## Proposed offers

| Offer | Working USD price | Status |
| --- | --- | --- |
| First product Free option | Free; owner may choose Premium instead | Assigned earliest available Free week; live workflow pending |
| Premium launch | $15 once/product | Optional for first, required later; lifetime status and available week selection; not released |
| Legacy day spotlight | $9 historical | Held as a future distinct advertising proposal |
| Directory Starter | $29 once/up to 30 | Coming soon, one product campaign |
| Directory Growth | $49 once/up to 60 | Coming soon, proven coverage required |
| Directory Complete | $79 once/up to 100 | Coming soon, proven coverage required |
| Marketplace | TBD | Later demand pilot |

All one-time; no automatic renewals. Old $69/35 and $129/75 manual offers are superseded in the target model. Hold the old $9/$29 extra spotlight proposals; lifetime Premium is the primary paid launch offer, with no duplicate exposure billing. Directory fees/customer AI usage are separate. Acknowledged submission is not acceptance or guaranteed live exposure. See the full plan for contracted quantity, eligibility, replacement/refund and access-window decisions.

## Build order

B01 baseline verification was authorized on 5 December 2026; see the live tracker for its latest status and next unit. Use [BUILD_PLAN.md](BUILD_PLAN.md) as the live queue and update it plus [BUILD_LOG.md](BUILD_LOG.md) after every authorized unit. Existing preview work is not completion of the live backend.


Specification -> trusted accounts/feedback/moderation -> weekly booking/voting and one-time lifetime Premium commerce -> tested directory execution pilot -> paid Starter -> larger proven packages -> marketplace pilot. Directory execution can be developed alongside backend work without pretending unfinished payment/account features exist.

## Technology and verification

Next.js 15 App Router, React, strict TypeScript and Tailwind are present. Clerk authentication plus Supabase PostgreSQL/Storage and Dodo integration remain planned. Default to server components; keep secrets and trusted mutations server-side. Actual commands are in package.json. See TESTING.md for historical verification versus planned acceptance tests.

## Documentation map

| Document | Purpose |
| --- | --- |
| [BUILD_PLAN.md](BUILD_PLAN.md) | Live queue, acceptance criteria, current handoff and continuation prompt |
| [BUILD_LOG.md](BUILD_LOG.md) | Dated implementation/check history |
| [END_TO_END_PLAN.md](END_TO_END_PLAN.md) | All workflows, page map, decisions and release gates |
| [PRD.md](PRD.md) | Scope and offers |
| [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) | Weekly seats, lifetime Premium, booking, voting and edge cases |
| [AGENTS.md](AGENTS.md) | Repository agent constraints |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Data/services/contracts and planned extensions |
| [NAMING_SYSTEM.md](NAMING_SYSTEM.md) | Names, metrics and proposed SKUs |
| [THE_GRAND_STRATEGY.md](THE_GRAND_STRATEGY.md) | Positioning, revenue and rollout |
| [PRODUCT.md](PRODUCT.md) | Product identity and principles |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Current visual/interaction direction |
| [SECURITY.md](SECURITY.md) | Required authorization/security controls |
| [TESTING.md](TESTING.md) | Performed checks and future acceptance |
| [CODE_STYLE.md](CODE_STYLE.md) | Engineering conventions |
| [FRONTEND_REFERENCES.md](FRONTEND_REFERENCES.md) | Historical visual research, not current implementation requirements |

Competitor folders and the old interaction demo remain historical references. They do not override our requirements or establish present-day competitor facts.


## Weekly launch alignment - 5 December 2026

See [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md) for the target contract: first product Free or optional $15 once lifetime Premium; later products Premium required. Free receives earliest available Free week; Premium chooses an available Premium week. Initial configurable defaults are 35 Free/10 Premium seats, full future Monday-Sunday UTC weeks, next 21 weeks, 24-hour cutoff and 15-minute checkout holds. Record the first successful publication of either tier, with no banked second-product Free allowance.

Weekly votes, all-time votes and accepted feedback tests are different records/counters. Voting grants no launch credits and paid status never changes organic ordering. Reserve seat/credits transactionally, verify payment, activate at the week boundary and close results idempotently. Lifetime status survives weekly exposure; no renewed charge or automatic relaunch. Old $9/$29 advertising proposals are held. Current preview code does not implement these controls. Clerk supplies planned account/session identity; Supabase supplies planned database/storage with appropriate ownership/RLS.
