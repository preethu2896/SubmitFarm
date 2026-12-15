# SubmitFarm - Build and Handoff Log

Append new dated entries after this introduction. Keep historical results intact; corrections should explain what changed rather than rewriting a past test as if it had been run. Current queue and next action: [BUILD_PLAN.md](BUILD_PLAN.md). Scope and weekly rules: [PRD.md](PRD.md), [WEEKLY_LAUNCHES.md](WEEKLY_LAUNCHES.md).

## 5 December 2026 - tracker initialized, planning only

- Authorization: user explicitly requested no implementation yet; plan how to build one unit at a time and maintain progress for other tools.
- Delivered: BUILD_PLAN.md with current-state inventory, B01-B27 dependency queue, acceptance conditions, required inputs, completion rules and continuation prompt; this append-only log; tracker links/update obligations in project entry documents.
- Current implementation evidence: public Next.js preview, local drafts, shared fictional catalog, Markdown handling, local MCP workflow and existing tests/scripts were inventoried. No `supabase/` migrations directory was found. Remote Clerk/Supabase/Dodo configuration and current Git baseline were not established.
- Not delivered: no new application code, dependency installation, database migration, service connection, real submission, payment flow or deployment. This is not a completed B01 implementation baseline check.
- Verification: local Python documentation audit passed across 62 project/research Markdown files with zero missing local links; queue check confirmed unique ordered B01-B27, 24 Pending, 3 Deferred and 0 new Done units. A separate reader review found no material authorization/status/dependency/handoff contradictions. These were documentation checks only. No application build, unit/browser tests or service integrations were rerun in this task. Historical checks elsewhere remain dated evidence, not a new pass.
- Remaining: all new B01-B24 units Pending; B25-B27 Deferred. Proposed prices/defaults/terms are not released offers.
- Next: wait for user instruction; recommend B01 to verify tooling/current implementation and identify safe configuration steps before editing.
- Running processes: none started by this planning task; any pre-existing preview/process has not been revalidated.

## Future entry format

For every authorized unit or interrupted attempt, append date, unit ID/status, authorized scope, behavior delivered, changed files/migrations, actual check commands/results, checks not run, known issues/inputs, verified commit or working-tree state, process/side-effect handoff and exact next unit. Use the full template in BUILD_PLAN.md when it helps. Never paste secrets.


## 5 December 2026 - B01 baseline verification started

- Authorized scope: user said "okay lets start" after B01 was identified as the recommended next unit; baseline checks and tracker updates. No remote project mutations or submissions.
- Actual tooling: Node v24.17.0, pnpm 11.6.0; existing node_modules, Next.js 15.5.29 build, pnpm lockfile and Playwright executable present. No Git repository detected, so no commit/uncommitted-change baseline can be reported.
- Configuration inventory: only .env.example found at project root, containing app URL/indexing settings; no local Clerk/Supabase/Dodo environment file. Those SDKs/integrations and supabase migrations are absent. No secret values were read or logged.
- Checks completed so far: pnpm lint passed; pnpm test:run passed (23 tests, 2 files); pnpm mcp:build passed; pnpm mcp:smoke passed with no external writes. Production build and subsequent type/browser checks not yet complete at this checkpoint.
- Local database tooling: Docker CLI installed but docker info cannot find Docker Desktop Linux engine pipe; engine unavailable. Supabase CLI and psql not found on PATH. No installation/start/remote DB action performed.
- B01 remains In progress until remaining checks are recorded.


## 5 December 2026 - B01 Done: existing baseline verified

- Authorized scope: B01 baseline verification and tracker/documentation updates. No application source changes, dependency installations, migrations, remote project operations, real payments or directory submissions.
- Versions: Node v24.17.0; pnpm 11.6.0; production Next build 15.5.29. Manifest pins React/React DOM 19.2.9, TypeScript 5.7.3, Playwright 1.58.2, MCP server/client 2.4.0. Dependencies were already installed; lockfile exists. No Git repository found, hence no verified commit or tracked working-tree diff.
- Passed commands: `pnpm lint`; `pnpm test:run` (23 tests in 2 files); `pnpm build` (160 static pages); `pnpm typecheck`; `pnpm mcp:build`; `pnpm mcp:smoke` (stdio tools/API discovery/invalid submission checks; no external writes).
- Browser verification: `pnpm start` followed by `$env:PLAYWRIGHT_EXECUTABLE_PATH='C:/Users/preet/AppData/Local/ms-playwright/chromium_headless_shell-1223/chrome-headless-shell-win64/chrome-headless-shell.exe'; pnpm test:e2e`. All 6 tests passed in 32.0 seconds against the production preview, covering shared product views/filtering, local drafts, Markdown/private boundaries, 320/375/768 layouts, directory brief preparation and page/tool/prefill behavior. Host-network execution was required for preview/browser verification. Default Playwright browser download was not attempted.
- Configuration inventory: root contains only .env.example with application URL/indexing settings. No local Clerk/Supabase/Dodo environment file, corresponding app integrations or Supabase migrations directory found. Remote account/project state is unknown, not asserted absent. No secret values were read or logged.
- Local database tooling result: Docker executable is installed, but `docker info --format '{{.ServerVersion}}'` failed because the Docker Desktop Linux engine pipe does not exist. Supabase CLI and psql are not on PATH. This is a B02 test prerequisite, not a failure of existing application tests. No Docker startup or tool installation was performed.
- Known current-state gaps: sample/preview public data, local drafts/practice screens, old manual-service and spotlight HTML/Markdown copy, no trusted launch/weekly/vote/payment implementation, and local MCP browser packets rather than full execution. Passing preview tests does not verify future DB RLS, Clerk, payments, booking/voting or real directory forms. Dependency audit and production security certification were not performed.
- Documentation changed: BUILD_PLAN.md, BUILD_LOG.md, AGENTS.md, PRD.md, END_TO_END_PLAN.md, README.md and TESTING.md reflect actual authorization/progress/evidence. Generated .next/dist/test-results artifacts may change from verification and are ignored by the project's ignore rules.
- Process handoff: production preview remains at http://127.0.0.1:3000, started in command session 61002. It is not a public deployment. No test/build process remains active. A new tool/session must revalidate server availability; command session IDs are not portable process guarantees.
- Next unit: B02 - versioned core Supabase schema, Clerk identity mapping, grants/RLS and real PostgreSQL permission tests. Pending authorization of that unit and a usable local test DB runtime for full verification. Remote migrations, real credentials, payments and external submissions are not authorized by this completed baseline.


## Hosted development database decision - after B01

- Owner chose hosted Supabase development instead of local Supabase/Docker. Suggested project name: submitfarm-dev; actual creation and connection not verified.
- B02 remains pending. Keep versioned migrations and real permission tests, targeting only the identified development project. Production remains separate. Docker is not a prerequisite for the chosen path.
- No remote database, account, schema or credential was accessed or changed by recording this decision. Configuration secrets must be supplied through local environment settings or an authorized secure connection, never this log/chat.


## 5 December 2026 - B02 Done: hosted schema and permissions verified

- Authorization: owner said "okay start" for B02, selected hosted SQL Editor, then explicitly confirmed "Apply migrations and run permission tests" for SubmitFarm-dev project `lwhwmuykcrdgncjxjhvd`. No other remote project was modified. The dashboard's default branch label is main/PRODUCTION, but the explicitly selected project itself is the owner's development project, not a separate production application project.
- Migration files: `supabase/migrations/202612050001_core_foundation.sql` and `202612050002_category_taxonomy.sql`. Created public profiles/products/categories/product_categories/product_assets plus private identities/staff_members, constraints/indexes, column grants, RLS policies and narrowly scoped policy helpers. Clerk text subjects map to private internal UUID identities. Service-only profile provisioning is idempotent and inaccessible to browser roles.
- Data boundaries: public profile fields only, no email/Clerk subject/staff role in public profile rows; published/non-sample/non-future products and approved assets are public; owners/staff have scoped review access. Browser cannot alter ownership, counters, status, timestamps or asset approval. Product URLs are shape-checked, not yet DNS/SSRF validated. No buckets/upload service, live Clerk login, launch gate mutation, order, votes or campaign schema is claimed.
- Seed: 20 categories generated from existing catalog taxonomy; no fictional product/maker/activity data inserted. Tests use temporary fixture data and roll back.
- Test tooling: pinned dev-only `@electric-sql/pglite` 0.6.1 installed; `pnpm test:db` added; `tests/database/core-permissions.test.ts` applies the same B02 SQL against embedded PostgreSQL with explicit Supabase role/auth.jwt() shims. No production imports of the test engine. `supabase/tests/b02_permissions.sql` contains 61 role/constraint assertions and final rollback; `b02_verify.sql` is a read-only postflight query.
- Local checks actually passed: targeted B02 Vitest run, then `pnpm test:run` (24 tests in 3 files), `pnpm lint`, `pnpm typecheck`. Full suite includes cross-owner isolation, protected mutation denial, public visibility, disabled/unprovisioned identities, service-only provisioning, asset/URL constraints and rollback verification. No B02 production build/e2e rerun because runtime pages were not changed; earlier B01 results remain dated.
- Hosted execution: native Chrome SQL Editor UI in the verified dev project, logged-in owner. Read-only preflight showed postgres user, no app_private schema and 0 public tables. Core migration succeeded, category migration succeeded, full rollback-only permission test returned "B02 permissions completed; all test fixtures/helpers rolled back." Final read-only checks: categories 20; products 0; profiles 0; identities 0; staff 0; temporary helpers 0; RLS-enabled target tables 7; authenticated identity-provision RPC access false; authenticated test-counter UPDATE privilege false; PostgreSQL version 17.12.
- SQL Editor caveat: files were applied manually, not through the Supabase CLI, so its migration-history UI may still say no migrations. Reconcile applied versions through the documented repair process if introducing the CLI; do not blindly rerun the core CREATE schema/table migration. Migration bodies are versioned locally. No secret values/keys were read or copied, and the Supabase dashboard account email was not stored in schema/docs.
- Browser recovery: restored the already-open minimized development-project window using the documented computer-use API; no browser session credentials or external API calls were used to bypass the UI. Permission-changing Run action was preceded by the required explicit owner confirmation. The editor's set-value behavior appended at first, so subsequent queries were explicitly select-all/replaced and line counts checked before Run; core SQL was not accidentally rerun.
- Files changed: package.json/pnpm-lock.yaml, migrations/tests/README under supabase, new database test, and progress/architecture/security/testing/status docs. Website remains the existing fixture/local-draft preview.
- Not verified: end-to-end Clerk token issuer/signature/PostgREST integration, real Storage policies/uploads, feedback publication gate, weekly booking/voting, payments or directory browser automation. These are later units, not missing B02 schema assertions.
- Next: B03 - configure a Clerk application/native Supabase third-party integration and implement sign-in/session/validated-subject access. Apply no new build unit solely because B02 is Done. SQL Editor remains on read-only post-apply results; no SQL request remains in flight. Pre-existing local production preview session 61002 remains listed but was not revalidated here. No Git repository/commit is available.

- B02 final local command verification: `pnpm test:db` passed (1 database suite); documentation audit passed across 63 Markdown files with zero missing local links. Test engine is dev-only and has no app/component/lib/MCP production imports. B03 remains Pending.

## 5 December 2026 - B03 local implementation; hosted verification pending

- Authorization: owner requested B03. Owner has signed into Clerk but did not yet confirm creation/configuration of a SubmitFarm application. Explained creating a Development application with Google sign-in; no secret values requested in chat or read from local environment.
- Pinned dependencies: @clerk/nextjs 7.12.0, @supabase/supabase-js 2.120.0 and server-only 0.0.1. Removed installer-added minimumReleaseAgeExclude exceptions; existing build approvals/PostCSS override retained.
- Implemented conditional ClerkProvider, path-routed sign-in/sign-up, safe return paths, server session checks, explicit public-name/handle bootstrap, scoped account read endpoint, real account/profile states and sign-out controls. Both Clerk keys absent retains honest local preview; partial configuration fails closed. Private account responses use no-store, public Markdown bypasses session processing, signup/signin have twins, private dashboard/auth completion remain excluded. Public catalog/products and local drafts remain fixtures/browser-local.
- Database client uses per-request native Clerk token and publishable key under RLS, without elevated read fallback. Server-only secret is restricted by code to verified profile provisioning and verified deletion events. Bootstrap requires same-origin JSON, strict input, verified session plus live Clerk user, bounded body, idempotent RPC and user-scoped readback. SDK verifies raw deletion webhook signatures; bounded input, error/retry responses, no raw payload logging.
- Added unapplied migration 202612050003_clerk_account_lifecycle.sql: private identity tombstones, own-context RPC, disabled identity checks, idempotent service-only deletion and provisioning with shared advisory locks. Prevents late bootstrap/retry from reviving a deleted identity. Access revocation is distinct from full content/data erasure. Local test found and fixed a PL/pgSQL ON CONFLICT parameter/column ambiguity before any hosted application.
- Added tests/auth.test.ts and rollback-only supabase/tests/b03_identity_lifecycle.sql, integrated with the existing embedded database test. Covers config failure modes, redirect/origin/body boundaries, private Markdown exclusion, native-token SQL context, metadata-role rejection, idempotent provision/delete, unmapped isolation and deletion-before-provision. Simulated claims do not verify actual Clerk issuer/signatures/PostgREST.
- Actual checks passed: pnpm test:run (30 tests in four files), pnpm typecheck, pnpm lint, pnpm build (156 static pages plus dynamic routes), pnpm test:e2e (six Chromium tests against fresh production preview, including responsive routes, local drafts and Markdown). No real Clerk login was simulated as success. Renaming the DB test description afterward did not change behavior. Existing production server 61002 stopped before build; new local production preview session 61908 remains running at 127.0.0.1:3000.
- Setup/handoff: AUTH_SETUP.md, .env.example, DOCS_INDEX.md, supabase/README.md and BUILD_PLAN.md updated. No hosted B03 migration, provider-security setting, credential, webhook endpoint or real account was created/changed. B02 applied migration history remains unchanged. No Git repository/commit available.
- Remaining for B03 Done: owner Clerk application, private local credentials, native Clerk/Supabase provider setup, action-time approval/application of migration 003 plus hosted rollback test, real two-account Google sign-in/session/return/sign-out/ownership tests, and genuine signed deletion webhook/retry/revocation verification. Keep B03 In progress; do not start B04 without completing dependencies/authorization.

## 5 December 2026 - B03 owner application verified

- Owner confirmed creating the Clerk application. Read-only dashboard inspection verified SubmitFarm Development, application app_3N3NIp5LhaACgqUQ5k1B5B8nHbb, instance ins_3N3NIo2PYgx8nrTQf5beK87IrF2, verified development domain calm-shad-8767.clerk.accounts.dev. No keys revealed/copied and no authentication settings changed.
- Opened Developer > Integrations and located the Supabase switch for the owner. Native Windows skill forbids changing in-app security/privacy settings; owner must enable the integration. Prior instructions treating confirmation alone as sufficient for that UI action were incomplete.
- Prepared .env.local only if absent, using the blank example; never overwrote/read existing local secrets. Await owner native integration and privately supplied local keys. B03 remains In progress.

- B03 follow-up: owner enabled the Clerk Supabase integration. Read-only Clerk setup page verified Status: Enabled for SubmitFarm Development and issuer https://calm-shad-8767.clerk.accounts.dev. Supabase-side third-party provider setup remains pending; no settings changed by the assistant.

- B03 credentials follow-up: owner reports Supabase third-party provider connected and Clerk keys added. Runtime environment presence/prefix check confirmed paired Clerk development keys without printing values. Supabase publishable/secret and webhook signing values remain absent. Stopped stale production session 61908 and started pnpm dev session 32077 to load new configuration. In-app browser navigation timed out before rendering sign-in; no successful live sign-in claimed.

## 5 December 2026 - B03 hosted migration applied

- Owner added Supabase keys; presence/prefix checks pass for both development Clerk keys, Supabase publishable/secret keys and expected project URL. No values logged. Clerk Backend API /v1/instance returned 200. Initial anonymous account RPC lookup returned PGRST202, confirming migration 003 absent before applying.
- Owner explicitly approved applying B03 migration and rollback-only test. Via identified SubmitFarm-dev SQL Editor, applied 202612050003_clerk_account_lifecycle.sql successfully, then ran the exact b03_identity_lifecycle.sql test with successful final assertion result. Read-only postflight: profiles 0, identities 0, blocks 0, temporary B03 helpers 0. No fixtures retained. SQL Editor migration-history caveat still applies.
- Local sign-in browser navigation timed out twice; real session/Google flow and PostgREST ownership still unverified. Webhook signing secret absent; real deletion delivery unverified. B03 remains In progress.

- Local preview recovery: restarted Next on hostname localhost (session 84443), matching configured app origin. Escalated local HTTP check returned 200 for /signin; in-app browser reload rendered the Clerk form with Continue with Google and email sign-in. Earlier 127.0.0.1 server produced localhost proxy resets. Real login remains pending owner interaction. No key values exposed.

## 5 December 2026 - B03 real-account verification and Markdown correction

- Owner completed Google sign-in and public profile setup, then requested checking the signed-in launch form. Observed real database-backed profile and dashboard through the user session; profile survives a hard reload. Authenticated /api/account returns ready with the own profile and isAdmin false. No emails, session tokens or secret keys were extracted. Browser returned to /submit afterward; no draft/product content was created or removed.
- Separate cookie-free local HTTP request /api/account returned 401 with Cache-Control private, no-store. This confirms missing-session rejection, not successful sign-out or two-account ownership isolation.
- Found runtime Markdown defect in development rewrites: request query path was lost and /products/margin.md and /dashboard/profile.md fell back to the public homepage with 200. No private profile was exposed. Forwarded the normalized target through a request header and made the public Markdown route consume it. Rechecked: /products/margin.md returns 200 and Margin content; /dashboard/profile.md returns 404. Direct API query paths already worked. Added two route regression tests.
- Removed obsolete sign-in-unavailable claims from draft form, dashboard and Markdown preview notices; launches remain browser-local and unpublished. Existing test expectation updated to the current factual preview text.
- Verification: all 32 tests across five files passed. Typecheck/lint status recorded below when complete. Prior production build/six-browser run predate this correction; not claimed as rerun. Development server session 84443 remains on localhost:3000, with owner signed in.
- B03 remains In progress: actual sign-out, second real account isolation and genuine signed deletion webhook delivery/replay/revocation are not yet verified; webhook signing configuration remains absent. Launch form still saves only local drafts; server product drafts/import belong to B04. Do not describe all features as live or B03 fully Done.
- Final verification for this correction: pnpm typecheck and pnpm lint both exited successfully; all 32 unit/database/route tests passed.

## 5 December 2026 - B03 sign-out verified

- Owner authorized continuing. Clicked the existing sign-out control in the owner session. Subsequent same-browser /api/account returns SIGN_IN_REQUIRED; private profile navigation redirects to sign-in. No profile/draft was deleted.
- Found generic dashboard-layout redirect dropped the requested resource path. Removed that duplicate redirect; each existing dashboard resource already calls accountForPage with its exact path and performs server-side session/profile authorization. Invalid configuration remains fail-closed in the layout. Future dashboard resources must call that helper before accessing private data.
- Second real account and webhook checks remain pending. Next owner action: sign in using a different email/account they control, choose a distinct public handle if prompted, then return control for isolation testing. Do not delete the primary owner account to test deletion.
- Confirmed in real browser that /dashboard/profile now redirects to /signin?returnTo=%2Fdashboard%2Fprofile. Typecheck passed after the layout correction.
- Lint also passed after the return-path correction; B03 remains In progress awaiting the second controlled account and signed webhook checks.

## 5 December 2026 - Custom Google sign-in design

- Owner requested replacing duplicate welcome/Clerk cards with SubmitFarm's own UI and Clerk backend, in the ProductsFarm style. This steers the pending second-account login test; no second login completed during this redesign.
- Read ProductsFarm public login with agent-reach/Jina: single heading, Google action, email-link option and account/legal note. Chosen SubmitFarm scope is the previously proposed Google-only main screen. Applied interface-design guidance, existing type/brand palette, one 410px card, 48px Google action, loading/error/focus states, small account/legal copy. No copied competitor assets or promotional claims.
- New components/auth/google-access.tsx uses Clerk Core 3 signIn.sso and safe return paths. New private /auth/callback and SsoCallback use HandleSSOCallback; verified sessions still pass through existing server-side profile setup. Additional verification/missing fields route to reserved /signin/verify and /signup/verify prebuilt UI, preserving a security fallback instead of hiding errors or bypassing requirements. No remote provider settings/keys changed.
- Observed custom single heading and enabled Google button in real browser after reload; visually checked desktop and 375px mobile and reset viewport. No nested Clerk card/development footer on the regular screen. No Google authentication dialog automated; new custom OAuth callback still needs a real user login to verify end to end. Previously verified login/sign-out apply to the earlier prebuilt flow and are not claimed as new-flow proof.
- Checks: lint and all 32 tests passed before final small type-import/CSS corrections; production build in progress. Initial typecheck identified a removed Metadata import, now restored. Add final build evidence below. Updated AUTH_SETUP and public Markdown account copy. B03 remains In progress (new OAuth recheck, second account and signed deletion webhook); B04 not started.
- Final custom-auth verification: pnpm build passed, including lint/type validation and new /auth/callback route (156 static pages plus dynamic routes). All 32 tests passed. New production preview session 56745 is running on localhost:3000; old development session 84443 was stopped before build. Real custom-flow login still needs the owner; do not mark B03 Done.
- After production restart, the existing in-app tab remained on a connection-error page and browser navigation was blocked on its internal data URL. Stopped automatic retries; no internal error-page or handshake data copied into repository. Independent localhost /signin HTTP check returned 200. Owner must reopen the clean sign-in URL and complete a real OAuth check; do not claim custom-flow login success.

## 5 December 2026 - Email sign-in and personalized Clerk templates

- Owner supplied reference screenshot and explicitly requested email login and personalized verification email. Added EmailAccess, email flow helper and private /auth/email-verify UI. Updated single-card layout to center brand/title, retain Google, add labelled email field/pink send-link button, and move legal note below card. No personal email persisted in URL/local storage, and no plaintext password/token accepted by our backend.
- Existing/new-account flow uses SDK email-link methods, only known missing-identifier errors permit sign-up. Send success is shown only after SDK acknowledgement; wait/finalize handles verified state, security fallback and safe destination. Invalid/expired/same-browser mismatch states are explicit. Resend UI cooldown plus Clerk rate limits. Added four boundary tests; all 36 tests and typecheck passed.
- Read official Clerk docs and live templates/config through authenticated Backend API/public Frontend API, without printing keys. Exact instance guard protects script. Live public email configuration: first_factors [email_code], verifications [email_code]; email links NOT enabled yet. Owner must change that authentication setting; assistant did not change it or send test email.
- Prepared reviewable email HTML and Revolvapp sources. First preview returned 422 because subject was missing; corrected preview payload, both returned 200. Applied requested branding to magic_link_sign_in and magic_link_sign_up via official API, retaining delivery by Clerk, required magic_link and existing sender settings; readback confirmed both. Backups stored under ignored .submitfarm/clerk-template-backups. No emails sent, no production template changed.
- Updated AUTH_SETUP and Markdown account copy. Production build/lint final status recorded below. B03 remains In progress: owner must enable email links, test real delivery/verification/new and existing users, and complete second-account/deletion-webhook checks. No B04 server drafts implemented by this change.
- Read-only native UI inspection located exact owner settings: Clerk Users > User & authentication > Email; unchecked Email verification link under Verify at sign-up and disabled Email verification link under Sign-in with email. Left the page open; asked owner to enable both, preserve existing code and same-browser options. No security switch clicked by assistant.
- Final email-login checks: pnpm build passed (including lint/type validation), separate pnpm lint passed, and all 36 unit/database/route tests passed. New production preview session 87350 is running on localhost:3000. Fresh in-app tab 3 resolved the old error-tab state; desktop and 375px mobile screenshots confirm the centered single-card Google/email form and legal note outside. Viewport reset; no mail request submitted.
- Owner reports enabling both email-link options; live configuration verification follows.
- Owner replied both email-link options enabled, but two subsequent public environment checks still reported no email_link in first_factors or verifications. Do not claim provider activation or delivery success. Native reinspection was interrupted by minimized window/user input, so stopped UI input rather than interfere. Exact next action is owner saving both email-link settings in the verified development instance, then recheck API and initiate an owner-controlled email request.


## 5 December — Unfair visual direction

User authorized site-wide restyling and design documentation. Inter and Instrument Serif installed pinned; shared palette migrated, productsfarm.css renamed interface.css, canonical theme.css added and imported last. Agent/design/reference/code-style docs updated. Exact That That New Pixel webfont requires an owner-supplied licensed asset. Browser review, build verification and legacy CSS consolidation remain pending. B03 authentication verification remains in progress; this design change does not complete B03.

## 6 December — redesign verification
36 tests passed across six files. Direct Next production build compiled and generated 156 pages, but its lint phase reported missing react-hooks plugin. Added pinned eslint-plugin-react-hooks 5.2.0; standalone lint then exposed missing @next/eslint-plugin-next. Lint remains blocked by dependency resolution; do not call this a clean build. Browser visual review remains pending. Next: repair Next ESLint plugin resolution, rerun lint/build and review desktop/mobile routes. Exact pixel font still requires licensed owner asset.


## 6 December — continued redesign repair
Installed pinned @next/eslint-plugin-next 15.5.29; standalone lint passes. Isolated production build with SUBMITFARM_BUILD_DIR=.next-review passes compilation, lint, types and generation of 156 pages. Added configurable distDir to prevent concurrent preview/build corruption, ignored review output, and added a browser review script that rejects non-2xx pages. Replaced stale pricing page tractor/manual offers with current proposed Free/Premium and automated campaign plans, purchases disabled. Updated visual authority notices in PRD, END_TO_END_PLAN, PRODUCT and REBUILD_COVERAGE. Browser attempts encountered generated-file collisions, then local connection timeouts; error screenshots are NOT visual acceptance evidence. Desktop/mobile review remains unverified. Exact pixel font needs licensed asset. 36-test result from earlier this session remains valid; no authentication behavior changed.


## 6 December — blue Farm wordmark

User requested blue Farm in navbar and footer. Updated canonical theme selector .brand-accent and .access-brand span to var(--green), #0033ff. Navbar/footer both use shared Logo, authentication uses matching span. Verified source wiring and token; no behavior changed. Browser review remains pending.

## 6 December — B03 configuration recheck
Read live Clerk public environment: HTTP 200; email first_factors and verifications both remain email_code only. Email links are not enabled in the configured instance despite prior owner report. Clerk and Supabase key presence verified without logging values. CLERK_WEBHOOK_SIGNING_SECRET absent; signed deletion delivery cannot yet be tested. No mail sent, remote settings changed or accounts deleted. B03 remains in progress.


## 6 December — email callback and blue templates
Owner supplied delivered-mail/error screenshots. Removed premature missing-verification failure; callback now invokes Clerk handleEmailLinkVerification when hook result is absent, retaining SDK-owned verification, safe return paths and security fallback. This is a proposed fix requiring a fresh owner-controlled live test, not proof of successful sign-in. Updated both email HTML/markup sources to #0033ff/neutral palette. Applied magic_link_sign_in and magic_link_sign_up templates to guarded development instance with backups and successful readback. Existing delivered messages retain old colours. No test email sent.


## 6 December — custom email fallback redirect correction
Owner screenshot showed Clerk prebuilt form. Cause: previous handleEmailLinkVerification redirectUrl explicitly targeted /signin/verify, which renders the security fallback even for an incomplete ordinary email attempt. Changed only that ordinary redirect to safe signInPath(target), our Google/email form. Successful verified completion still targets server account completion. Real session-task/security fallback remains intentional, not bypassed. This fixes wrong presentation; does not establish successful email authentication. Live new-link retest remains required.


## 6 December — switch to custom email codes
User requested codes after repeated email-link failures. Replaced ordinary custom email sending/wait flow with Clerk Core 3 emailCode.sendCode/verifyCode and signUp.verifications.sendEmailCode/verifyEmailCode. Custom six-digit input, resend cooldown, verified complete-only finalization and safe server completion retained. No remote authentication settings changed; live code delivery and completion require owner test. Magic-link routes remain for old messages but are no longer initiated by the ordinary form. B03 stays In progress.


## 6 December — code sign-in confirmed and form cleanup
Owner reports email-code sign-in worked. Hide email label/input after successful code send; retain resend action as quiet text control below verification. Updated inbox guidance. This confirms owner's code sign-in only, not all new/existing-account/isolation/webhook cases. B03 remains In progress.


## 6 December — account isolation evidence audit
Reviewed own-account GET and readAccount: server obtains validated Clerk session, uses token-scoped Supabase my_account_context, selects only its returned profile UUID, and never accepts a caller-supplied owner ID or falls back to service role. Re-ran auth and embedded B02/B03 policy suite. Two-account real browser sessions cannot currently be inspected with available browser tools; no cookies or session tokens extracted. User reports both accounts opened/tested. Real Clerk-to-PostgREST cross-owner verification remains unproven; do not conflate simulated JWT SQL checks with that acceptance criterion.


## 6 December — real two-browser account check
Recovered Windows UI access via official computer-use skill and @oai/sky in node_repl; inspected both existing Chrome profiles without extracting cookies/tokens. Both /api/account requests returned ready with different profile IDs/handles, each isAdmin false. In second browser, navigating /api/account?profileId=<first profile UUID> still returned second browser own profile; confirmed settled URL and response. This verifies real session separation and account API owner-override resistance, not direct PostgREST arbitrary-resource writes. Embedded cross-owner SQL tests separately pass. No accounts modified/deleted. Remaining B03 signed deletion webhook delivery is unconfigured; future B04 drafts require dedicated ownership checks.


## 6 December — B04 account drafts implementation

Added private account_drafts RLS table migration 202612060004, maker default from validated Clerk identity, owner-only policies, duplicate-import key, revision trigger and bounded JSON. Added token-scoped /api/account/drafts GET/POST/DELETE, strict product-fact validation, same-origin mutations and optimistic save/delete conflicts. No service-role writes, publication, credit changes or scraping. Account dashboard supports list/edit/delete/create and explicit browser import retaining local copy. Signed-in submission saves account drafts; guest preview stays local. Import retries reuse per-browser-draft UUID and never overwrite another account draft. Local typecheck and targeted lint pass; three boundary tests and embedded cross-owner/revision/anonymous tests pass. Hosted migration unattempted; build and live UI checks pending. B03 webhook remains pending by user agreement.

B04 hosted update: owner explicitly approved migration/test. Applied migration 004 through verified SubmitFarm-dev SQL Editor, success. Ran b04_drafts.sql (transaction ends rollback) after expected SQL warning confirmation; no SQL error, returned claim row. Final production build passed; one pre-existing unused variable warning removed afterward. Live browser CRUD/import acceptance still pending.

B04 final live attempt: newly built preview localhost:3100 loaded real signed-in account and private draft dashboard without error. Filled disposable verification draft through native UI and attempted save; UI returned account-save failure. No success claimed. Final HEAD table check after rollback was 200 with count 0. Cause of live save failure not yet established; preserve form text and investigate POST response/port origin before B04 completion. Hosted migration is applied: do NOT replay 004. Next: diagnose live POST then verify reload/edit/delete/import and cross-owner denial.

## 6 December — B04 live save corrected

Captured original POST as 401, with server reporting no verified session on the alternate localhost:3100 preview. Did not relax authentication/origin checks. Verified/restarted only this checkout Next processes on configured localhost:3000, updated pnpm dev/start to bind localhost consistently, and retried through the already signed-in native browser. POST /api/account/drafts returned 200; UI confirmed Draft saved to your account. Dashboard listed B04 private verification draft; full reload retained it. Test draft intentionally remains private, never published. Also fixed account form useEffect to skip reading browser-local draft (explicit import only). Removed temporary auth-state logs; DB failures log code only. Boundary/auth/embedded permission tests: 10 pass; typecheck and targeted lint pass. Existing B04 build passed before these fixes; latest fixes exercised in dev. Remaining B04 acceptance: live edit/delete, import retry/conflict, second-account draft access and cross-device restoration. B03 webhook remains deferred. Automatic approval review rejected broad user/session enumeration diagnostic; no token minted or account selected through that approach; script removed and used existing native session instead.

## 6 December — ProductsFarm public workflow review and documentation alignment

Reviewed public home/submit/rules/FAQ/catalog/upcoming/weeks/top/categories/founders/directories/offer/tools/SERP/compare/product/terms via web reader. Some results cached; login/dashboard/portfolios unavailable; no competitor account created, votes submitted, checkout or private transaction exercised. Jina reader produced no usable body. Created PRODUCTSFARM_WORKFLOW_REVIEW with sources, retrieval limits, page jobs, gap matrix and build sequence. Found public pricing conflict (offer 99/149/249 vs FAQ 59/99/199); preserved our own proposed automation prices. Updated AGENTS, PRD, END_TO_END_PLAN, ARCHITECTURE, DESIGN_SYSTEM, WEEKLY_LAUNCHES, BUILD_PLAN, FRONTEND_REFERENCES, DOCS_INDEX and historical research index. Corrected stale auth/draft implementation prose in core sources. No runtime files or database modified by this review. Existing feedback gate, Free assignment/Premium selection, no required badge, blue design and deferred relaunch/awards/marketplace remain. B04 completion and B03 webhook status unchanged.

## 6 December — actual website workflow comparison
Inspected homepage/submit/account-draft/auth/catalog routes, reference-page config and complete app/api inventory. Fresh browser verified home and URL-prefilled submit 200 and URL retention; local HTTP upcoming/pricing 200. Confirmed manual draft editor, fixture/test-count feed, empty upcoming and proposed-only pricing. No connected scrape/eligibility/booking/voting/publication/checkout flow. Updated workflow review with actual implementation gap; did not claim visual similarity implies behavior parity. No runtime files changed.


## 6 December — primary visual reference corrected for Antigravity

Owner explicitly states ProductsFarm is the main reference and current appearance does not match. Replaced canonical Unfair design instructions, added latest-direction notices to agent/spec/reference docs, updated workflow review and wrote ANTIGRAVITY_HANDOFF. Preserved blue Farm/actions, business constraints and accurate B03/B04 status. No runtime redesign or new test claim in this docs-only change.

## 6 December — owner clarification of reference roles

Owner explicitly corrected the preceding interpretation: DESIGN remains Unfair.so; ProductsFarm is workflow reference. Corrected canonical design/agent/spec notices, workflow review, build tracker and Antigravity handoff. Prior log entry is historical assistant misunderstanding, not current direction. Blue Farm/actions retained, pixel work deferred. No runtime code changed.


## 6 December — B04 edit/delete/import hardening and verification pass

- Inspected current files and running server on `http://localhost:3000` (existing `next/dist/server/lib/start-server.js` process PID 8684; no migrations replayed; `.env.local` kept private).
- Hardened B04 API and UI edge cases without altering Unfair.so visual direction or blue Farm branding:
  - `app/api/account/drafts/route.ts`: added `413 REQUEST_TOO_LARGE` handling for `BodyTooLarge` on `POST` and `DELETE`, added `415 JSON_REQUIRED` Content-Type guard on `DELETE`, and rejected mixed `id` + `importKey` payloads (`400 INVALID_DRAFT`).
  - `components/account-drafts.tsx`: validated UUID format on `submitfarm:draft-import-key:<savedAt>` before import, explicitly surfaced `alreadyImported`, `409 IMPORT_RETRY`, `400 INVALID_DRAFT`, `401 SIGN_IN_REQUIRED`, and `403 ORIGIN_REJECTED` states, avoided overwriting failed list reloads with false success banners, reloaded the draft list on `409` delete conflicts while keeping the conflict notice, and added an explicit `Delete browser copy` control alongside `Import browser draft to this account`.
  - `components/product-draft-form.tsx`: updated the privacy link text to `How account drafts work` when `account` mode is active.
  - `playwright.config.ts` & `tests/e2e/public-site.spec.ts`: aligned Playwright `baseURL` and `webServer.url` to `http://localhost:3000` (matching `pnpm dev --hostname localhost`) and updated the local-draft E2E test to pass cleanly when Clerk auth redirects `/dashboard` to `/signin?returnTo=%2Fdashboard`.
  - `tests/account-drafts.test.ts`: expanded from 3 schema checks to 9 unit/route boundary tests covering `GET`/`POST`/`DELETE`, revision increments, `409` stale/cross-owner conflicts, idempotent `importKey` retries (`alreadyImported: true`), `23505` -> `409 IMPORT_RETRY`, `403` cross-origin, `415` non-JSON, `413` oversized body, and `401` unauthenticated denial (with Clerk/Supabase mocked at the service boundary).
- Verification actually run after final code/test edits:
  - `pnpm typecheck` (`tsc --noEmit`): passed.
  - `pnpm lint` (`eslint .`): passed.
  - `pnpm test:run` (`vitest run`): 7 files, 45 tests passed (including `tests/database/core-permissions.test.ts` executing `b04_drafts.sql` in embedded PGlite).
  - Isolated production build (`SUBMITFARM_BUILD_DIR=.next-b04-verify pnpm build`): passed (156 routes compiled/generated; temporary `.next-b04-verify` directory and `tsconfig.json` include entry cleaned up afterward).
  - `pnpm test:e2e` (`PLAYWRIGHT_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"` against `http://localhost:3000`): 6/6 tests passed.
  - Live HTTP boundary checks on `http://localhost:3000/api/account/drafts`: `GET` unauthenticated -> `401 SIGN_IN_REQUIRED`; `POST` cross-origin -> `403 ORIGIN_REJECTED`; `DELETE` non-JSON -> `415 JSON_REQUIRED`.
- Remaining work / status:
  - B04 remains **In progress**. Live signed-in browser acceptance for edit/delete, 2-tab `409` revision conflicts, browser-import retry/conflict, second-account isolation against hosted PostgREST, and cross-device restoration requires interactive Clerk sign-in in a real browser (not automatable without user sign-in or token minting, which is disallowed).
  - B03 signed deletion-webhook delivery remains explicitly deferred.
- Exact next step:
  - Run live B04 acceptance on `http://localhost:3000` with two real Clerk accounts (and a fresh browser context for cross-device restore), verify edit/delete/import retry/409/isolation, mark B04 Done, and proceed to **B05** (safe URL metadata scraping and approved asset upload).
- UI contrast & spacing fix (`app/theme.css`, `components/account-drafts.tsx`): fixed low-contrast `.form-aside h2` (`#d3e1c8` inherited from `globals.css` → `#1a1a1a`), restored crisp `--line` borders and `--ink`/`--muted` colors on draft inputs/labels, and added spacing around `.account-drafts-back` and `.account-drafts-list`. Re-verified `pnpm typecheck`, `pnpm lint`, `pnpm test:run` (7 files / 45 tests), and `http://localhost:3000/submit` (200) after the edit.


## 6 December — B05 metadata scraping & draft asset upload implementation

- Kept **B04** paused at `In progress` and **B03** deletion-webhook delivery deferred per explicit owner instruction (`"lets start bo5 keep this b04 pause for now"`). No hosted migrations were replayed (`001–004`) or applied remotely (`005`); `.env.local` kept private.
- Implemented **B05** metadata scraping, URL-first launch entry, and private asset storage:
  - `lib/scraper/ssrf.ts`: zero-dependency IPv4/IPv6/IPv4-mapped CIDR blocklist (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`, `fc00::/7`, `fe80::/10`, `::1`, etc.), scheme/credential checks, `localhost`/`.local`/`.internal` block, and DNS lookup validation returning a pinned public IP.
  - `lib/scraper/extract.ts` & `lib/scraper/fetch.ts`: HTML entity decoding and `<title>`/`og:title`/`og:description`/`description`/`twitter:description`/icon/`og:image` extraction with `javascript:`/`data:` rejection, 5,000 ms total budget, max 4 redirects with SSRF re-validation per hop, IP-pinned `http`/`https` transport, 512 KB / `</head>` early-stop streaming, and HTML Content-Type enforcement.
  - `lib/scraper/rate-limit.ts` & `app/api/scrape/route.ts`: Node runtime `POST /api/scrape` enforcing same-origin (`403`), `application/json` (`415`), 4 KB body cap (`413`), and sliding-window rate limit (`429`), returning `{ title, tagline, description, favicon, ogImage }`.
  - `lib/assets/validate-image.ts` & `app/api/account/drafts/assets/route.ts`: magic-byte inspection (`PNG`, `JPEG`, `WebP`, `AVIF`), 5 MB max limit, deterministic `${profileId}/${draftId}/${assetId}.${ext}` paths (rejecting SVG/HTML/spoofed files), Clerk + `account_drafts` ownership verification via user-scoped RLS DB before service-role `storage.from('draft-assets')` upload/signed URL/delete with storage rollback on DB insert failure and graceful `503 ASSETS_NOT_CONFIGURED` until migration 005 is applied.
  - `supabase/migrations/202612060005_draft_assets.sql`, `supabase/tests/b05_draft_assets.sql`, and `types/auth-database.ts`: `public.draft_assets` table with owner-only `select`/`delete` RLS, path-prefix check constraint, and private `'draft-assets'` bucket (`public = false`, 5 MB, allowed MIME types). Verified locally in embedded PGlite (`tests/database/core-permissions.test.ts`).
  - `components/product-draft-form.tsx`, `components/draft-assets.tsx`, and `app/theme.css`: added URL-first `Fetch details` bar (with 8s client `AbortController` safeguard), `?url=` auto-scrape, `favicon`/`ogImage` preview strip, `?url=` preservation across `/signin?returnTo=/submit?url=...`, uninterrupted manual fallback, and private `DraftAssets` upload panel for saved account drafts while keeping Unfair.so styling and blue Farm accents.
  - `tests/scraper.test.ts` (7 tests), `tests/draft-assets.test.ts` (6 tests), `tests/e2e/public-site.spec.ts` (7 E2E tests including URL-first unsafe-URL verification and reliable hydration/viewport checks), and `eslint.config.mjs` (`.next*/**` ignore).
- Verification actually run after final code/test edits:
  - Restarted a stale wedged `next dev` process (`PID 8684`) cleanly on `http://localhost:3000`.
  - `pnpm typecheck` (`tsc --noEmit`): passed.
  - `pnpm lint` (`eslint .`): passed.
  - `pnpm test:run` (`vitest run`): 9 files, 58/58 tests passed (including `tests/scraper.test.ts` 7/7, `tests/draft-assets.test.ts` 6/6, `tests/account-drafts.test.ts` 9/9, and PGlite `tests/database/core-permissions.test.ts` executing `b05_draft_assets.sql`).
  - `$env:PLAYWRIGHT_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; pnpm test:e2e --reporter=list`: 7/7 tests passed (`5.2m`) against `http://localhost:3000`.
  - Isolated production build (`SUBMITFARM_BUILD_DIR=".next-b05-verify" pnpm build`): passed (156 routes built; `.next-b05-verify` removed and `tsconfig.json` restored).
  - Live HTTP verification on `http://localhost:3000`: `GET /submit` -> `200`, `POST /api/scrape` with `http://127.0.0.1:3000` -> `400 UNSAFE_URL`, `GET /api/account/drafts/assets` -> `401 SIGN_IN_REQUIRED`.
- Remaining work / status:
  - **B05** is **Implemented, verification pending**: `supabase/migrations/202612060005_draft_assets.sql` has not been applied to hosted `SubmitFarm-dev` (`lwhwmuykcrdgncjxjhvd`) yet (awaiting owner SQL Editor execution), and live signed-in image upload/delete + live external URL scrape in the browser remain to be verified against the hosted bucket.
  - **B04** remains **In progress** (paused awaiting interactive two-account/cross-device checks); **B03** deletion-webhook delivery remains deferred.
- Exact next step:
  - Apply ONLY `supabase/migrations/202612060005_draft_assets.sql` in the `SubmitFarm-dev` SQL Editor (never replay `001–004`), run live browser checks for URL autofill and signed-in draft asset upload/delete on `http://localhost:3000/submit` and `/dashboard`, and complete paused B04 two-account acceptance before marking B04/B05 Done and starting **B06** (moderation).

## 6 December — B05 live dev cache recovery & Node `autoSelectFamily` scraper lookup fix

- Diagnosed owner screenshot showing unstyled `/submit` (`Checking session...` stuck): `next dev` `.next` cache hit `InvariantError: Expected clientReferenceManifest to be defined`, causing `/_next/static/css/app/layout.css` and JS chunks to return `404`. Cleared `.next`, restarted `pnpm dev` cleanly on `http://localhost:3000`, and confirmed `/`, `/submit`, `/dashboard`, CSS, and all 8 `/submit` JS chunks returned `200`.
- Diagnosed owner screenshot showing `"Could not reach that website."` on `https://www.zipora.online` (`POST /api/scrape` `422` in `94ms`): Node 20+ Happy Eyeballs (`autoSelectFamily`) calls custom DNS `lookup` with `{ all: true }` and expects `[{ address, family }]`, so our original `cb(null, address, family)` threw `ERR_INVALID_IP_ADDRESS`.
- Fixed `lib/scraper/fetch.ts` by extracting `createPinnedLookup` (supporting both `{ all: true }` array callbacks and single-address callbacks) and added a unit test in `tests/scraper.test.ts`.
- Verification after the fix:
  - `pnpm typecheck`: passed.
  - `pnpm lint`: passed.
  - `pnpm test:run`: 9 files, 59/59 tests passed (`tests/scraper.test.ts` 8/8).
  - Live `POST http://localhost:3000/api/scrape` for `https://www.zipora.online`: returned `HTTP 200` with extracted `title` (`Zipora`), `description`, `favicon`, and `ogImage`.
  - Filtered Playwright E2E `-g "URL-first submit"`: 1/1 passed (`7.9s`).
- Remaining work / next step:
  - Owner confirmed migration `005` was added in Supabase; remaining live check is saving an account draft and uploading/deleting an image asset on `http://localhost:3000`, plus paused B04 two-account checks when ready.

## 6 December — B06 moderation, duplicate canonical URL guard, ownership transfer & product reports

- Kept **B04** (`In progress`) and **B05** (`Implemented, verification pending`) live browser checks paused per owner sequence; **B03** webhook delivery remains deferred. Migration `006` has NOT been applied remotely to `SubmitFarm-dev`.
- Implemented **B06**:
  - `supabase/migrations/202612060006_moderation_and_submissions.sql` & `supabase/tests/b06_moderation.sql`: added `products.canonical_url`, `products.source_draft_id`, partial unique active index `products_active_canonical_url_idx` (`pending_review`, `approved`, `published`, non-sample), `public.moderation_events` (owner + admin select only), `public.moderation_internal_notes` (admin-only RLS, isolated from makers and anon), `public.product_reports` (reporter + admin select, unique open-report constraint per product/reporter/reason, no self-resolution), and private `'product-assets'` Storage bucket setup. Verified locally in embedded PostgreSQL PGlite via `tests/database/core-permissions.test.ts`.
  - `lib/products/canonical-url.ts` & `lib/products/moderation.ts`: canonical host/path normalization (`www.` and default port/query/hash stripping), schema-safe slug generation and collision suffixing, Zod schemas for reports and admin moderation commands, and graceful `isMissingModerationSetup` fallback detection.
  - `app/api/account/submissions/route.ts`: lists signed-in maker's submitted `public.products` + assets + `moderation_events`; promotes saved `account_drafts` (+ copies attached `draft_assets` into `product-assets` / `public.product_assets`) or edits & resubmits `draft`/`rejected` products into `pending_review`; detects duplicate active canonical URLs (`409 DUPLICATE_URL` with minimal `{ id, name, canonicalUrl }` conflict summary and zero private maker leakage).
  - `app/api/reports/route.ts`: lets signed-in users file structured duplicate/ownership/spam/broken-link/misleading reports (`POST`) and view their own report statuses (`GET`).
  - `app/api/admin/moderation/route.ts`: server-enforced `account.isAdmin` gate (`401`/`403`) supporting queue filtering (`GET`) and audited `approve`, `reject`, `hide`, `restore`, `edit`, `asset_status`, `transfer_ownership`, and `resolve_report` actions (`POST`), writing `moderation_events` and optional admin-only `moderation_internal_notes`.
  - `components/account-drafts.tsx`, `app/dashboard/page.tsx`, `app/admin/page.tsx`, `components/admin/moderation-console.tsx`, `middleware.ts`, `lib/auth/navigation.ts`, `app/theme.css`, and `types/auth-database.ts`: added draft "Submit for review", duplicate conflict report panel, maker moderation status + "Edit & resubmit", staff `/admin` console, allowed `/admin` in `safeReturnPath`, excluded `/admin`, `/api/admin`, and `/api/reports` with `private, no-store` + `noindex`, and kept Unfair.so styling and blue Farm accents.
  - Added `tests/moderation.test.ts` (4 unit/route boundary tests), updated `tests/markdown-route.test.ts` (`/admin.md` 404), updated `tests/e2e/public-site.spec.ts` (8th E2E test for `/admin` + `/api/admin/moderation` + `/api/account/submissions` + `/api/reports` auth & Markdown exclusion), and set `timeout: 60_000` in `playwright.config.ts` to cover lazy dev compilation.
- Verification run after final code/test edits:
  - `pnpm typecheck` (`tsc --noEmit`): passed.
  - `pnpm lint` (`eslint .`): passed.
  - `pnpm test:run` (`vitest run`): 10 files, 63/63 tests passed (including PGlite `b06_moderation.sql` assertions and `tests/moderation.test.ts` 4/4).
  - `SUBMITFARM_BUILD_DIR=".next-b06-verify" pnpm build`: passed (157 routes built cleanly; temp artifacts and `tsconfig.json` include cleaned up).
  - `$env:PLAYWRIGHT_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"; pnpm test:e2e --reporter=list`: 8/8 Playwright Chromium tests passed (`5.1m`) against `http://localhost:3000`.
  - Live `http://localhost:3000` checks: `/admin.md` not found, `/admin` -> `307 /signin?returnTo=%2Fadmin`, `/api/admin/moderation` -> `SIGN_IN_REQUIRED` / cross-origin `ORIGIN_REJECTED`, `/api/account/submissions` -> `SIGN_IN_REQUIRED`, `/api/reports` -> `SIGN_IN_REQUIRED`.
- Remaining work / status:
  - **B06** is **Implemented, verification pending**: apply `202612060006_moderation_and_submissions.sql` in hosted `SubmitFarm-dev`, insert one test staff row into `app_private.staff_members`, and run live signed-in browser acceptance for draft submission, duplicate URL conflict + report, `/admin` moderation actions, and non-admin `403` denial.
  - **B05** (`Implemented, verification pending`) and **B04** (`In progress`) live browser checks remain open.
- Exact next step:
  - Apply `202612060006_moderation_and_submissions.sql` on `SubmitFarm-dev`, assign a test admin in `app_private.staff_members`, and run live browser acceptance for B04–B06 before starting **B07** (trusted test-drive start/challenge lifecycle).

## 6 December — B07 trusted test-drive start & signed challenge lifecycle

- Kept **B04** (`In progress`) and **B05**/**B06** (`Implemented, verification pending` after owner confirmed `006` + `/admin` working in dev); **B03** deletion-webhook delivery remains deferred. Migration `007` has NOT been applied remotely to `SubmitFarm-dev`.
- Implemented **B07**:
  - `supabase/migrations/202612060007_test_drive_challenges.sql` & `supabase/tests/b07_test_drives.sql`: added `public.test_challenges`, partial unique index `test_challenges_one_active_per_tester_idx` (enforcing one active session per tester), server 15-second/expiry/consumption constraints, column-level grants excluding `nonce_hash`, `challenge_signature`, and `clerk_session_id` from browser PostgREST reads, and transactional service-only RPC `public.issue_test_challenge` (advisory lock per tester, self-test rejection, published non-sample non-future target validation, B08 `test_drives` daily-UTC duplicate check when present, 5s clock-skew protection, and atomic invalidation of prior active sessions). Verified locally in embedded PostgreSQL PGlite via `tests/database/core-permissions.test.ts`.
  - `lib/test-drive/challenge.ts` & `lib/auth/account.ts`: exposed `sessionId` on `VerifiedSession`, added fail-closed server HMAC challenge generation/binding verification (`TEST_DRIVE_SIGNING_SECRET` / domain-separated server key fallback) and cookie parsing helpers (`sf_td_challenge`).
  - `app/api/test-drive/start/route.ts`, `middleware.ts`, & `types/auth-database.ts`: implemented canonical `POST /api/test-drive/start` returning `{ sessionId, targetUrl, minimumSeconds: 15, expiresAt, startedAt, minimumReadyAt, challengeToken }` with `HttpOnly` cookie and `private, no-store` / `noindex` guards; added `GET /api/test-drive/start` returning active countdown state and eligible published non-own targets.
  - `app/test-drive/page.tsx`, `components/test-drive/live-session.tsx`, `components/account-drafts.tsx`, `lib/markdown.ts`, & `app/theme.css`: added `/test-drive` live session launcher + countdown workspace, dashboard link (`Test other products`), and static public `/test-drive.md` Markdown documentation without exposing private sessions.
  - Added `tests/test-drive.test.ts` (3 cryptographic binding + route-contract tests), updated `tests/e2e/public-site.spec.ts` (9th E2E test verifying `/test-drive` auth redirect, `/api/test-drive/start` `401` denial, `/test-drive.md` `200`, and `/submit` hydration stability).
- Verification run:
  - `pnpm typecheck` (`tsc --noEmit`): passed after final edits.
  - `pnpm lint` (`eslint .`): passed after final edits.
  - `pnpm test:run` (`vitest run`): 11 files, 66/66 tests passed after final edits (including PGlite `b07_test_drives.sql` assertions and `tests/test-drive.test.ts` 3/3).
  - `pnpm test:e2e --reporter=list` (using Chrome on `http://localhost:3000`): 9/9 Playwright tests passed (`4.7m`) after final edits.
  - `SUBMITFARM_BUILD_DIR=".next-b07-verify" pnpm build`: passed (158 routes built cleanly before the final `tests/e2e/public-site.spec.ts` wait-strategy edit; temp dir cleaned and `tsconfig.json` restored).
  - Live `http://localhost:3000` checks after final edits: `GET /api/test-drive/start` -> `SIGN_IN_REQUIRED`, cross-origin `POST /api/test-drive/start` -> `ORIGIN_REJECTED`, `GET /test-drive` -> `307 /signin?returnTo=%2Ftest-drive`.
- Remaining work / status:
  - **B07** is **Implemented, verification pending**: apply `202612060007_test_drive_challenges.sql` in hosted `SubmitFarm-dev` and verify starting a live challenge + rejecting own/unpublished targets before implementing **B08** (`POST /api/test-drive/complete` & launch credits).
- Exact next step:
  - Apply ONLY `supabase/migrations/202612060007_test_drive_challenges.sql` in `SubmitFarm-dev`, verify live `/test-drive` behavior if ready, and start **B08** (feedback completion, launch credits, and abuse handling).


## 6 December 2026 — Audit repair pass (local; acceptance partial)

Owner authorized repairs after the Muse report. Verified `git show HEAD:supabase/migrations/202612060007_test_drive_challenges.sql` returns only `wha` at checkpoint `740f481`; this is a real committed defect, not a clone-only observation. Restored B07 schema/RLS/service-only issuance, serialized tester starts and eligibility guards; extended rollback SQL checks for service-role execution and disabled identities. Hosted migration 007 remains unapplied.

Changed directory/pricing HTML and Markdown to shared proposed automated offers in `lib/offers.ts`; corrected account/privacy/cookie/refund preview copy; added reported legacy URL redirects and Markdown aliases; replaced personal public MCP paths. Moved public interaction demo to `design/`. Consolidated six CSS imports into `app/theme.css`, removing 707 exact overridden declarations; removed hidden hero markup, restored blue accent and removed phantom pixel font name. See DESIGN_SYSTEM.md. Comprehensive visual acceptance remains outstanding.

Test-drive signing now requires dedicated `TEST_DRIVE_SIGNING_SECRET` (at least 32 characters), documented without a value in `.env.example`. Added safe Clerk provider-code UI diagnostics; no secrets, identifiers or raw error response displayed. This is not a confirmed fix for hosted sign-in. No email was sent, no account was created/deleted, no hosted setting/schema was changed, no publication/payment/directory submission occurred.

Actual checks:
- Initial migration restoration: installed Vitest runner, all 66 existing tests passed including embedded PostgreSQL.
- Final `node node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-file-parallelism --testTimeout=15000`: **11 files / 68 tests passed**, including extended SQL and new Markdown/auth diagnostics. Default 5-second runs under concurrent compile load timed out; a shorter signing test fixture was also corrected. No production timeout/security validation was relaxed.
- `node node_modules/typescript/bin/tsc --noEmit`: passed before the final small diagnostics/test additions; production build runs final type validation separately.
- `node node_modules/eslint/bin/eslint.js .`: passed after removing temporary diagnostic scripts from ignored `.submitfarm/` (initial lint found their CommonJS imports).
- First production build failed on a Windows-written non-UTF-8 directory page; normalized it and BUILD_PLAN.md to UTF-8. The subsequent isolated build compiled successfully; final build completion is recorded in the following entry when available.
- Browser probes (hosted and local) failed DNS/navigation timeouts; the local server did log homepage HTTP 200. No screenshot, responsive, E2E or hosted-login success is claimed. Native browser read confirmed existing email error and canonical footer links; no authentication action taken.

Handoff: `AUDIT_REPAIRS.md` lists implemented repairs, pending findings and limitations. BUILD_PLAN override supersedes its historical B07-ready/apply-now instructions. Finish production build and browser acceptance, review/publish local patch if authorized, capture actual hosted Clerk error codes, then obtain approval before applying migration 007. B03 deletion webhook deferred; B04–B07 live acceptance remains pending; B08 not started. Local changes are uncommitted and not pushed/deployed.


### Audit repair final local validation

Isolated `SUBMITFARM_BUILD_DIR=.next-audit node node_modules/next/dist/bin/next build` completed successfully (exit 0): compilation, lint/type validation, 161 static pages and build traces. Next temporarily added `.next-audit/types/**/*.ts` to tsconfig; removed that machine-specific generated include after verification. Production-browser navigation at 127.0.0.1:3002 also timed out at 30 seconds, so screenshots/E2E were not obtained. No further speculative login/provider changes were made. All 68 tests and build pass; hosted authentication, visual/browser acceptance and hosted migration remain open. Patch remains local/uncommitted; pushing main would publish through Vercel and needs owner approval for this repair patch.


### Owner-approved publishing — 6 December 2026

Owner approved pushing the audit repair patch and instructed automatic commit/push after future completed authorized changes, without repeated publishing questions. Recorded in AGENTS.md and current handoff. Existing local validation: 68 tests, lint and production build passed; browser/hosted login and migration application remain pending. Commit/push outcome is reported in the chat after remote verification.


## 7 December 2026 — Second audit: bounded workspace loading and focused UX repairs

Owner requested fixes with minimal repeated auditing and authorized automatic pushes. Found AccountDrafts awaited a Promise.all of drafts/submissions/reports, so an ancillary stalled request blocked drafts. Split optional requests from primary draft loading. Added `lib/workspace-request.ts` with uncached fetch and a 12-second AbortSignal deadline covering body parsing, error/empty states and retries. Optional submissions/reports failures are visible. This fixes a concrete loading coupling and recovery gap; hosted API/RLS success is not thereby proven.

LiveTestDriveWorkspace now bounds its state request, tracks loading/failure independently, hides misleading zero/empty content until successful loading, and offers retry for unavailable/unconfigured state. Setup copy explicitly says public maker pages are unavailable. Comparison scroll container is constrained/focusable with an accessible label; menu height/position constrained; heading tracking/word spacing relaxed. Did not claim a globally proven missing-space cause or bypass private profile publication policy.

Checks: `node node_modules/typescript/bin/tsc --noEmit` passed; targeted ESLint passed; full Vitest `--maxWorkers=1 --no-file-parallelism --testTimeout=15000` passed, 12 files/70 tests. Initial sandbox Vitest config loader hit Access denied, then the same suite passed outside sandbox. Added two workspace request tests for uncached bounded reads, HTTP errors, empty data and malformed JSON. No full production build or browser/live acceptance claimed for this pass. No dependency installation, hosted mutation, authentication action, email or directory submission. Next: deployed signed-in loading/empty/retry acceptance and 958px/mobile visual checks; migration 007 and signing-secret setup remain separate pending hosted actions.


## 7 December — Hosted B07 drift and corrective migration 008

Owner supplied SQL Editor evidence: table/RPC exist, but rollback permission test failed because a disabled tester was permitted. Supplied hosted function definition lacks the active-identity/tombstone guard. Added `202612070008_test_drive_active_identity.sql`: inject the missing guard into the existing RPC, preserve its other checks and table/data, reassert service-only execution; repeat application is safe. Hosted application is still pending. Do not replay 007.

Local embedded PostgreSQL test passed after deliberately removing the guard, applying 008 twice, and running all B07 permission assertions including disabled-tester denial. Command: installed Vitest runner for tests/database/core-permissions.test.ts (1 passed, no retained fixtures). No hosted changes were executed by the agent. Next owner step: run only migration 008 in SubmitFarm-dev, then rerun the entire rollback-only b07_test_drives.sql. Stop on any error. Live session-start acceptance remains pending.

Owner reports live draft create/list/refresh/edit/delete all working. Cross-account and browser-import acceptance remain pending.


7 December migration 008 retry: owner SQL Editor run stopped at the explicit format guard, with no change applied. Normalized stored CRLF to LF before matching the function body. Embedded regression now installs the unguarded function with CRLF, applies repair twice, and passes B07 permission assertions (1 database test passed). Owner must rollback any failed transaction, rerun the updated 008, then rerun the rollback-only B07 test. Hosted application and acceptance remain pending.


## 7 December — Owner-requested PDF/workflow documentation alignment only

Reviewed the full extracted text of the supplied 44-page ProductsFarm report and counted all 2,836 unique companion URLs. Did not claim fresh competitor transaction/visual verification. Created WORKFLOW_ALIGNMENT.md with evidence limits, route-family analysis, current-versus-target gap matrix, full founder/page/state/recovery contracts, existing business-rule differences, pending cold-start decision and complete-journey milestones. Owner explicitly replaces portfolios with later buy/sell Marketplace; omit it from initial navigation, retain separate maker profiles/Founders.

Updated canonical root specs, execution handoff and docs index to reference that authority; corrected END_TO_END_PLAN portfolio/profile mapping, outdated research interpretation, PRD draft verification and BUILD_PLAN apply-007 next action. Historical log and dated assertions remain history; newest canonical workflow/status supersedes them. Owner screenshots establish 008 application and hosted rollback-test success; no real signed test-drive start claimed. No application code, UI, database, dependency, hosted settings or public data changed. Documentation validation only: local link existence, route/rule consistency and git diff whitespace checks. No runtime tests necessary for this docs-only change. Automatic commit/push authorized.


## 7 December 2026 — Repository hygiene and obsolete portfolio removal

- Authorized scope: Task 1 (fix TypeScript and build hygiene), Task 2 (remove obsolete `/portfolios` exposure per `WORKFLOW_ALIGNMENT.md`), Task 3 (full regression suite), and tracker updates; no B08 implementation, no new migrations, no hosted mutations, no Marketplace placeholder.
- Root cause of `TS6053` failure: `tsconfig.json` still included historical `.next-b04-check/types/**/*.ts`, `.next-b04/types/**/*.ts`, and `.next-review/types/**/*.ts` entries (with `.next-audit`, `.next-b04`, `.next-b04-check`, `.next-review` left on disk and unexcluded from `**/*.ts`), and a running SubmitFarm `pnpm dev` / `next dev` process (`PID 28080` / `22984` / `11336` on port `3000`) concurrently reconciled `.next/types/` while `tsc --noEmit` ran, leaving `.next/types/validator.ts` referencing missing `.next/types/app/**` files.
- Task 1 changes: cleanly stopped only the confirmed SubmitFarm `next dev` processes (`11336`, `22984`, `28080`), removed disposable `.next`, `.next-audit`, `.next-b04`, `.next-b04-check`, `.next-review`, and `tsconfig.tsbuildinfo`; cleaned `tsconfig.json` to include `next-env.d.ts`, `**/*.ts`, `**/*.tsx`, and `.next/types/**/*.ts` while excluding `.next-*` and `.next-*/**`; updated `package.json` `"typecheck"` to `"next typegen && tsc --noEmit"` so route types regenerate deterministically before checking.
- Task 2 changes: removed `/portfolios` links from `components/site-shell.tsx` (`SiteHeader` desktop/mobile nav and `SiteFooter`), removed `portfolios` from `extraPages` in `lib/reference-pages.ts`, removed `portfolios` static params and routing from `app/[page]/[slug]/page.tsx`, `components/reference/index-page.tsx`, and `lib/reference-markdown.ts`. `/portfolios`, `/portfolios.md`, `/portfolios/[slug]`, and `/portfolios/[slug].md` now return HTTP `404`. Preserved `/founders`, `/founders/[slug]`, `/products/[slug]`, and all account/workspace routes; added no Marketplace route or placeholder.
- Test updates: added `/portfolios` exclusion and `/founders` preservation checks in `tests/catalog.test.ts`; updated `tests/e2e/public-site.spec.ts` to assert `404` on `/portfolios*` and `200` on `/founders` and `/founders/margin` (+ `.md`).
- Actual checks run and passed:
  - `pnpm typecheck` (`next typegen && tsc --noEmit`) from clean tree: passed (exit 0).
  - `pnpm lint` (`eslint .`): passed (exit 0).
  - `pnpm test:run` (`vitest run`): passed — 12 files, 71/71 tests (including embedded PGlite `tests/database/core-permissions.test.ts`).
  - `pnpm mcp:build` (`tsc -p tsconfig.mcp.json`): passed (exit 0).
  - `pnpm mcp:smoke` (`tsx mcp/smoke.ts`): passed (exit 0; stdio only, no external writes).
  - `pnpm build` (`next build`): passed (exit 0; 154 static pages generated, down from 161 after retiring the 7 `/portfolios*` static paths).
  - Post-build `pnpm typecheck`: passed (exit 0).
  - `PLAYWRIGHT_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" pnpm test:e2e --reporter=list`: passed — 9/9 Chromium tests against `http://localhost:3000` (4.6m).
- Unverified / remaining: local `.env.local` still lacks `TEST_DRIVE_SIGNING_SECRET` and `CLERK_WEBHOOK_SIGNING_SECRET` (secrets untouched); B03 email-code/webhook live checks, B04 cross-account/import/conflict live acceptance, B05 live Storage upload/delete, B06 live non-admin/moderation journey, and B07 real signed start remain pending hosted verification and cold-start target decision.
- Exact next step: confirm cold-start eligible-target policy (and set `TEST_DRIVE_SIGNING_SECRET` in `.env.local` if running local B07 tests), then complete live B04–B07 acceptance before authorizing B08.


## 7 December 2026 — Founding launch strategy and development plan alignment (docs only)

- Authorized scope: documentation and planning alignment only (`WORKFLOW_ALIGNMENT.md`, `PRD.md`, `WEEKLY_LAUNCHES.md`, `END_TO_END_PLAN.md`, `BUILD_PLAN.md`, and `BUILD_LOG.md`). No application code, database migrations, hosted settings, products, payments, or B08 implementation.
- Policy change recorded:
  - SubmitFarm resolves cold start through an initial **founding launch phase** (at least the first launch week) during which the mandatory three-credit launch requirement is disabled (`0` credits required), rather than using admin bootstrap listings, fictional products, fake engagement/credits/votes, or automatic publication upon moderation approval.
  - Completeness, admin moderation/approval, ownership/security checks, first-product Free/Premium rules, and weekly booking/Monday `00:00 UTC` scheduling/activation remain mandatory.
  - Existing `B07` signed test-drive challenge code is preserved, and `B08` completion/credit functionality remains in the roadmap.
  - Mandatory credit enforcement activates only after SubmitFarm has an adequate pool of real eligible published products and verified `B07`–`B08` functionality, with **explicit owner approval** (never automatically from completing week 1, first Premium payment, user count, or unapproved product thresholds).
  - Unresolved policy decisions kept explicitly open for owner confirmation: Free+Premium founding-phase credit exemption parity (proposed), exact credit-activation readiness criteria, and exact booking transition/grandfathering rules so confirmed founding-phase bookings remain valid when credits activate.
- Roadmap reorganization in `BUILD_PLAN.md`:
  - Preserved all `B01`–`B27` IDs and honest `B03`–`B07` statuses; reordered dependencies so `B09`–`B13` (founding eligibility, UTC scheduling/activation, real public discovery/Markdown, voting/dashboards) and `B14`–`B16` (Premium/Dodo/pilot hardening) precede Step 9 (`B07` live verification + `B08` feedback completion/credits) and Step 10 (owner-approved mandatory credit activation).
  - Documented required schema/API/UI/security decoupling (booking-time `required_credits` snapshot without requiring `B08` tables first, safe public approved-asset delivery for `B12`, durable UTC scheduler, server-authoritative founding-phase flag, and `approved` != `published` moderation boundary).
- `DESIGN_SYSTEM.md` left unchanged (noted minor workflow-summary wording on line 21 referencing the three-feedback-test gate, which remains SubmitFarm's product direction post-founding).
- Checks: documentation-only pass (local Markdown link check, contradiction grep across updated specs, and `git diff` review; no runtime code or tests modified).
- Exact next step: wait for owner authorization to complete outstanding `B03`–`B06` live acceptance, and confirm open founding-phase tier-parity and booking transition policies before `B09`/`B14`.


## 7 December 2026 — B03–B06 inspection, defect fixes, and local regression verification

- Authorized scope: B03–B06 verification and defect resolution, bounded by Task 6 (no hosted writes without explicit owner approval of test accounts/records/storage objects/cleanup plan, no migrations 001–008 replay or new migrations, no B07–B27 implementation, no product publication).
- Code & security defects found and fixed:
  - `lib/scraper/ssrf.ts`: blocked unsupported custom ports in `parseCandidateUrl` (per `SECURITY.md`) and blocked IPv4-compatible IPv6 (`::/96`), discard-only (`100::/64`), Teredo (`2001::/32`), and non-public 6to4 (`2002::/16`) addresses in `isPublicIpv6`.
  - `components/auth/email-access.tsx`: removed DOM `maxLength={6}` on OTP input and sliced `.slice(0, 6)` after stripping non-digits so pasting formatted 6-digit codes (e.g. `123 456`) does not lose the 6th digit.
  - `app/api/account/submissions/route.ts`: prevented creating duplicate `products` rows when resubmitting a `draftId` that already has a `rejected` or `draft` submission (`409 DRAFT_HAS_EXISTING_SUBMISSION`), checked `.error` on `product_categories` delete/insert during resubmission, and returned descriptive validation error copy on `400 INVALID_SUBMISSION`.
  - `components/account-drafts.tsx`: added the missing `Pricing model` selector and inline validation/error banner inside the `Edit & resubmit` form, rendered submitted product `assets` and their review statuses, and replaced `Submit for review` with `Edit & resubmit` on draft cards linked to a `rejected` or `draft` submission.
  - `app/api/admin/moderation/route.ts` & `types/auth-database.ts`: checked `.error` on `approvePendingAssets` and admin `edit` category updates, and cleared `source_draft_id: null` when transferring product ownership (`types/auth-database.ts` `products.Update` updated accordingly).
  - `components/admin/moderation-console.tsx`: added `loading` / `loadError` states with bounded 12s fetch and `Retry loading queue` button, added `role="tab"` + `aria-selected` on queue tabs, and split hidden-product `Restore` into explicit `Restore to review` (`pending_review`) and `Restore to approved` (`approved`) controls.
  - `components/product-draft-form.tsx`: added a quiet link to `/dashboard` when signed in (`account`) and a browser-local draft exists (without auto-loading or overwriting).
  - `app/theme.css`: added `min-width: 0` on `.dashboard-workspace>*`, `.moderation-console>*`, `.account-drafts-list>*` and `overflow-wrap: anywhere` on `.moderation-card` for 320px/375px overflow protection.
- Regression tests added:
  - `tests/scraper.test.ts`: assertions for `::127.0.0.1`, `::10.0.0.1`, `100::1`, `2001::1`, `2002:7f00:1::1`, public `2002:5db8:d822::1`, and custom port rejection (`:8443`, `:25`).
  - `tests/moderation.test.ts`: assertions for `409 DRAFT_HAS_EXISTING_SUBMISSION` on rejected-draft resubmission, `productId` `rejected -> pending_review` resubmission + audit event, and `source_draft_id: null` on `transfer_ownership`.
  - `tests/e2e/public-site.spec.ts`: added `/signin` and `/signup` to 320/375/768px zero-overflow assertions and verified `returnTo` preservation on `/submit` sign-in link.
- Actual local checks passed after all code/test edits:
  - `pnpm typecheck` (`next typegen && tsc --noEmit`): passed (exit 0).
  - `pnpm lint` (`eslint .`): passed (exit 0).
  - `pnpm test:run` (`vitest run`): 12 files, 72/72 tests passed (mocked routes + embedded PGlite SQL suite).
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed (exit 0; stdio only, zero external writes).
  - `pnpm build` (`next build`): passed (exit 0; 154 static pages).
  - Post-build `pnpm typecheck`: passed (exit 0).
  - `PLAYWRIGHT_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" pnpm test:e2e --reporter=list`: 9/9 Chromium tests passed (`6.3m`).
- Hosted operations performed: none (per Task 6, hosted writes and interactive OTP verification require explicit owner approval of exact test accounts, records, storage objects, and cleanup plan). `B03`–`B06` statuses remain unchanged (`In progress` / `Implemented, verification pending`) until hosted acceptance finishes.
- Exact next step: review and approve the hosted verification & cleanup plan (and run interactive Clerk Google/email-code OTP steps) to complete hosted `B03`–`B06` acceptance before starting `B09`.


## 7 December 2026 — Phase 1: Submission Workflow Foundation

- Authorized scope: Phase 1 Submission Workflow Foundation approved by the owner (`dda6352` baseline), refactoring `/submit` into a URL-only initial entry and four-step guided preparation wizard (`Website -> Product -> Details -> Launch`), renaming `One-line description` to `Tagline` (`120` chars), adding automatic browser recovery, explicit existing account-draft continuation without auto-opening a prior draft, and visible `Sign in` entry alongside `Launch` on desktop and mobile. No `B07`–`B27`, Phase 2 schema/booking/payment/credit/auto-publish work, hosted Supabase/Clerk/Vercel changes, or migrations `001`–`008` replay/additions.
- Implementation changes:
  - `lib/drafts.ts`: added `WIZARD_STATE_KEY`, `WIZARD_IMPORT_KEY`, `WizardStep`, `WizardInferredFields`, `WizardRecoveryState`, `normalizeInputUrl`, and `parseWizardRecoveryState` (`localStorage` stores preparation fields and safe step/inferred state only — no secrets, tokens, raw files, or signed URLs).
  - `components/product-draft-form.tsx` & `app/submit/page.tsx`: replaced the single-page `/submit` form with URL-only initial entry + four-step wizard (`1. Website`, `2. Product`, `3. Details`, `4. Launch`), guarded metadata extraction against stale responses and duplicate in-flight requests (`scrapeSeqRef`, `inFlightUrlRef`), renamed `One-line description` to `Tagline` (`maxLength={120}`, existing `tagline` field), preserved automatic browser recovery across refresh and `/signin?returnTo=...` redirects without silently creating/overwriting account drafts, exposed explicit `Save as account draft` / `Save changes to account draft` / `Submit for moderation review` actions in Step 4, added `aria-label="Category"` and `aria-label="Pricing model"` on Step 3 `<select>` controls, and loaded owned `account_drafts` in `app/submit/page.tsx` so signed-in makers see existing drafts to resume without auto-opening one.
  - `components/draft-assets.tsx`: added `mode?: 'all' | 'logo' | 'screenshots'` (`default 'all'`) to place logo upload on Step 1 and screenshots on Step 3 while retaining existing size/MIME/ownership validation.
  - `components/auth/account-controls.tsx`, `components/site-shell.tsx`, `app/theme.css`, `components/reference/launch-row.tsx`: made `Sign in` (`/signin`) immediately visible beside `Launch` for signed-out desktop visitors (removing the `<=1100px` hide rule and initial `"Checking session…"` replacement) and in the mobile navigation drawer; added responsive `.wizard-*` styles retaining Unfair.so (`#0033FF`) styling; relaxed home `LaunchUrlForm` input from `type="url"` to `type="text" inputMode="url"` so bare domains route cleanly to `/submit`.
- Documentation aligned (`WORKFLOW_ALIGNMENT.md`, `PRD.md`, `END_TO_END_PLAN.md`, `BUILD_PLAN.md`, `BUILD_LOG.md`). Noticeable remaining spec details flagged for later phases (e.g., tester-question field, founder dashboard redesign, weekly booking/activation) stay explicitly out of Phase 1.
- Regression tests added/updated:
  - `tests/submit-workflow.test.ts` (6 tests): `normalizeInputUrl`, `accountDraftData` 120-char `tagline` limit & non-duplication, `parseWizardRecoveryState` secret-free parsing, `SubmitPage` SSR verification (URL-first entry, owned draft cards shown without auto-opening, `?draft=` owned selection and unowned fallback), `SiteHeader` visible `Sign in` next to `Launch`, and `ProductDraftForm` SSR check confirming zero booking/payment/publish controls.
  - `tests/e2e/public-site.spec.ts`: end-to-end 4-step wizard walkthrough, invalid-URL handling, `Tagline` 120-char check, `Back`/`Continue` field preservation, reload recovery, `returnTo` across `/signin`, browser preparation clear, desktop `1024px` + mobile `375px` `Sign in` visibility, and `/submit?url=...` overflow checks.
- Actual local checks passed after all code, test, and doc edits:
  - `pnpm typecheck` (`next typegen && tsc --noEmit`): passed (exit 0).
  - `pnpm lint` (`eslint .`): passed (exit 0).
  - `pnpm test:run` (`vitest run`): 13 files, 78/78 tests passed (mocked routes, component SSR, and embedded PGlite SQL suite).
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed (exit 0; stdio only, zero external writes).
  - `pnpm build` (`next build`): passed (exit 0; 153 static pages).
  - Post-build `pnpm typecheck`: passed (exit 0).
  - `PLAYWRIGHT_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' pnpm test:e2e --reporter=list`: 9/9 Chromium tests passed (`6.9m`).
- Unverified / out of scope: live Vercel deployment verification (owner/Muse testing separately) and interactive/hosted `B03`–`B06` acceptance (`SubmitFarm-dev` multi-account, OTP, storage, moderation) remain pending; `B03`–`B06` statuses remain unchanged (`In progress` / `Implemented, verification pending`).
- Exact next step: review Phase 1 on Vercel preview via Muse, approve/execute hosted `B03`–`B06` acceptance when ready, and align Phase 2 requirements before starting `B09`.


## 8 December 2026 — Phase A: Global Design Foundation, Responsive Navigation & UI/UX Refinement

- Authorized scope: owner-approved Phase A frontend/design/navigation/responsive refinement (`604a4f7` baseline). No database schema, migrations (`001`–`008`), Supabase/Clerk/Vercel configurations, hosted data writes, authentication/moderation/credit/booking/payment/MCP logic, Portfolios, Marketplace, or unapproved `B12`/`B12+` implementations (`BUG-7`/`BUG-8` remain explicitly deferred).
- Code & stylesheet changes:
  - `app/theme.css` (consolidated into 16 sections, `4,642` lines / `79,410` bytes vs prior `822` lines / `115,119` bytes; `@media` conditions reduced from `11` to `5`; base duplicate selectors reduced from `144` to `5` benign shared rules; removed green `#a9d77b` text selection in favor of `#EBEFFF` / `#0033FF`; standardized radii `8px` controls/inputs, `12px` cards/panels, `999px` badges/pills; compacted desktop `60px` / mobile `58px` header and tightened hero/row vertical cadence so 2–3 desktop rows and 1–2 mobile rows appear above the fold; moved `.skip-link` reveal to `:focus-visible` with hidden pointer state at rest; removed `:first-child` active-pill false positive and `<360px` `.sign-in-link` hide rule; stacked `.wizard-topbar` below `<=640px` fixing `320px` tab clipping/overlap; constrained `.directory-list` / `.directory-search` / `.directory-options` with `minmax(0, 1fr)` and `<=359px` stacking to eliminate `320px`/`375px` horizontal overflow).
  - Deleted unimported legacy stylesheets: `app/discovery.css` (`19,843` bytes) and `app/home-farm.css` (`14,209` bytes).
  - `components/site-nav.tsx`, `components/site-shell.tsx`, `components/auth/account-controls.tsx`: replaced static server links and plain mobile `<details>` menu with pathname-aware navigation (`usePathname()`, `aria-current="page"`, `.is-section` for nested `/products/*` routes without highlighting `Launch board`), accessible `More` dropdown (`Escape`, outside pointer dismissal, focus return), always-visible mobile top-bar `Sign in`/`Dashboard` + `Launch` + toggle (`>=44×44px` down to `320px`), and accessible grouped mobile drawer (`role="dialog"`, `aria-modal="true"`, body scroll-lock, focus trap/restore, backdrop/Escape/navigation close, desktop breakpoint cleanup).
  - `app/page.tsx`, `app/pricing/page.tsx`, `components/reference/launch-row.tsx`, `components/reference/index-page.tsx`, `lib/content.ts`, `lib/markdown.ts`, `lib/reference-markdown.ts`: updated outdated three-test homepage, how-it-works, pricing, and Markdown twin copy to the owner-approved founding-phase copy (`"Launch your first product for free during our founding phase. Product approval is required, but feedback credits are not."` and Step 2 `"Prepare your product and submit it for review. During the founding phase, no feedback credits are required."`).
- Documentation updates:
  - `DESIGN_SYSTEM.md`, `END_TO_END_PLAN.md`, `BUILD_PLAN.md`, and `BUILD_LOG.md` updated with consolidated CSS metrics, typography/header/radius tokens, verification evidence, and deferred owner Decisions 7–9 (`/compare` pair picker and `/tags` attribute taxonomy under `B12`, honest `/tools` availability labels under `B12+`).
- Tests added & executed after code/test changes:
  - `tests/submit-workflow.test.ts`: pathname-aware active nav & nested route highlighting, mobile/desktop `Sign in` + `Launch` parity, zero retired `/portfolios` links, hidden closed drawer, and HTML/Markdown founding-phase copy alignment.
  - `tests/e2e/public-site.spec.ts`: `320–430px` mobile header visibility, drawer dialog/Escape/scroll-lock, active nav state, `More` dropdown Escape/focus return, resize scroll-lock cleanup, `320px` wizard tabs (`scrollWidth === clientWidth`, non-overlapping), skip-link visibility, and `/directories` + inner small-screen zero overflow.
  - `pnpm typecheck` & post-build `pnpm typecheck`: passed (exit 0).
  - `pnpm lint` (`eslint .`): passed (0 errors; 1 pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run` (`vitest run`): 13 files, `79/79` tests passed.
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed (exit 0; stdio only).
  - `pnpm build` (`next build`): passed (153 static pages).
  - `PLAYWRIGHT_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' pnpm test:e2e --reporter=list`: `10/10` Chromium tests passed (`5.6m`).
  - Fresh production-server Playwright verification (`audit-output/phase-a/verify-phase-a.mjs`, untracked): `48/48` unique routes returned HTTP `200`, `/portfolios` returned `404`, `0` overflow failures across `42` checks (`1920` down to `320`), `0` console/page errors, `2` complete rows (`3` partial) in desktop `1440×900` fold, `1` complete row (`2` partial) in mobile `390×844` fold, Markdown parity confirmed.
- Exact next step: owner visual review of Phase A on Vercel; then host/interactive `B03`–`B06` acceptance before `B09`.


## 8 December 2026 — Phase A Visual Acceptance Closure & B03–B06 Hosted Acceptance Preparation

- Authorized scope: documentation closure and `B03`–`B06` hosted acceptance preparation only (`b9777fe21048a5da46f0b2657a12cb777d5bdb22` baseline). Zero code, CSS, routes, tests, database schemas, RLS, migrations (`001`–`008`), Clerk/Vercel settings, hosted records, or deployments were changed.
- Phase A closure recorded across docs:
  - Phase A (`b9777fe21048a5da46f0b2657a12cb777d5bdb22`) closed locally verified (`pnpm typecheck`, `pnpm lint`, `pnpm test:run` `79/79`, `pnpm mcp:build` & `pnpm mcp:smoke`, `pnpm build` `153` static pages, post-build `pnpm typecheck`, `pnpm test:e2e --reporter=list` `10/10` Chromium tests, and fresh production Playwright verification across `48` routes & `42` viewport checks) and live runtime parity verified on `https://submit-farm.vercel.app/` at `1440×900`, `390×844`, and `320×568` (`exact Vercel deployed SHA unverified via API`; no physical mobile device testing or hosted authenticated acceptance performed).
  - Audit resolutions locked: `BUG-1`–`BUG-6` & `BUG-9` marked `Resolved`; `BUG-7` (`/tags` duplication) & `BUG-8` (`/compare` 2-product picker) marked `Deferred` (`B12`); `/tools` provider availability labels marked `Deferred` (`B12+`).
- Stale documentation corrections (without rewriting historical logs):
  - `WORKFLOW_ALIGNMENT.md`: refreshed verification checkpoint references from `b9fefc0` to `b9777fe` and preserved the unresolved canonical maker route (`/u/[handle]` vs `/founders/[handle]`), Phase 1 4-step wizard, founding-phase credit exemption, and explicit draft consent.
  - `PRODUCTSFARM_WORKFLOW_REVIEW.md`: preserved historical 6 Dec evidence verbatim and added an explicit 8 Dec supersession banner covering the founding-phase exemption, Phase 1 4-step wizard, Phase A responsive nav/exclusions, and `WORKFLOW_ALIGNMENT.md` authority.
  - `PRD.md`: replaced the stale claim that uploads, scraping, and moderation are unconnected with an accurate breakdown (`Implemented locally` vs `Previously observed working` vs `Hosted acceptance pending` vs `Not implemented`).
  - `END_TO_END_PLAN.md`: updated `/signin` & `/login` from *"Preview availability notice; no real sessions"* to real development Clerk auth status (pending email-code multi-account & deferred deletion-webhook acceptance), updated storage/account status, and preserved `/u/[handle]` vs `/founders/[handle]` as an open `B12` decision.
  - `BUILD_PLAN.md`: updated Current Handoff & step statuses; kept `B03`–`B06` (`In progress` / `Implemented, verification pending`) and `B09`+ (`Pending`/`Deferred`) incomplete; added explicit `B03`–`B06` hosted acceptance gate & cleanup rules.
- Prepared complete `B03`–`B06` acceptance matrix and ready-to-paste Muse browser acceptance prompt for owner review/approval.
- Exact next step: wait for owner approval of exact hosted test accounts/disposable records/cleanup before executing live `B03`–`B06` verification on `https://submit-farm.vercel.app/`, leaving `B09`+ untouched until `B03`–`B06` close.


## 9 December 2026 — Page 01: Homepage Implementation

- Authorized scope: owner-approved **Page 01: Homepage Implementation** (`/` and `/index.md`), preserving existing Phase A design/navigation, `/submit` wizard, `B03`–`B07` implementation, founding-phase rules, and non-homepage routes. No DB schema, migrations, Vercel/Clerk/Supabase settings, or hosted records were modified.
- Homepage implementation changes:
  - `lib/catalog.ts`: added `PopulatedCategory` and deterministic `getPopulatedCategories(list = products, limit = 6)` helper excluding zero-count categories.
  - `components/reference/launch-row.tsx`: updated `LaunchUrlForm` to generate unique per-instance IDs via React `useId()` (supporting independent hero and bottom CTA URL forms on `/`); consolidated `DirectoryPromoCard` (`Get discovered beyond SubmitFarm`, `Explore directories` -> `/directories`, `Directory MCP` -> `/mcp`); added `CompactCategoriesCard` (<=6 populated categories + `View all categories` -> `/categories`, honest empty state when zero); updated `DiscoveryFeed` to place mobile inline `.home-inline-promo` once immediately after the first 5 products (or end/empty state if fewer); updated `ReferenceBenefits` (`How it works` numbered `01`–`03` cards); added `WhyLaunchSection` (`Why launch on SubmitFarm?` with 4 benefit cards).
  - `app/page.tsx`: updated hero heading to `Launch your product.` (`#1A1A1A`) + `Get discovered.` (`#0033FF`), supporting copy (`Prepare your product page for launch and future discovery.`), two-column desktop layout with consolidated sidebar, and horizontal desktop / stacked mobile bottom CTA (`Your launch starts with a product URL.`).
  - `lib/markdown.ts`: updated `markdownFor('/')` (and `/today`) to preserve clean HTML-to-Markdown parity across hero, founding disclosure, sample products, directory promotion, compact categories, `01`–`03` How it works, `Why launch on SubmitFarm?`, and bottom CTA.
  - `app/theme.css`: scoped CSS rules for `.home-inline-promo`, `.rail-directory-promo`, `.directory-promo-card`, `.rail-categories-card`, `.how-step-*`, `.why-launch-*`, horizontal desktop / stacked mobile `.reference-closing`, and fixed mobile `.reference-rail` (`minmax(0, 1fr)` under `@media (max-width: 850px)`). Hidden `.home-inline-promo` on desktop (`display: none`) and `.rail-directory-promo` on mobile (`display: none`) produce `0` leaked focusable/AX controls.
  - Future dependencies documented in `BUILD_PLAN.md`: replacing sample catalog board with live weekly launch leaderboard (`B09`–`B12`) and adding previous-week winners sidebar card once `B11` weekly results exist (`B11`/`B12`). `B03`–`B06` (`In progress` / `Implemented, verification pending`) and `B09`+ (`Pending`/`Deferred`) statuses remain unchanged.
- Verification executed:
  - `pnpm typecheck`: passed.
  - `pnpm lint`: passed (`0` errors; `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`14` test files, `85/85` tests passed including 6 new tests in `tests/homepage.test.ts`).
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed (`exit 0`).
  - `pnpm build`: passed (`153` static pages generated cleanly), followed by post-build `pnpm typecheck` (`exit 0`).
  - `PLAYWRIGHT_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' pnpm test:e2e --reporter=list`: initial `next dev` run hit 60s timeout on test 8 (`/submit` `load` event) with `10/11` passing; re-ran full `11/11` Playwright E2E suite against the fresh production server (`next start`), passing `11/11` in `1.0m` (including `tests/e2e/public-site.spec.ts` Page 01 test).
  - Page 01 Playwright verification (`audit-output/page-01-homepage/verify-page-01.mjs`, untracked): `14/14` viewports (`1920×1080` down to `320×568`) passed with `0px` horizontal overflow; desktop `1440×900` (`scrollHeight: 2844`, before `3096`; `completeRowsInFold: 2`; `visiblePromos: 1`; `hiddenInlinePromoFocusable: 0`; `bottomCtaIsHorizontal: true`; `sidebarHeight: 841`); mobile `390×844` (`scrollHeight: 4869`; `completeRowsInFold: 2`; `visiblePromos: 1`; `promoAfterFifth: true`; `hiddenRailPromoFocusable: 0`; `bottomCtaIsStacked: true`); `/index.md` HTTP `200` (`text/markdown; charset=utf-8`) matching `Accept: text/markdown` identically. Evidence bundled locally in untracked `audit-output/page-01-homepage/`.
- Exact next step: owner visual/deployment review of Page 01 on `https://submit-farm.vercel.app/` after push; obtain owner approval before executing live hosted `B03`–`B06` acceptance or starting the next page/milestone.


## 9 December 2026 — Page 02: Product Submission & Launch Workflow

- Authorized scope: owner-approved **Page 02: Product Submission & Launch Workflow** (`/submit`, wizard, live preview, persistent bottom bar, extended product metadata persistence, moderation inspection, and versioned migration `009`), preserving `77b91cd` homepage (`/`), `B03` auth, `B05` SSRF/storage security, and founding-phase rules.
- Deployment-gate stop before push: hosted `SubmitFarm-dev` (`lwhwmuykcrdgncjxjhvd`) currently has migrations `001`–`008` applied, not `202612090009_page_02_product_metadata.sql`. Because pushing `009`-dependent submission/moderation queries to `origin/main` triggers auto-deployment on Vercel before the required DB columns exist on Supabase, Page 02 changes were verified completely locally and **held before commit/push** (`HEAD` remains `77b91cd8bd255c1a1d136df70344cd36a8d05233`) awaiting owner approval/application of migration `009`.
- Implementation & schema changes:
  - `supabase/migrations/202612090009_page_02_product_metadata.sql` (new) + `supabase/tests/b09_page02_metadata.sql` (new) + `tests/database/core-permissions.test.ts`: adds `platforms text[]`, `technologies text[]`, `social_links jsonb`, `alternatives text`, `launch_comment text` to `public.products` with check constraints, GIN indexes, column grants to `authenticated`, and `product_categories_max_three` trigger capping `product_categories` at 3 rows per product while preserving all existing records and RLS isolation.
  - `lib/products/canonical-url.ts`: added `RESERVED_PRODUCT_SLUGS`, `normalizeProductSlug`, `validateProductSlug`, `isReservedProductSlug`, and reserved-safe `allocateUniqueSlug`.
  - `lib/drafts.ts` & `lib/account-drafts.ts`: added `PLATFORM_OPTIONS`, `PRICING_OPTIONS`, `SOCIAL_PLATFORM_CONFIG`, `SUGGESTED_TECHNOLOGIES`, `validateSocialUrl`, backward-compatible `parseDraft` and `accountDraftData` validation (`1–3` categories, `<=12` technologies, `<=1500` launchComment, `<=500` audience/alternatives, `<=11500`-byte JSON payload cap).
  - `app/api/products/slug-check/route.ts` (new): advisory slug check rejecting reserved/invalid slugs and checking `public.products` uniqueness without leaking private draft owner/status metadata.
  - `app/api/account/drafts/route.ts`, `app/api/account/submissions/route.ts`, `app/api/admin/moderation/route.ts`, `lib/products/moderation.ts`, `types/auth-database.ts`: persisted all Page 02 fields across account drafts, new submissions, rejected resubmissions, and admin moderation reads/edits while preserving single-category draft/product compatibility.
  - `components/submit/listing-preview.tsx`, `components/submit/wizard-modals.tsx`, `components/submit/social-icons.tsx`, `components/product-draft-form.tsx`, `components/draft-assets.tsx`, `components/account-drafts.tsx`, `components/admin/moderation-console.tsx`, `app/submit/page.tsx`, `app/theme.css`:
    - Initial entry heading *"Paste your website. We’ll prepare your product page."* with draft continuation and browser recovery.
    - Honest extraction loading card with live elapsed timer, safe 5-second fetch status, skeleton preview, and manual fallback/retry.
    - Desktop two-column wizard (~2/3 form + sticky ~1/3 live `On the board` & `Your product page` preview), persistent `Back` / `Preview` / contextual primary bottom bar, expanded preview dialog, and wizard-only `.site-footer` suppression (`body:has(.wizard-bottom-bar) .site-footer { display: none; }`).
    - Mobile full-width wizard, compact horizontal progress bar (`320px` safe), accessible preview & launch-comment bottom sheets with Escape dismissal and focus restoration.
    - Moved screenshots (`max 4`) to Step 1 alongside logo; added Step 2 manual `Built with` technologies + 6 validated social links; Step 3 `1–3` category picker + segmented pricing + 9 multi-select platforms + audience + alternatives + editable `/products/[slug]`; Step 4 optional private `Launch comment` (public posting deferred) + truthful readiness checklist.
- Documentation updates: `WORKFLOW_ALIGNMENT.md`, `PRD.md`, `DESIGN_SYSTEM.md`, `END_TO_END_PLAN.md`, `BUILD_PLAN.md`.
- Verification executed locally:
  - `pnpm typecheck`: passed (`exit 0`).
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: `15/15` files, **`94/94` tests passed** (including embedded PGlite test for `001`–`009` and 9 new tests in `tests/page02-submission.test.ts`).
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed (`exit 0`).
  - `pnpm build`: passed (`153` static pages + `/api/products/slug-check`), followed by post-build `pnpm typecheck` (`exit 0`).
  - `PLAYWRIGHT_EXECUTABLE_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe' pnpm test:e2e --reporter=list`: **`12/12` Chromium tests passed** (`2.6m`, against local `next start`).
  - Page 02 Playwright matrix & capture (`audit-output/page-02-submission/verify-page-02.mjs`): **`14/14` viewports** (`1920`, `1440`, `1280`, `1024`, `850`, `849`, `768`, `640`, `639`, `430`, `390`, `375`, `360`, `320`) passed with `0px` horizontal overflow, `0` clipped tabs, `0` overlapping buttons, footer hidden inside active wizard. Evidence & ZIP bundled locally under untracked `audit-output/page-02-submission/`.
- Exact next step: owner reviews migration `202612090009_page_02_product_metadata.sql` + policy limits (`audience`/`alternatives` 500 chars, `launchComment` 1500 chars, `technologies` 12×40 chars) and approves applying `009` on `SubmitFarm-dev` before pushing Page 02 to `origin/main`.


## 9 December 2026 — Page 02 Security, Database Integrity & Compatibility Corrections

- Authorized scope: owner-requested security, database-integrity, concurrency-safety, and Unicode-payload corrections to the uncommitted Page 02 changeset (`HEAD` preserved at `77b91cd8bd255c1a1d136df70344cd36a8d05233`, no hosted migration execution, no commit/push/deploy, no Page 03 work).
- Migration `supabase/migrations/202612090009_page_02_product_metadata.sql` (revised in place; `001`–`008` untouched):
  - Removed `launch_comment` from `public.products` so anonymous PostgREST/REST queries on published products cannot retrieve private maker launch notes.
  - Added dedicated `public.product_launch_comments` (`product_id` PK & FK `on delete cascade`, `comment` `<= 1500` chars, `touch_updated_at()`, RLS enabled, zero `anon` privileges/policies, `owns_product(product_id) or is_admin()` select policy, `can_edit_product(product_id)` insert/update/delete policies restricted to editable `draft`/`rejected` states, column-restricted `insert (product_id, comment)` / `update (comment)` / `select` / `delete` grants for `authenticated`, full grants for `service_role`).
  - Added `products_slug_not_reserved` CHECK constraint matching `RESERVED_PRODUCT_SLUGS` (60 slugs) and `products_active_source_draft_idx` partial unique index (`where source_draft_id is not null and status in ('draft', 'pending_review', 'approved', 'published', 'rejected')`; compatible with `transfer_ownership` which sets `source_draft_id = null`, in-place `rejected`/`draft` resubmission, and `hidden` removals).
  - Expanded extended-metadata validation with `app_private.validate_product_extended_metadata()` trigger verifying trimmed `1..40` char `technologies` items and string `http(s)://` `social_links` values (`<= 300` chars, no credentials) alongside `octet_length(social_links::text) <= 8192`.
  - Fixed `app_private.enforce_max_three_product_categories()` so cross-product `UPDATE` (`old.product_id <> new.product_id`) cannot bypass the 3-category limit (with deterministic `old.product_id`/`new.product_id` lock ordering).
  - Added `service_role`-only `security definer set search_path = ''` RPCs (`replace_product_categories`, `submit_draft_product`, `resubmit_product_revision`, `admin_edit_product_revision`; revoked from `public, anon, authenticated`) making `products`, `product_categories`, `product_launch_comments`, `moderation_events`, and `moderation_internal_notes` writes atomic per mutation (note: `draft-assets` -> `product-assets` Supabase Storage copy remains post-commit non-transactional across object storage).
  - Replaced `account_drafts_data_check` with `octet_length(data::text) <= 32768`.
- Application & test changes:
  - `types/auth-database.ts`, `lib/products/moderation.ts`, `app/api/account/submissions/route.ts`, `app/api/admin/moderation/route.ts`: moved launch comment reads/writes exclusively to `product_launch_comments` + transactional RPCs, added `mapUniqueConflict` checking both `error.message` and `error.details` for `DUPLICATE_SLUG` and `DRAFT_ALREADY_SUBMITTED`, handled `23514` constraint errors as `400 INVALID_SUBMISSION`, and bumped draft/submission/moderation `boundedBody` caps to `36,000` bytes (`lib/account-drafts.ts` data cap `31,000` bytes).
  - `supabase/tests/b09_page02_metadata.sql`, `tests/account-drafts.test.ts`, `tests/moderation.test.ts`, `tests/page02-submission.test.ts`, `tests/e2e/public-site.spec.ts`: added embedded PGlite checks across `anon` / unrelated maker / owner (across states) / admin roles, cross-product category `UPDATE` denial, atomic RPC rollback verification, reserved-slug TS/SQL drift parity test, `23505` slug/source-draft conflict mapping tests, exact multi-script Unicode + JSON-escape measurements (mixed max payload: `16,425` UTF-8 / `16,484` PG JSONB bytes; pure 3-byte Unicode max: `19,853` UTF-8 / `19,912` PG JSONB bytes; `social_links`: `1,862` / `1,873` bytes), and hardened exact-button selector on `tests/e2e/public-site.spec.ts` line 367 (`{ name: 'Next.js', exact: true }`).
- Artifacts refreshed locally (untracked): `audit-output/page-02-submission/202612090009_page_02_product_metadata.sql`, `audit-output/page-02-submission/preflight_009_hosted_checks.sql`, `audit-output/page-02-submission/implementation-report.md`, and `audit-output/page-02-submission/submitfarm-page-02-submission.zip`.
- Verification results: `pnpm typecheck` passed, `pnpm lint` (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`), `pnpm test:run` (`15/15` files, `97/97` tests passed), `pnpm mcp:build` & `pnpm mcp:smoke` passed, `pnpm build` (`153` static pages) + post-build `pnpm typecheck` passed, Page 02 Playwright matrix (`14/14` viewports `0px` overflow) passed, `pnpm test:e2e --reporter=list` (`12/12` Chromium tests passed in `1.2m` against `next start`). Multi-connection concurrent transaction verification blocked locally (Docker daemon not running; `psql`/`supabase` CLI not installed); hosted `SubmitFarm-dev` preflight & `009` apply await owner approval.
- Exact next step: run read-only `preflight_009_hosted_checks.sql` in `SubmitFarm-dev`, review revised migration `009`, authorize applying `009` on `SubmitFarm-dev` + pushing Page 02 to `origin/main`, then proceed with hosted `B03`–`B06` acceptance.


## 9 December 2026 — Page 02 Final Migration Readiness Review

- Authorized scope: final migration `009` readiness review (`HEAD` preserved at `77b91cd8bd255c1a1d136df70344cd36a8d05233`, no hosted migration execution, no commit/push/deploy, no Page 03 work).
- Hosted preflight alignment (`SubmitFarm-dev` read-only checks confirmed by owner):
  - `products` (`21` columns including `canonical_url` and `source_draft_id`, extended Page 02 columns absent), `account_drafts` (`5` rows, max `362` bytes, `account_drafts_data_check <= 12000`, `account_drafts_revision_check`), `product_categories`, `test_challenges`, zero reserved slug conflicts, zero `>3`-category products, zero duplicate active/rejected `source_draft_id` rows, absent `product_launch_comments`, absent `supabase_migrations.schema_migrations` (`001`–`008` applied manually, never replayed), and all 6 `app_private` helper functions (`current_profile_id()`, `is_admin()`, `owns_product(uuid)`, `can_edit_product(uuid)`, `product_is_public(uuid)` as `SECURITY DEFINER` with `search_path = ''`, plus non-`SECURITY DEFINER` `touch_updated_at()`). Every prerequisite of `202612090009_page_02_product_metadata.sql` matches.
- Code & security defects uncovered and resolved during readiness audit:
  - `app/api/account/submissions/route.ts`: converted new submissions to a two-phase flow (`submit_draft_product` inserts in `status = 'draft'`, `draft-assets` -> `product-assets` transfers execute, then `finalize_draft_product_submission` atomically verifies `count(product_assets) = p_expected_asset_count` before promoting to `'pending_review'` and writing the `'submitted'` moderation event); any `draftAssetsRes.error`, download/upload error, `product_assets.insert` error, or finalization error cleans up uploaded `product-assets` storage objects, deletes the partial `draft` product row, leaves `account_drafts` and `draft_assets` intact, and returns `503 ASSET_TRANSFER_FAILED`; added explicit `403 ACCOUNT_DISABLED` and `404 DRAFT_NOT_FOUND` responses.
  - `app/api/admin/moderation/route.ts`: blocked `command: 'approve'` unless `current.status === 'pending_review'` (`409 PRODUCT_NOT_PENDING_REVIEW`), preventing approval during an incomplete asset transfer; added explicit `23514 -> 400 INVALID_MODERATION_COMMAND` and `isMissingModerationSetup -> 503 MODERATION_NOT_CONFIGURED` mappings on approve/reject/hide/restore and `admin_edit_product_revision`.
  - `tests/page02-submission.test.ts` & `supabase/tests/b09_page02_metadata.sql`: added two-phase `draft` -> `finalize_draft_product_submission` checks (blocking mismatched asset counts with `23514`), `approve` on `'draft'` (`409 PRODUCT_NOT_PENDING_REVIEW`), RPC authorization/state-transition guards, and two asset-transfer failure recovery tests.
  - Existing public `SELECT` on `public.products.source_draft_id`: documented that `001` granted table-level `SELECT` to `anon, authenticated`, making `source_draft_id` selectable by `anon` on published rows; left untouched in `009` per scope rules and recommended a separate column-grant tightening revoking `anon` `SELECT` on `source_draft_id`.
- Post-migration read-only verification script created & checked against PGlite (`001`–`009`): [`audit-output/page-02-submission/post_migration_009_verification.sql`](audit-output/page-02-submission/post_migration_009_verification.sql); refreshed [`audit-output/page-02-submission/implementation-report.md`](audit-output/page-02-submission/implementation-report.md) & `submitfarm-page-02-submission.zip`.
- Verification results after all fixes: `pnpm typecheck` passed, `pnpm lint` (`0` errors, `1` warning in untracked `audit-css-and-design.mjs`), `pnpm test:run` (`15/15` files, `99/99` tests passed), `pnpm mcp:build` & `pnpm mcp:smoke` passed, `pnpm build` (`153` static pages) + post-build `pnpm typecheck` passed, `pnpm test:e2e --reporter=list` (`12/12` Chromium tests passed in `1.1m` against `next start`), and `git diff --check` passed. True multi-connection PostgreSQL concurrency testing remains blocked/not run locally (`C:\Program Files\PostgreSQL\17` has no server `bin`, WSL Ubuntu has no PostgreSQL installed, and `com.docker.service` / Docker Desktop daemon is stopped).
- Verdict & next step: Owner approved proceeding with live-first acceptance on `SubmitFarm-dev` without Docker-based concurrency testing; independent multi-connection concurrency testing is **pending hosted verification, not passed**. All schema prerequisites against `SubmitFarm-dev`, code/API security fixes, PGlite `001`–`009` SQL assertions, `99/99` Vitest tests, `153`-page `pnpm build`, and `12/12` Playwright E2E tests passed. Waiting for owner confirmation that `202612090009_page_02_product_metadata.sql` and `post_migration_009_verification.sql` succeeded on `SubmitFarm-dev` before committing and pushing Page 02 to `origin/main`.


## 9 December 2026 — Page 02 Production Deployment & Live Wizard Verification

- Hosted migration `202612090009_page_02_product_metadata.sql`: applied cleanly to `SubmitFarm-dev` (`lwhwmuykcrdgncjxjhvd`) by owner; owner confirmed all 12 consolidated post-migration checks passed (`5/5` product constraints, `2/2` draft constraints, `3/3` GIN/partial indexes including `1/1` unique partial index, `3/3` enabled triggers, `0` anon table/column grants on `product_launch_comments`, `authenticated` `DELETE`/`SELECT` + `INSERT(comment, product_id)`/`UPDATE(comment)`, `4/4` RLS policies, `7/7` protected functions, `5/5` `service_role` RPCs, and all `5` existing account drafts preserved). Read-only `anon` PostgREST probes against `lwhwmuykcrdgncjxjhvd.supabase.co` also confirmed HTTP `400/42703` (`products.launch_comment` absent), `401/42501` on `product_launch_comments`, and `404/PGRST202` across all 5 RPC endpoints.
- Git & Vercel deployment:
  - Committed and pushed Page 02 changes to `origin/main` at **`47a4e8e7ecf5e62db7d4602b3476440f1db8f2dd`** (33 files; `audit-output/` excluded).
  - Automatic Vercel deployment **`dpl_3xGLpJgMzWtbxUByY5YW7uohdqqK`** (`https://submit-farm-6uk0u3g7h-preethambhandary384-8268.vercel.app`) reached **`Ready`** (`Production`) and is live at **`https://submit-farm.vercel.app`**.
- Live Playwright verification (`audit-output/page-02-submission/verify-live-page-02.mjs`, untracked):
  - Read-only HTTP checks: `GET /` `200`, `GET /submit.md` `200`, unauthenticated `GET /api/admin/moderation` `401`, live `GET /api/products/slug-check?slug=admin` (`reserved: true`), live `GET /api/products/slug-check?slug=live-smoke-unused-slug-999` (`available: true`).
  - Live desktop (`1440×900`): real `https://example.com` extraction, Steps 1–4 wizard progression, two-column live preview rail, `Tagline` + `About your product` + technologies + GitHub URL + multi-category + segmented pricing + platforms + audience/alternatives + live slug availability + expanded preview dialog + `Launch comment` modal + reload recovery -> `0px` horizontal overflow, `0` clipped tabs, `0` overlapping buttons, footer hidden inside active wizard, `0` console errors.
  - Live mobile (`390×844` & `320×568`): URL entry -> manual Step 1 (`320px`) and full Steps 1–4 + preview bottom sheet (`390px`) -> `0px` overflow, `0` clipped tabs, `0` overlapping buttons, footer hidden inside active wizard, `0` console errors.
  - `11` live screenshots captured in `audit-output/page-02-submission/live/` and bundled into `submitfarm-page-02-submission.zip`.
- Remaining unverified / pending scope:
  - Owner functional live acceptance checklist (`B03`–`B06` authenticated draft save, image upload, moderation review/approval, private `Launch comment` isolation across accounts).
  - Independent multi-connection concurrency testing and controlled interrupted-transfer recovery testing remain **pending controlled hosted verification, not passed** (consolidated post-migration checks are structural metadata checks, not exhaustive runtime security tests).
  - Follow-up privacy tightening: revoking pre-existing `anon` `SELECT` exposure on `public.products.source_draft_id` remains queued as a separate owner-approved migration.
  - Do not begin Page 03 until Page 02 live acceptance completes.


## 9 December 2026 — Page 02 Refinement: Step 1 Only

- Authorized scope: Step 1 only refinement (URL entry -> dedicated Preparation Screen -> automatic transition to Step 2 Product; `/submit`-scoped `Build preview` banner removal; Permanent Real-Data Rule documentation in `AGENTS.md`, `PRD.md`, and `WORKFLOW_ALIGNMENT.md`). No database migrations (`001`–`009` untouched), no Steps 2–4 redesign, and no Page 03 work.
- Implementation changes:
  - [`components/launch-url-form.tsx`](components/launch-url-form.tsx) & [`components/reference/launch-row.tsx`](components/reference/launch-row.tsx): added SSR-compatible `<form action="/submit" method="get" noValidate>` URL validation using `normalizeInputUrl` + `isPublicWebUrl`, inline `.launch-url-error` feedback without navigating on invalid URLs, and duplicate-submit protection (`submittingRef`) while preserving homepage -> `/submit?url=...` handoff.
  - [`components/product-draft-form.tsx`](components/product-draft-form.tsx): added dedicated `preparing` state for initial URL handoff and `/submit` URL submission (`Paste your website. We'll prepare your launch.`, globe + submitted URL + elapsed timer, subtle indeterminate blue progress indicator, honest `Reading your website` / `Preparing your product` status steps, and lightweight skeleton card); automatically transitions directly to Step 2 (`Product`) with `Website` marked complete when genuine `title.trim().length >= 2` is extracted; preserves `Retry`, `Prepare manually`, and `Change URL` fallbacks without fake data on failure/timeout/insufficient extraction; preserves `Back` navigation from Step 2 to Step 1 Website editing and `Logo & screenshots`; removed technical `5-second` extraction copy from Step 1.
  - [`app/theme.css`](app/theme.css): scoped `Build preview` banner suppression to `/submit` (`body:has(.submit-page-shell) .preview-bar { display: none; }`), styled centered off-white entry canvas + `.wizard-entry-card`, `.preparation-card`, `.status-dot`, `.preparation-fallback`, `.launch-url-error`, and `@media (prefers-reduced-motion: reduce)` animation disablement.
  - [`AGENTS.md`](AGENTS.md), [`PRD.md`](PRD.md), [`WORKFLOW_ALIGNMENT.md`](WORKFLOW_ALIGNMENT.md): documented the **Permanent real-data rule (9 December 2026)** and updated Step 1 `/submit` workflow notes without globally altering unrelated untouched preview pages.
  - [`tests/submit-workflow.test.ts`](tests/submit-workflow.test.ts) & [`tests/e2e/public-site.spec.ts`](tests/e2e/public-site.spec.ts): updated Step 1 SSR and Chromium E2E assertions for homepage invalid URL blocking, `/submit`-only preview banner removal, dedicated Preparation Screen, automatic Step 2 transition, `Retry` / `Prepare manually` fallbacks, and `Back` to Step 1 Website editing + `Logo & screenshots`.
- Local verification results after final edits:
  - `pnpm typecheck`: passed.
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`15/15` files, `99/99` tests).
  - `pnpm mcp:build` & `pnpm mcp:smoke`: passed.
  - `pnpm build` (`153` static pages + post-build `pnpm typecheck`): passed.
  - `pnpm test:e2e --reporter=list`: passed (`12/12` Chromium tests in `1.1m` against `next start`).
  - `git diff --check`: passed.
- Pending: commit/push to `origin/main`, live Vercel deployment verification & Step 1 screenshots, owner live acceptance checklist (`B03`–`B06`), and separately controlled concurrency/interrupted-transfer recovery verification.
- Deployment & live verification (`e1aef075c7fd4b27f924d426fe117b8cbb593544`):
  - Vercel production deployment **`dpl_EvLbmPA4wmqub57PEss6RvPwQJzH`** (`https://submit-farm-2ezcjwexr-preethambhandary384-8268.vercel.app`) reached **`Ready`** and serves **`https://submit-farm.vercel.app`**.
  - Live Playwright verification (`audit-output/page-02-step1/verify-live-step1.mjs`, untracked): confirmed `.preview-bar` visible on `/` and hidden on `/submit`, inline invalid-URL error blocking navigation on `/` and `/submit`, automatic `/submit?url=example.com` Preparation Screen -> automatic transition to Step 2 (`Introduce your product.`, Step 1 marked complete), `Back` returning to Step 1 Website editing with `Logo & screenshots` preserved, and blocked unsafe target (`http://127.0.0.1:3000` -> `Custom ports are not allowed.`) surfacing `Retry`, `Prepare manually`, and `Change URL` without fake data. Verified `0px` horizontal overflow (`1440×900`, `390×844`, `320×568`), `320px` wizard step tab fit, and `0` page errors (`11` live screenshots captured under `audit-output/page-02-step1/live/` and `page02-step1-screenshots/`).
  - Remaining limitations: authenticated `B03`–`B06` acceptance, saved-account-draft continuation in live signed-in sessions, independent multi-connection concurrency testing, and interrupted-transfer recovery remain pending owner verification.


## 9 December 2026 — Step 1 Website Editing Screen Refinement

- Authorized scope: redesign only the Step 1 Website editing screen (`step === 1 && entered === true`) inside the existing submission wizard, preserving initial URL entry, Preparation Screen, automatic transition to Step 2, Steps 2–4, shared header/stepper/preview/bottom-bar patterns, auth/draft/upload/moderation security, and migrations `001`–`009` (no new migrations).
- Implementation changes:
  - [`lib/drafts.ts`](lib/drafts.ts): extended `WizardRecoveryState` (`parseWizardRecoveryState`) with strictly validated optional `extractionSource` (`'imported' | 'manual' | 'failed'`) and `preview` (`favicon`, `ogImage`) so Website editing copy, logo preview, and imported site image survive page refresh.
  - [`components/draft-assets.tsx`](components/draft-assets.tsx): extracted `useDraftAssets(draftId)` hook supporting safe upload-before-delete logo replacement, multi-file screenshot selection within the existing `4`-image limit and `5 MB` cap, asset removal, and existing `503 ASSETS_NOT_CONFIGURED` fallback while keeping `DraftAssets` compatible.
  - [`components/submit/wizard-modals.tsx`](components/submit/wizard-modals.tsx): added accessible `StartOverConfirmDialog` (`WizardDialogShell`) to protect unsaved edits against accidental `Start over` resets.
  - [`components/product-draft-form.tsx`](components/product-draft-form.tsx): replaced the legacy Step 1 layout with dynamic truth-preserving headings (`What we found on [domain]`, `Prepare [domain] manually`, or `Website details for [domain]`), compact horizontal website information card (icon, domain, short extraction status, new-tab `Visit`, inline `Change` toggle without overwriting user edits/uploaded assets), single-row `Logo` (with overlapping bottom-right pencil edit button and neutral fallback) + `Name` input, visual `16:9` `Screenshots` grid (`Recommended`, `X of 4`, top-right `X` remove, `Cover` label, distinct `From site` badge for imported OG preview when no private screenshots are attached, dashed `Add images` tile, and no `Paste a link`), non-dead inline sign-in / save-draft guidance when unauthenticated or unsaved, and Step 1 bottom bar `Start over` (with confirmation) + `Continue ->`.
  - [`app/theme.css`](app/theme.css): added compact `#0033FF` design-system styles for `.site-info-card`, `.logo-name-row`, `.screenshots-grid`, `.screenshot-tile`, `.screenshot-add-tile`, `.asset-guidance-card`, and responsive `@media (max-width: 640px)` rules.
  - [`tests/submit-workflow.test.ts`](tests/submit-workflow.test.ts) & [`tests/e2e/public-site.spec.ts`](tests/e2e/public-site.spec.ts): updated SSR and E2E assertions for the redesigned Step 1 screen, `Change` URL toggle, `Edit logo` signed-out guidance, `Start over` confirmation dialog, and `Continue` navigation to Step 2.
- Verification results after final edits:
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`15/15` files, `99/99` tests).
  - `pnpm build`: passed (`153` static pages + post-build `pnpm typecheck`).
  - `pnpm test:e2e --reporter=list`: passed (`12/12` Chromium tests in `1.1m` against local `next start`).
- Pending: manual owner visual/functional verification on deployed `https://submit-farm.vercel.app`, `B03`–`B06` authenticated hosted acceptance, independent multi-connection concurrency testing, and interrupted-transfer recovery.


## 9 December 2026 — Homepage Refinement 01: Navbar and Branding

- Authorized scope: full-width shared navbar, sans-serif `SubmitFarm` wordmark across shared `<Logo />` usages, `Submit to directories` moved to left navigation group right after `More`, removal of `Build preview` banner on `/` (preserving `/submit` banner suppression and untouched route notices), and exclusion of sample/fictional products & labels from homepage HTML + `/` Markdown (no database migrations, no homepage hero/body/footer redesign).
- Implementation changes:
  - [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md): recorded the owner-approved sans-serif wordmark (`Inter Variable`, weight `700`, `20px` desktop, tightened tracking `-0.03em`, `Submit` `#1A1A1A`, `Farm` `#0033FF`) while preserving Instrument Serif display headings elsewhere, and updated the full-width `60px` desktop navbar contract.
  - [`components/preview-bar.tsx`](components/preview-bar.tsx), [`components/site-shell.tsx`](components/site-shell.tsx), [`components/site-nav.tsx`](components/site-nav.tsx), [`app/theme.css`](app/theme.css): replaced `.site-header.wrap` with full-viewport-width `.site-header` (`padding: 0 36px`, `min-height: 60px`, `1px solid #E5E5E5` bottom border), moved `.directory-header-link` (`Submit to directories` with `<Compass />` icon) immediately after `More`, kept `Launch` (`#0033FF`) + simple `Sign in` / `<AccountControls />` on the far right, hid `.preview-bar` on `/` and `/submit` via both `PreviewBar` `usePathname()` and CSS `:has(.reference-home)` / `:has(.submit-page-shell)`, aligned `.more-dropdown-panel` cleanly under `More` (`left: 0`), and kept `320px` / `390px` mobile header/drawer accessible with `0px` overflow.
  - [`types/product.ts`](types/product.ts), [`lib/products/public-catalog.ts`](lib/products/public-catalog.ts), [`app/page.tsx`](app/page.tsx), [`components/reference/launch-row.tsx`](components/reference/launch-row.tsx), [`lib/markdown.ts`](lib/markdown.ts), [`app/api/markdown/route.ts`](app/api/markdown/route.ts): added anon-RLS `getGenuineHomepageCatalog(filters)` (`status = 'published'`, `is_sample = false`, `published_at <= now()`) with `filterGenuineProducts` / `buildHomepageCatalog`, removed `<PreviewNote />` and `Sample` tags from genuine homepage listings, added clean empty states (`No published products yet.`), and separated `/` from `/today` in Markdown (`markdownFor('/')` + async `/api/markdown` using the same genuine catalog).
  - [`tests/homepage.test.ts`](tests/homepage.test.ts), [`tests/markdown-route.test.ts`](tests/markdown-route.test.ts), [`tests/e2e/public-site.spec.ts`](tests/e2e/public-site.spec.ts): updated unit and Chromium E2E tests for full-width navbar geometry, Inter wordmark, `Build preview` banner suppression on `/` & `/submit` vs visibility on `/products`, genuine-data filtering, and `/` Markdown parity.
- Verification results after final edits:
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`15/15` files, `99/99` tests).
  - `pnpm build`: passed (`153` static pages + post-build `pnpm typecheck`).
  - `pnpm test:e2e --reporter=list`: passed (`12/12` Chromium tests in `1.9m` against local `next start`).
- Pending: manual owner visual/functional review on deployed `https://submit-farm.vercel.app`, Step 1 Website editing acceptance, `B03`–`B06` authenticated acceptance, independent multi-connection concurrency testing, and interrupted-transfer recovery.


## 9 December 2026 — Universal Website Extraction Engine

- Authorized scope: upgrade universal SSRF-safe extraction and Steps 1–3 wizard prefilling on existing Node/Vercel infrastructure without hardcoded domain rules, CAPTCHA/anti-bot bypass, unapproved paid/AI/browser dependencies, or database migrations (`001`–`009` preserved).
- Implementation changes:
  - [`lib/scraper/infer.ts`](lib/scraper/infer.ts): added conservative, non-fabricating extraction and inference helpers (`detectTechnologies`, `extractSocialLinks`, `detectPlatforms`, `inferCategories`, `inferPricing`, `extractAudienceAndAlternatives`), validating social URLs strictly against `SOCIAL_PLATFORM_CONFIG` and leaving unknown fields empty/null.
  - [`lib/scraper/extract.ts`](lib/scraper/extract.ts): upgraded HTML parsing from `<head>`-only to full visible document (`<h1>`, `<h2>`, `<p>` with `<script>`/`<style>`/`<noscript>`/`<svg>` stripped), recursive JSON-LD (`SoftwareApplication`, `WebApplication`, `MobileApplication`, `Product`, `Organization`, `WebSite`, `@graph`), manifest & secondary `/pricing`/`/about`/`/features` link discovery, candidate screenshot extraction, SPA empty-shell detection (`spaShellDetected`), bot-challenge detection (`detectBotBlock`), and `imported` vs `suggested` field provenance.
  - [`lib/scraper/fetch.ts`](lib/scraper/fetch.ts): removed premature `</head>` stream termination (`1.5 MB` bounded HTML read with `gzip`, `deflate`, `br` decompression), expanded bounded request budget (`9.5s` total / `4.2s` per attempt / `5` SSRF-validated redirects), added `https://`/`www.` fallback variants, concurrent manifest + up to `2` same-origin secondary page enrichments, SSRF-safe `HEAD`/`Range` public image verification (`favicon`, `logo`, `ogImage`, up to `4` `screenshots`), normalized root `finalUrl` cleanly, and rejected bot-protected targets cleanly without bypassing challenges.
  - [`app/api/scrape/route.ts`](app/api/scrape/route.ts): retained all 5 canonical keys (`title`, `tagline`, `description`, `favicon`, `ogImage`) while adding `finalUrl`, `logo`, `screenshots`, `technologies`, `socialLinks`, `categories`, `pricing`, `platforms`, `audience`, `alternatives`, `suggestedSlug`, `extractionStatus`, `spaShellDetected`, `warnings`, and `provenance` (`maxDuration = 15`).
  - [`lib/drafts.ts`](lib/drafts.ts), [`components/submit/listing-preview.tsx`](components/submit/listing-preview.tsx), [`components/product-draft-form.tsx`](components/product-draft-form.tsx): wired Steps 1–3 non-overwriting extraction population (`12s` client fetch budget, `From site` multi-image screenshot tiles with per-image removal, and subtle `Prefilled from website` / `Suggested from site` provenance indicators cleared upon manual edits) and preserved state across refreshes without touching wizard styling.
  - [`tests/scraper.test.ts`](tests/scraper.test.ts): added tests for JSON-LD, body copy, tech/social/platform/pricing/category inference, empty SPA shell diagnostics, manifest + `/pricing` secondary enrichment, broken image rejection, and Cloudflare challenge rejection.
- Verification results after final edits:
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`15/15` files, `102/102` tests).
  - `pnpm build`: passed (`153` static pages + post-build `pnpm typecheck`).
  - `pnpm test:e2e --reporter=list`: passed (`12/12` Chromium tests in `2.9m` against local `next start`).
  - Real-site universal benchmark across 7 unrelated domains (`example.com`, `nextjs.org`, `supabase.com`, `linear.app`, `http://tailwindcss.com`, `stripe.com`, `unfair.so`): extracted metadata across all 7 within `265ms–2185ms`.
  - `git diff --check`: passed.
- Remaining limitations / approval needed: pure client-side JS SPAs with zero HTML/manifest metadata and viewport screenshot capture require serverless Chromium (`playwright-core` + `@sparticuz/chromium`) or an external browser rendering service (not installed; requires owner approval); semantic LLM summarization on unstructured prose would require an AI API key (requires owner approval). Manual live verification on `https://submit-farm.vercel.app` awaits owner review.


## 10 December 2026 — Branding Assets, Favicon, Dynamic Badges, Medals & Sponsored Card Foundations

- Authorized scope: integrate user-supplied branding assets in `public/brand/`, `public/badges/`, and `public/medals/`, switch shared wordmark to `Instrument Serif 400` paired with the SubmitFarm logo and favicon, optimize all eight badge PNGs to `220×48`px without aspect-ratio distortion, add `GET /api/badge/[slug]` (`theme=light|dark`, `type=featured|first|second|third`) restricted to genuine published products with unverified winner badges denied, provide HTML/Markdown copy UI with light/dark previews, create reusable medal components and a white-crown-in-blue-circle SVG component, and prepare `#EBEFFF` sponsored card CSS without adding fake Premium entitlements, sample products, Step 4, payments, booking, or ranking logic.
- Implementation changes:
  - Assets & favicon: cropped and optimized `public/brand/logo.png` (`256×256`), generated favicon/touch icons `app/icon.png` (`64×64`) and `app/apple-icon.png` (`180×180`), removed legacy `app/icon.svg`, trimmed/contained all 8 `public/badges/*.png` files proportionally into exact `220×48` RGBA PNGs (`13–18 KB` each), and trimmed/optimized `public/medals/{gold,silver,bronze}.png` cleanly.
  - Brand wordmark & reusable UI: updated [`components/ui/logo.tsx`](components/ui/logo.tsx), [`components/auth/google-access.tsx`](components/auth/google-access.tsx), [`components/auth/email-verification.tsx`](components/auth/email-verification.tsx), and [`app/theme.css`](app/theme.css) for the new logo + `Instrument Serif` `400` wordmark (`24px` desktop, `22px` `<=640px`, `19px` `<=359px`); updated [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).
  - Medals, Crown & Sponsored styling: added [`components/ui/medal.tsx`](components/ui/medal.tsx) (`MedalBadge`), [`components/ui/premium-crown.tsx`](components/ui/premium-crown.tsx) (`PremiumCrownIcon`), optional verified-only flags on [`types/product.ts`](types/product.ts), [`components/product-card.tsx`](components/product-card.tsx), and [`components/reference/launch-row.tsx`](components/reference/launch-row.tsx), plus `.is-sponsored` (`#EBEFFF` fill, subtle blue border) in [`app/theme.css`](app/theme.css).
  - Dynamic Badge API & Embed UI: added [`lib/badges.ts`](lib/badges.ts), [`app/api/badge/[slug]/route.ts`](app/api/badge/[slug]/route.ts) (anon RLS check against `public.products` where `status = 'published'`, `is_sample = false`, `published_at <= now()`, denying unverified winner types with `403` and unknown/sample targets with `404`), [`components/badges/badge-embed-panel.tsx`](components/badges/badge-embed-panel.tsx), and integrated badge embed access on genuinely published dashboard submissions in [`components/account-drafts.tsx`](components/account-drafts.tsx).
  - Tests: added [`tests/badges.test.ts`](tests/badges.test.ts) and updated [`tests/e2e/public-site.spec.ts`](tests/e2e/public-site.spec.ts).
- Verification results after final edits:
  - `pnpm typecheck`: passed (`0` errors).
  - `pnpm lint`: passed (`0` errors, `1` pre-existing warning in untracked `audit-output/submitfarm-comparison/audit-css-and-design.mjs`).
  - `pnpm test:run`: passed (`16/16` files, `109/109` tests).
  - `pnpm build`: passed (`155` routes + post-build `pnpm typecheck`).
  - `pnpm test:e2e --reporter=list`: passed (`12/12` Chromium tests in `1.6m` against `next start`).
- Pending: manual owner verification of live Vercel deployment (`https://submit-farm.vercel.app`); Step 4, payments, booking, ranking, and verified weekly winners remain unstarted.


## 10 December 2026 — Complete existing-site design alignment

- Authorization: owner's attached “Complete Website Redesign & Design System Alignment” brief; preserve working Antigravity functionality, use Unfair visual direction with approved Instrument Serif/Inter and blue identity, remove public fiction, verify and automatically commit/push.
- Shared design: edited `app/theme.css` in place, consolidated 7 duplicate rules, removed 17 obsolete generated-artwork rules; aligned responsive editorial hierarchy, Inter operational headings and form inputs, whitespace, buttons, cards, neutral surfaces, empty/error states, footer readability and badge-copy touch target. Existing logo/favicon/medals/crown/badge assets, keyboard navigation and reduced-motion behaviour remain.
- Public data: reused anonymous-RLS genuine published/non-sample reader for catalog/category counts, recent/top, detail and Markdown; added bounded public fetch and explicit slug lookup. Removed generated product artwork from public cards/details, fake founder detail routes and fixture archive/research/technology/compare outputs. Unsupported datasets show honest empty states. Legacy fictional practice URLs continue to the real authenticated test-drive entry. No database records or policies changed.
- Preserved: URL-first wizard/steps/previews/recovery, Clerk, draft/upload/moderation APIs, badges and directory/MCP functionality. Updated stale public preview/FAQ/about/AI-discovery notices and kept product breadcrumb structured data. No new Step 4 workflow, booking, voting, payments or pricing changes.
- Verification: `pnpm typecheck` passed; `pnpm lint` passed with 0 errors and the pre-existing untracked audit-script warning; `pnpm test:run --maxWorkers=1 --testTimeout=15000` passed 112/112 tests (17 files); isolated `pnpm build` passed (137 prerendered pages); production `pnpm test:e2e --workers=1` passed 12/12 in 1.4m. A parallel regression run had a contention timeout; a complete serial rerun passed. Initial dev-browser runs were interrupted in favour of the final production checks.
- Browser evidence: 68 route visits × 5 widths (1440/768/390/375/320), no document overflow; representative screenshots reviewed locally. One intermittent React #418 hydration warning during rapid sweep was not reproduced in focused fresh-browser checks and remains recorded as a limitation. Route matrix and exact acceptance limits are in REDESIGN_COVERAGE.md.
- Remaining: Vercel deployment readiness check after push; owner visual review with genuine populated listings and signed-in/admin states. Live Google/email sign-in, real upload/moderation writes, published badge use and B03 deletion webhook were not reverified. Catalog remains bounded to 100 records; absent public data is never replaced with fiction. No migration, checkout, directory submission or account deletion was performed.

- Publishing: source commit `032a4c1afff2a08d2a6fd691a669d04a7f7aa9d9` pushed successfully to `origin/main`; Vercel automatic deployment was observed pending through the GitHub commit status. Final readiness verification is reported separately after this documentation update. Production URL: https://submit-farm.vercel.app/. The only unrelated workspace content remains the untracked audit-output folder.


## 10 December 2026 — Restore remaining original submit-step styling

- Authorization: owner requested another revert of changes in the steps after `2cd943f` and `bbf7256` had undone both dedicated submit redesigns.
- Form, preview and modal source already matched `76f9dd5`. Restored 279 original wizard/responsive CSS rules from that baseline; restored four affected shared-control rules and body typography only on the submit route. Removed the added wizard-summary heading selector from a shared group while preserving the other page selectors. Public discovery, genuine-data work and unrelated site styling remain.
- Validation: original-rule declaration comparison passed; PostCSS parsing/autoprefixer processing passed; `git diff --check` passed. No application logic changed, and full build/browser suites were not rerun for this style-only rollback. Unrelated untracked audit-output content remains untouched.
- Next: owner reviews the restored original submit steps. No further step redesign is authorized by this rollback.


## 10 December 2026 — Submit Steps 1–4 wording only

- Owner requested text alignment only after restoring the original wizard. Updated `components/product-draft-form.tsx` copy for metadata review, product details, private saving, moderation and upcoming booking/publication. Founding-phase credit exemption remains explicit.
- Preserved markup structure, every JSX attribute/handler, fields, styles and business logic; verified through a full TypeScript AST comparison with line endings normalized.
- Verification: targeted ESLint passed; `pnpm test:run tests/submit-workflow.test.ts --maxWorkers=1 --testTimeout=15000` passed 8/8 tests; `git diff --check` passed. No full build or browser/authenticated acceptance rerun for this copy-only change.
- Next: owner reviews wording in the existing submit flow. No hosted migrations or unrelated features changed; untracked audit-output remains untouched.


## 10 December 2026 — Center board-preview logo

- Owner requested vertical centering of the logo beside the board-preview text. Changed only `.board-preview-card` cross-axis alignment to `center` in `app/theme.css`; card dimensions, contents and behaviour remain unchanged.
- Verification: PostCSS parse and scoped declaration check passed; `git diff --check` passed. Browser appearance not reverified.


## 10 December 2026 — Resize all four submit steps

- Owner supplied a ProductsFarm screenshot as the sizing reference. Changed six CSS declarations in `app/theme.css`: workspace/action bar max-width 1152px, responsive preview width 296–348px, gap 32–56px, headings up to 28px and supporting text up to 18px. At 1920px viewport the form/preview/gap measure 748/348/56px. Existing typography family, blue identity, controls and application logic preserved.
- Verification: existing four-step Chromium E2E passed (1/1), covering forward/back navigation, refresh recovery and auth-return preparation preservation. Standalone actual-CSS Chromium layout checks at 1920/1440/1024/850/768/390/320px showed no horizontal overflow and maintained the mobile preview collapse; `git diff --check` passed. Full build, authenticated write flows, 200% zoom and RTL were not reverified.
- Next: owner visual review after automatic Vercel deployment. No database or unrelated source changes; untracked audit-output remains untouched.


## 10 December 2026 — Step 4 launch plan preview

- Added Free and Premium plan cards, a UTC availability selector, the Premium preview crown, and an optional Free badge panel with light/dark HTML embeds. Existing private comments, draft saves, and moderation remain the active workflow.
- Added migration 010 for aggregate availability and revision-bound owner-private badge results. The badge endpoint checks saved website HTML using the pinned public fetcher. Published badge eligibility is enforced by the existing public badge API. Hosted migration and inventory setup remain pending owner approval.
- Verified typecheck, targeted ESLint, 16 focused unit and database tests, and both existing Chromium wizard tests including the 320px preview flow and the new plan toggle. No hosted migration, live badge check, seat reservation or payment took place.
- Next step is owner review of migration 010 and real launch inventory. Transactional booking, first-launch eligibility enforcement, activation and payment are separate work.


## 10 December 2026 — Remove extra Step 4 copy

Removed the preparation summary, checklist and detail recap, founding-phase notice, and duplicate guest sign-in panel. Kept sign-in in the action bar and the browser draft reset as a quiet action. Targeted ESLint, git diff check and the Chromium four-step test passed, including the sign-in return URL, draft recovery and reset.


## 10 December 2026 — Restyle the badge theme toggle

Replaced separate Light and Dark buttons with a compact segmented control and sun/moon icons. The buttons retain their pressed state and original theme handlers. Targeted ESLint and CSS parsing passed.


## 10 December 2026 — Restyle the launch comment row

Matched the supplied row proportions with compact spacing, an inline Recommended label and a plain Write it action. Preserved the existing editor, removal action and private storage. Targeted ESLint and PostCSS parsing passed.


## 10 December 2026 — Render a badge before publication

Confirmed the existing ZIPora badge URL returns JSON while the listing is unpublished. Draft embeds now request a neutral Preview PNG through an explicit query flag. Published products still use their official badge image. Ordinary badge URLs and winner badges retain their eligibility rules. Typecheck, targeted ESLint and all seven badge tests passed. No migration or product state change is required.


## 10 December 2026 — Make the Step 4 badge available immediately

Replaced the temporary Preview image with the SubmitFarm logo and wordmark in both themes. The existing Step 4 embed URL renders directly, independent of review or publication. Featured and winner badges still use their own eligibility checks. Typecheck, targeted ESLint and seven badge tests passed. Direct handler checks rendered both 220×48 PNGs for ZIPora.


## 10 December 2026 — Use the original Featured artwork in Step 4

The Step 4 preview and existing draft embed URLs now use the original Featured light and dark PNGs in public/badges. Verification still checks the saved draft before submission. Both handler responses matched their respective original PNG byte for byte, and targeted ESLint and seven badge tests passed.


## 10 December 2026 — Verify badges before sign-in

Enabled Verify badge on browser drafts in Step 4. A same-origin, rate-limited endpoint checks public HTML with the shared safe fetcher and records nothing. The signed-in saved-draft path still persists checks against the current revision. The Chromium wizard test passed with a signed-out check. Targeted ESLint, two badge matcher tests and direct handler checks against ZIPora passed, including matching and mismatched slugs and private/cross-origin rejection.


## 10 December 2026 — Improve imported categories and cover selection

Category suggestions now prioritize product metadata and the main heading, without adding unrelated secondary-page categories. The importer verifies one cover, preferring the declared social image and trying fallbacks only when needed. ZIPora returned Productivity and Video and audio with its official cover. Manual selections and uploaded screenshots remain available. Targeted ESLint and 21 scraper and workflow tests passed.


## 10 December 2026 — Tighten metadata extraction across sites

Excluded non-product text from audience and alternatives, required stronger platform evidence, fixed installer matching before subsequent links, and distinguished free-to-start from free pricing. Metadata ignores commented tags and secondary imports require the same origin. Tested ZIPora, OBS, Cal.com, Anytype, ProductsFarm, and Unfair with live public HTML. All 23 focused tests and targeted ESLint passed.


## 10 December 2026 — Richer website import and preparation screen

Extended the server budget to 18.5 seconds and the browser limit to 20 seconds. The importer checks at most one linked pricing, product, download and about page on the same origin. Real stages stream to the wizard while the JSON response remains available to existing callers. The maker can enter details manually during import. Cover selection prefers declared imagery and screens out decorative image fallbacks. One cover remains the maximum.

Typecheck, targeted ESLint, 24 focused tests, and all three targeted Chromium scenarios passed. The first desktop run exposed early submission before hydration, fixed by giving the input the existing URL query name. Checked six public sites, including ZIPora’s social cover and OBS’s product hero after adjusting the fallback. No hosted schema or authentication changes.


## 10 December 2026 — Preserve drafts across sign-in and sign-out

Added an explicit same-tab handoff and account-scoped browser storage. The wizard restores its step, details, preview plan and preferred week after account setup. Sign-out warns about unsaved account edits. Email-code flow now handles Clerk’s nested account-not-found error, resends on the same attempt, and surfaces any required setup. Account setup waits for hydration before submission.

Typecheck, targeted ESLint, 21 focused tests and the Chromium four-step regression passed. A disposable Clerk development account completed email-code verification, maker profile setup, Step 4 restoration with draft edits and plan choice, refresh, sign-out and dashboard access denial. Google reached the real account chooser. Google account selection and callback were not performed. Clerk still requires a password in new email sign-ups under the current development settings.

## 10 December 2026 — Enable passwordless sign-up for new users

Turned off Sign-up with password in the SubmitFarm Clerk development instance. Read-only checks returned HTTP 200 from Clerk's environment endpoint and confirmed that password is optional, email code is enabled and Google is enabled. The Vercel sign-in page returned HTTP 200 and uses the same instance. No application code or migrations changed. Fresh end-to-end Google and email-code sign-ups after the change remain pending.

## 10 December 2026 — One-click founding Free launch

Step 4 now saves and submits the current draft through one Free launch action. The account route checks the public site and listing copy, verifies draft ownership and revision, and passes the result into migration 011. Shared hosts, suspicious copy, unchecked websites and uploaded images can require admin review. A private reason is recorded for staff. Clean listings are approved and booked into the earliest eligible Free week with space. Admin approval of flagged listings also attempts booking. The dashboard shows the scheduled week, a retry when capacity is exhausted, or the first-product eligibility restriction. Duplicated requests do not use another seat and flagged submissions use zero seats before approval. No founding booking uses feedback credits.

ZIPora’s live public website passed the review checks. Embedded PostgreSQL confirmed approval and the earliest available booking using ZIPora’s details, repeat submission, full/closed-space handling, moderator approval, first-product limits, seat release, and service-only execution. All 122 Vitest tests passed. The four-step Chromium wizard passed against an isolated local preview, including refresh and navigating to sign-in. Hosted migration 011 has not been applied. A genuine signed-in ZIPora booking on SubmitFarm-dev, independent session concurrency testing, weekly activation and Premium checkout are pending.

## 11 December 2026 — Verify the hosted ZIPora booking and block repeated website entry

The owner ran migration 011 in SubmitFarm-dev and confirmed that the ZIPora launch reduced capacity from 35 to 34. Hosted readback found exactly one approved ZIPora listing, booked for the week of 14 December 2026 with no publication timestamp. No hosted data was changed during the duplicate fix.

The wizard checks existing listings before fetching site details and links signed-in makers to their existing submission. Restored preparations and URL replacements run the same lookup. The draft API rejects repeat saves, including requests from stale tabs. Guests can match only public listings. The final submission constraint still handles concurrent submissions. Typecheck, all 124 Vitest tests, targeted ESLint and both focused Chromium scenarios passed. Hosted queries confirmed that the maker-scoped filter matches ZIPora while the public filter returns no row.

## 11 December 2026 — B10 scheduled founding Free publication

Migration 012 adds private, idempotent activation for confirmed founding Free claims and owner-only cancellation before the 24-hour cutoff. The named Supabase Cron setup runs the worker every minute. Activation checks the approved product, confirmed seat, active maker and listing completeness. It preserves the actual publication time, releases missed claims outside the five-minute recovery window and lets the maker explicitly rebook. Eligibility failures stay private. The homepage and its Markdown twin read the current UTC launch week, and All Products retains past published launches.

All 126 Vitest tests passed with the embedded PostgreSQL and public rendering cases. The SQL test verified the UTC boundary with ZIPora and OBS Studio, future and disabled accounts, anonymous visibility, retries and owner cancellation. HTML/Markdown tests distinguish the weekly board from All Products. Typecheck, targeted ESLint and the isolated production build passed. A read-only hosted check confirmed the existing ZIPora booking is approved for 14 December 2026 and its listing has no pending assets. Migration 012 and Cron setup were not applied. Next apply both to SubmitFarm-dev, confirm a successful Cron run, and verify the product is public after the booked start without forcing publication early.

## 11 December 2026 — Verify the hosted publication scheduler

The owner’s Supabase Cron screenshot showed the publication job succeeding at 10:44 IST. Read-only verification confirmed the migration 012 fields are available, ZIPora is approved for 14 December with no activation issue or publication timestamp, its anonymous query returns no record, the board and All Products omit it, and the public product URL returns 404 before launch. The next acceptance check is actual publication after the booked start.

## 11 December 2026 — B11 weekly voting and rankings

Migration 013 adds private weekly votes, per-account throttling and frozen results. The server accepts one active upvote per account and product, blocks self-votes and restricted or nonpublic launches, and allows retraction before the UTC cutoff. At the boundary the API closes voting immediately. A separate Cron job freezes the final standings by vote count, activation time and product ID. The live board uses weekly totals, while the archive and its Markdown twin read the frozen ranks. All-time voting and audited corrections remain future work.

All 131 Vitest tests passed. Embedded PostgreSQL tested anonymous permission denial, same-account duplicates, distinct voters, self-votes, retraction and recast, restricted accounts, past-week rejection, the exact UTC closure boundary and an immutable saved result after live vote rows were removed in the rollback fixture. Route and rendering tests covered request authorization, live ordering, guest controls and archive Markdown. Targeted ESLint and the isolated production build passed. No hosted migration or Cron change was made. Next apply migration 013, register the vote-closure job, and verify signed-in voting when the first eligible launch opens.

## 11 December 2026 — Verify hosted weekly voting setup

The owner confirmed both migration 013 functions are installed and registered the vote-closure Cron job. The owner’s screenshot showed publication and vote closure both succeeded at 11:28 IST. Read-only checks returned HTTP 200 for the public closed-weeks function, `/weeks`, and `/weeks.md`. All showed the expected empty archive before any launch week ends. A successful run with no ended weeks verifies job execution. Live vote acceptance and the first frozen ranking remain pending.

## 11 December 2026 — Show existing listings on the launch entry form

The duplicate lookup now happens while the URL entry stays on screen. A published match gets a domain-specific inline warning with links to the listing and dashboard. A scheduled match shows its status and submission link only to its maker. The form associates the warning with the URL input, keeps the typed value, and clears the warning when the URL changes. No migration or hosted records changed. Typecheck, targeted ESLint and all three focused Chromium tests passed, including keyboard submission, preserving the warning links, and continuing through the regular wizard.

## 11 December 2026 — Remove saved-draft cards from launch entry

Removed the account-draft listing and its styles from the signed-in launch entry. Fresh visits no longer fetch saved draft rows. The dashboard continues to manage drafts; direct links still load the specified draft by ID and owner. No drafts were deleted. The submission route regression checks both fresh visits and direct draft links.

## 11 December 2026 — Site redesign and B12 discovery interface

Connected the homepage, catalog, Recent, Most Tested, Upcoming and Archives using shared navigation. The homepage reads the previous UTC week's finalized top three and mirrors them in Markdown. Redesigned the public product header and facts panel, introduced shared dashboard navigation, and aligned the submit, sign-in, footer and campaign surfaces with the blue design system. The launch wizard, account and campaign actions continue through their existing entry points.

Typecheck, targeted ESLint, and all 132 unit/database tests passed. The homepage regression covers separation between current board products and archived leaders in HTML and Markdown. No hosted database changes were required. B12 remains in progress for approved public media, comparison, maker discovery, and opt-in Upcoming data. B13 launch management and share assets remain pending.

## 11 December 2026 — Verify live redesign and connect Compare

Vercel served redesign commit `1b6b84a`. Installed Chrome checked the homepage, All Products, Recent, Most Tested, Upcoming, Archives, Submit, Sign in, and the directory campaign at 1440, 390, and 320 pixels. All returned 200 without horizontal overflow. The directory campaign link and catalog view switch passed. The local Playwright server connection timed out. Live checks covered guests only.

The B12 comparison picker now opens a shareable two-product view from a public listing or the navigation. HTML and Markdown use the same description, pricing, platform, categories, audience, and maker data. Repeat or unavailable choices produce a clear message, and draft data is excluded by the published catalog reader. Typecheck and all 133 unit/database tests passed, including a populated comparison and invalid selections. No hosted data changed. Next B12 work is approved media, maker discovery, opt-in Upcoming data, and distinct tags.

## 11 December 2026 — Compact desktop and mobile homepage

Replaced the boxed hero with a compact open URL entry. Desktop pairs the ranked launch rows with directory links and archived results. Mobile keeps the directory links after the first five launches or after a shorter list. The guide and launch benefits sit side by side on desktop and stack on mobile. The closing form has a dark blue background. Weekly rank and votes come from the same public results, and the homepage excludes sponsored treatment. Directory examples and the date range are also in Markdown.

Typecheck, targeted ESLint, and all 133 unit/database tests passed. The homepage regression covers rank display, placement of the inline directory links, and the absence of sponsored styling. No schema, booking, or voting policy changes were made. The B12 queue is unchanged.

## 11 December 2026 — Compact board switch and voting countdown

Replaced the homepage discovery strip with a week menu and All time switch. The countdown targets Monday 00:00 UTC and uses the public board state to distinguish an upcoming window from live voting. During rollover it refreshes the server view while scheduled publication catches up. The All time view combines current and archived votes, displays totals without vote actions, and has a Markdown equivalent. This uses the existing voting RPCs and requires no migration.

All 134 unit/database tests passed. Coverage includes the opening and closing boundary, a zero-based countdown transition, and the ranking of archived and current products across HTML and Markdown. The first real hosted rollover for ZIPora remains pending.

Vercel rejected the first commit because the homepage component allowed its entire props argument to be undefined. The component now requires the App Router's `searchParams` promise, and the rendering tests pass it explicitly.

## 11 December 2026 — Homepage typography and responsive polish

The live desktop and phone audit found mixed display faces across adjacent sections, an oversized hero, and competing directory and launch buttons. The homepage now uses self-hosted Inter across the content, a shared section scale, tighter hero spacing, and a quieter directory action. The blue brand and existing wordmark, ad-free page order, and timer code are preserved.

All 134 unit/database tests and targeted ESLint passed. Local Chrome checked the computed heading hierarchy, the voting deadline, absence of overflow and sponsored markers from 320 to 1920 pixels, and the keyboard dropdown, All time navigation, return to the timer, and URL validation. Hallmark's Puppeteer render tier could not run with the installed dependencies. Used the project's Playwright and Chrome checks for browser verification. The width sweep identified a type size jump at 640px, so the phone hero scale now meets the desktop minimum at that breakpoint.

## 11 December 2026 — Correct the homepage typography reference

The owner confirmed Unfair as the typography reference for the homepage. Its regular Reckless display headings and Geist body were inspected in Chrome. Added pinned, self-hosted Newsreader (an open-source display serif) and Geist packages and scoped them to the homepage. The existing wordmark, page layout, and voting timer remain in place. The local production build served both fonts, and Chrome verified the actual faces, countdown, and absence of horizontal overflow at 320, 390, 640, 641, and 1440 pixels.

## 11 December 2026 — Put the mobile launch controls beside the title

At 640px and below, the board header keeps the title and week controls side by side. The title can wrap on narrow screens, controls retain 44px targets, and the opened week menu stays inside the viewport. Chrome tested the updated stylesheet at 320, 360, 390, 640, and 1024 pixels with no overflow. The countdown, week menu, and All time navigation passed.

The follow-up mobile adjustment makes the title fit on one line at the supplied 393px width. Chrome confirmed one line at 360, 375, 393, and 640px, with the controls still alongside the two-line title at 320px.

A second mobile adjustment reduces the switch labels to 12px and tightens the padding. Chrome applied the updated CSS at 393px and measured the switch at 145×48px, down from 159×52px. The heading stayed at 21px, the control retained a 44px tap target, and the voting timer remained present.

Raised the mobile heading to 23px at 393px. Chrome verified the heading and controls fit on one row without overflow at 320, 360, 375, 393, 640, and 1024px, with the voting timer present.

Moved the mobile controls beside the heading text with an 8px gap. Enlarged the hero headline and put each phrase on its own line at every viewport. Chrome verified the updated CSS at 320, 360, 393, 640, 641, 1024, and 1440px with the timer visible and no horizontal overflow.

Audited landing-page spacing on mobile and desktop. Tightened the hero headline, instructions, form, and footnote into one group. Improved launch row spacing between product copy, metadata, and neighboring rows, and reduced phone logo size to give long descriptions room. The public weekly board, All Products, and archives had no listings during the audit, so the browser checks used the real row component with copied public product text from Zipora and SubmitFarm in a private preview. No listing or votes were created.

Chrome checked nine widths from 320px to 1440px, the RTL mirror, a long title, missing category metadata, and half-width reflow at 2× device scale. Keyboard navigation from This week to All time and back restored the countdown. `node node_modules/vitest/vitest.mjs run tests/home-spacing-preview.audit.test.ts tests/homepage.test.ts tests/weekly-vote-route.test.ts` passed 15 tests, including the temporary preview renderer and the existing voting boundary tests. Browser zoom and a live populated board were unavailable in this pass.

## 12 December 2026 — Blue landing-page refresh

Used the supplied Engage page's action-first and leaderboard structure as a reference. Its visual render was unavailable behind the browser verification screen. The SubmitFarm homepage has a pale-blue hero, centered leaderboard, a compact empty state, and directories below the board. Verified weekly leaders appear as cards at 741px and above, with an ordered list on phones. No demonstration records were published. The existing submission form, voting logic, and shared navigation and footer remain in place.

`node node_modules/vitest/vitest.mjs run --maxWorkers=2 --testTimeout=20000` passed all 134 tests. TypeScript passed. Chrome checked 320–1920px, RTL, keyboard week switching and countdown restoration, invalid and valid URL form handling, and private populated rankings at six widths. Actual browser zoom was not tested. No migration was required.

## 12 December 2026 — Image-free homepage redesign

Applied the Unslop and UI UX Pro Max guidance to the real homepage. The hero uses the existing SubmitFarm blue as a solid background, a white two-line title, and a single URL form. It stacks on mobile and pairs the headline and form on desktop. The board occupies its own section, the empty state keeps its browse link beside the message when space permits, and the directory section uses rules and links with shared page alignment. No artwork was included.

Chrome verified 320–1920px, both sides of the new breakpoint, RTL, 44px controls, keyboard navigation, the live countdown across board views, and invalid and valid form paths. All 22 focused homepage, voting, and submission tests passed. Browser zoom was not separately tested. The shared header, footer, listing logic, and database were outside this change.

## 12 December 2026 — Launch board-first homepage

Reviewed the public ProductsFarm homepage and applied its URL-first and weekly-feed structure using SubmitFarm's own Newsreader and Geist, blue accent, copy, and content. The URL form is centered, current launches use a single ranked list, and the directory panel and any real past results sit beside the board on desktop and below it on phones. The existing empty state, opening and closing countdown, and All time view remain connected. This change adds no ads, demo records, or schema changes.

All 134 Vitest checks passed with two workers and a 20-second test timeout. Targeted ESLint passed. Chrome verified both sides of the 901px sidebar breakpoint, a 320–1920px range, the brand fonts and color, keyboard week switching and countdown restoration, and valid and invalid form submissions.

Removed the desktop inline style so “Get discovered.” always appears on the second line. Chrome verified both phrases fit and the countdown stays visible at six widths from 320px to 1920px.

Unified the homepage display typography with the existing Instrument Serif wordmark by inheriting the site display font and removing the Newsreader import. Chrome verified the loaded display face, two-line heading, controls beside the board title at 393px, and countdown across six phone and desktop widths from 320px to 1920px.

## 13 December 2026 — Homepage introduction

Applied the approved introduction above the URL form and in the Markdown homepage through a shared copy constant. All 12 homepage and Markdown route tests passed. Chrome checked the text wrapping and clearance above the URL form at 320, 393, 640, and 1440px, with the voting countdown present.

Shortened the shared introduction to 112 characters. Chrome measured three lines on phones and two at 640px and 1440px, with the form and countdown visible. All 12 homepage and Markdown route tests passed again.

Made both phrases of the Instrument Serif hero headline bold using the browser's synthesized weight. The phrases share a line at 901px and above and stack at narrower widths. Chrome checked eight widths from 320px to 1920px with no overflow and the voting timer visible.

Restored regular weight on desktop after the owner's visual feedback. Chrome checked the one-line regular heading from 901px to 1920px and the two-line bold heading below 901px, with the timer visible throughout.

Updated the All Products introduction in HTML, metadata, and Markdown. The copy reflects maker names, name search, and category and pricing filters supported by the catalog. All 32 catalog, homepage, and Markdown route tests passed.

Replaced the shared discovery navigation with Products, Top, Recent, Upcoming, and Weeks, with an ink underline on the current page. Chrome verified all five destinations and active states at 320–1440px. Updated a workflow test that still expected the old All Products Markdown introduction. All 28 catalog and workflow tests passed.

Raised discovery tab text to medium and the active tab to semibold. Chrome verified the five tabs still fit on one line and the dark underline remains visible at 320, 393, 768, and 1440px.

## 13 December 2026 — B17 directory research for approval

Reviewed the project plans, existing catalog and local MCP. Added [directory research](research/directories/README.md) and a [134-row master dataset](research/directories/master.csv) with official evidence, Top 30 and a proposed 10-entry pilot. All 13 catalog entries matched by ID and hostname. Checked official public pages, reviewed deeper primary documentation for 42 candidates and sampled 14 direct outbound links across seven directories. Documented the Ahrefs free DR3 and DR4 batch API, default throttle and attribution. Scores remain unknown pending an API key.

Python CSV checks passed for unique domains, catalog mappings, entry URLs, rank and pilot coverage, evidence dates, sanitized sources and backlink sample counts. This research used public reads. No external submissions, purchases, database changes or runtime changes were made. B17 remains partial pending owner approval, maintained pilot guides and observed pilot outcomes. The next step is owner review of the roster and eligible pilot products. B18 remains pending.

### Private Ahrefs enrichment and free pilot revision

Official free Ahrefs DR3 and DR4 batch requests each returned 134 ratings. Preserved exact hostnames and retrieval timestamps. Stored ratings and the revised 30-entry ranking in Git-ignored local research files with Ahrefs attribution. Classified all 134 candidates by submission route and selected 10 with documented free paths to publication, including owner-led cases. Rechecked the relevant operator terms and updated the dataset where the free, badge, queue, or review details changed. Pilot approval and external verification remain pending. No product submissions, purchases, database changes or runtime changes were made.

### Versioned pilot guides and first live test packet

Prepared [ten version 1.0.0 guides](research/directories/guides/README.md), the [pilot product preflight](research/directories/guides/pilot-products.md) and the [exact CurlShip approval packet](research/directories/guides/curlship-approval.md). Reviewed official terms, developer contracts, public form markup, and verified name/domain and duplicate evidence using public reads. BuildVoyage terms restrict submission to the maker or a team member. PeerPush and Tools Rodeo browser automation permission remains unknown. Confirmed Zipora already has live PeerPush and Tools Rodeo listings. Its Product Hunt badge links to a product record that still needs owner-side verification. CurlShip returned no public matches for either candidate in its catalog API. Zipora’s canonical URL and published contact were verified.

Python checks passed for all ten guides, local links, the exact two-field Free payload and current local MCP length limits, Git exclusions for both private research files, and no tracked runtime changes. No sends, draft creation, badge installation, purchases or database writes occurred. B17 remains partial pending approval of the one Free Zipora request, a fresh duplicate check, and independently verified pilot outcomes.

### First live B17 pilot accepted and verified

The owner approved one Free CurlShip request for Zipora. After three public searches returned no duplicates, the existing SubmitFarm stdio MCP prepared the exact packet, called the approved send tool once and read back the persisted outcome. The adapter returned HTTP 201 and listing ID 15794. Public list and single-record reads returned HTTP 200 for the Free listing, and the signed-out listing page returned HTTP 200. Both rendered outbound links pointed to the Zipora website with `ref=curlship` and had `rel="noopener nofollow"`. The exact tracked product URL returned HTTP 200. [Read-only execution evidence](research/directories/guides/curlship-live-evidence.md)

CurlShip had not assigned a category at the initial readback. No upgrade, badge action, second submission, other directory submission or application change occurred. B17 remains partial. The next external pilot action requires a separately approved destination and eligible product.

### Public directory catalogue expansion

Implemented [the public catalogue](DIRECTORY_CATALOG.md) from 134 researched candidates, with 121 verified official icons, ten public submission guides, and individual directory pages. Preserved the existing directory URLs, MCP registry, submission preparation and Markdown parity. Added server-rendered search, category, pricing and submission filters, sorting, and paging. Only CurlShip is marked live-tested by SubmitFarm.

Targeted ESLint, TypeScript, Markdown route tests, MCP build and stdio smoke, and the production build passed. The build generated 134 directory detail routes. No new submission adapter, external write, badge, checkout or payment was added. The private ratings and API key stay out of Git. Production snapshot provisioning awaits separate authorization after automatic review blocked the Vercel transfer. Without the snapshot the site displays Unknown for both ratings.

Local Chrome checked both pages at 320, 375, 768 and 1440 pixels, including icons, keyboard navigation, filters, rating sorting, pagination, Markdown and the not-found state. The local snapshot check matched all 268 values without logging scores.

### Verified directory ratings in production

After explicit owner approval, added `DIRECTORY_RATING_SNAPSHOT` as an encrypted Production variable for the existing SubmitFarm Vercel project. The payload contains only 134 verified hostnames, both Ahrefs scores, and the shared 13 December 2026 UTC retrieval date. The Ahrefs key, research CSV, private rankings and other workspace files were excluded. The exact-host lookup shipped in `eb647ca`. TypeScript, scoped ESLint, all three Markdown route tests and a local comparison of all 268 values passed.

Vercel production reached Ready. Signed-out checks matched both ratings on CurlShip, Launch Llama and LinkCentre detail pages and Markdown output, including linked Ahrefs attribution. Verified both rating sort orders on pages 1, 2 and 7, the 134-entry catalogue count, search, combined category/pricing/submission filters, the tested-MCP filter and filtered Markdown. All six tested raw snapshot, research-file and raw API paths returned HTTP 404. No submission workflows or payment behavior changed.

### Single-page directory catalogue

Removed catalogue pagination and made descending DR4 the default. All matching directories now share one visible linked Ahrefs attribution header, with attribution beside each rating pair on individual details. The Markdown catalogue preserves the full filtered and sorted list and links to each directory for its attributed ratings.

TypeScript, scoped ESLint and all three Markdown route tests passed. Chrome verified all 134 entries on one page at 320px and 1440px, DR4 and DR3 ordering, search, one shared attribution during scrolling, no overflow, and directory Markdown.

### Directory catalogue presentation

Refined the public index with a centered SubmitFarm hero, compact rows, rating badges, quick filters, preparation links and directory questions. Added link-attribute filters based on public samples and the existing CurlShip pilot. Unknown attributes remain explicit. Preserved the one-page catalogue, descending DR4 default, linked Ahrefs attribution, detail pages and Markdown filtering. The redesign adds no campaign checkout or submission changes.

Scoped ESLint, TypeScript and all three Markdown route tests passed. Local Chrome verified the redesigned layout at 320px, 390px, 768px and 1440px, all 134 entries, rating order, link filters, questions, detail navigation and Markdown. Tightened hero and filter spacing after reviewing the desktop and mobile screenshots.

### Full-width directory and website links — 14 December 2026

Expanded the directory catalogue to the viewport width and made row arrows link directly to official websites on desktop and mobile. Directory names lead to local details. Moved the linked Ahrefs credit into the results header and included official website links in Markdown. Scoped ESLint, TypeScript and the three Markdown route tests passed.

Chrome verified the full-width catalogue at 320, 390, 1440 and 1920 pixels, all 134 official arrow targets, same-tab navigation, internal title links and linked attribution in HTML and Markdown.

### Directory submission landing page — 14 December 2026

Published the public landing page implementation in `app/submit-to-directories/page.tsx` and scoped styles in `app/theme.css`. Shared campaign copy and the directory Markdown twin live in `lib/directories`. The page reuses verified catalogue icons and count, site navigation, footer and authentication. It keeps the local MCP brief under a disclosure and includes the proposed three-step campaign workflow, comparison and 14-question FAQ.

Updated shared directory offers and active pricing documents to Starter $29, Growth $49 and Complete $79. All three are Coming soon. Starter remains first in the release order. The next campaign work is the approved pilot and coverage sequence in BUILD_PLAN.md. Product launch prices stay outside this pricing change.

Scoped ESLint, TypeScript and all three Markdown route tests passed. Chrome verified layouts and loaded assets at 320, 375, 390, 768 and 1440 pixels, plus RTL at 320, 720 and 1440 pixels. Checks covered equal desktop pricing cards, fonts, metadata, anchors, keyboard FAQ access, the signed-out sign-in link, local brief preparation and Markdown. The full signed-in purchase path awaits hosted campaign commerce and product selection.

Official assistant icons were sourced from the [Claude Code documentation](https://code.claude.com/docs/en/overview), the [Codex product page](https://openai.com/codex/) and [Google Antigravity’s press assets](https://antigravity.google/press).

### Directory submission landing page redesign — 14 December 2026

Reworked the hero into a headline and a linked preview of five researched directories. Kept the SubmitFarm blue and Instrument Serif identity and used the existing catalogue assets. Reorganized the workflow, comparison and FAQ visually, and added motion that respects reduced-motion preferences.

Scoped ESLint, TypeScript and all three Markdown tests passed. Chrome checked 320, 375, 390, 768, 1024 and 1440 pixels, along with RTL, reduced motion, visual assets, desktop card heights, touch targets, anchors and keyboard FAQ access. The directory filtering and local brief Playwright test passed. Taste's separate checker returned GATE ERROR because its Chrome process did not start, so its copy and layout reports were unavailable.

### Homepage landing page redesign — 14 December 2026

Redesigned the intended route, `/`, with a split desktop hero, stacked mobile launch form, grouped board header and voting status, and clearer visual separation for the directory rail and launch guide. Restored the approved directory submission landing page from before the separate redesign.

Scoped ESLint, TypeScript, and 12 homepage and Markdown tests passed. Local Chrome passed at 320, 375, 390, 768, 1024 and 1440 pixels. The browser checked the hero form route, weekly menu keyboard access, all-time view, voting status and reduced motion. The local board displayed its empty state. The homepage tests cover populated genuine-record rendering and voting window transitions.

### Homepage redesign rollback — 14 December 2026

Restored the homepage and its styles to the approved version at `00b89a6`. The application, component and library trees match that release. All 12 homepage and Markdown tests passed.

### Directory submission landing page refinement — 14 December 2026

Refined the existing hero, catalogue preview, section spacing and pricing cards. The mobile comparison uses stacked tasks with labeled columns. The build preview banner is hidden on this route. The local MCP brief disclosure and Markdown explain how the browser tool relates to the planned paid campaigns. All three plans remain coming soon.

TypeScript, scoped ESLint and three Markdown route tests passed. Chrome passed at 320, 375, 390, 680, 768, 1024 and 1440 pixels. Checks covered pricing alignment, the responsive table, keyboard FAQ, the local brief, the sign-in entry and banner visibility on the directory campaign page and pricing page.

### Global typography standardization — 14 December 2026

Switched the app to locally optimized Instrument Serif Regular and Instrument Sans Variable. Shared CSS and Tailwind tokens now cover body, display and monospace roles. Removed legacy font imports and unused font dependencies. Updated type roles for product names, cards, navigation, pricing, forms and Clerk. Font files and OFL licenses are included with the app. B18 awaits owner review.

TypeScript, scoped ESLint, 12 homepage and Markdown tests, and frozen lockfile validation passed. Local Chrome verified computed families, representative weights, both loaded font faces and document overflow on 14 public page types at 320, 375, 390, 768 and 1440 pixels. Dashboard and admin were checked signed out. The screenshot comparison uses the same private browser test draft on the product wizard.

### Shared site spacing pass - 14 December 2026

Used Impeccable layout guidance to standardize page gutters and heading gaps, reduce excess top padding on small screens, align footer link columns, and keep consistent space between the weekly board and home sections.

All 12 homepage and Markdown tests passed. Local Chrome verified the homepage, product list, catalogue, campaign page, submission entry and pricing at 320, 390, 768, 1024 and 1440 pixels. The remaining shared-layout checks run against the production release because the local development server returned 404 for the auth entry during this run.

### Directory campaign pricing cleanup — 14 December 2026

Removed the product selection placeholder and its sign-in link from the directory campaign pricing section. The plans now follow the heading directly. The Markdown page reflects the removal. TypeScript, scoped ESLint and the three Markdown route tests passed.

### Homepage reference spacing — 14 December 2026

Measured the supplied 1920px reference and applied its spacing to the matching homepage sections. The desktop launch form is 576px wide, the board and sidebar use a 32px gap, and launch rows have a 104px minimum height. The lower guide and launch form follow the wider homepage gutters.

Chrome verified 320, 390, 768, 1024, 1440 and 1920 pixels, including no horizontal overflow, the weekly countdown and All time navigation. All 12 homepage and Markdown tests passed.

## 14 December 2026 - Step 4 badge sizing

- Compared the ProductsFarm screenshot and its 220 × 48 px embed with the existing SubmitFarm badge assets. Adjusted the Step 4 preview tile to 246 × 84 px at full size and reused the shared badge dimensions in the preview and embed.
- Seven badge tests passed with `node node_modules/vitest/vitest.mjs run tests/badges.test.ts tests/launch-badge.test.ts`. A Chromium layout check using the app stylesheet and both real badge assets passed at 1440, 390 and 320 px. The local full-wizard browser check timed out connecting to the dev server.

## 15 December 2026 - B18 private campaign products (partial)

- Added package-specific entry links from the directory plans and matching public Markdown. The signed-in workspace can copy facts from an owned product, import a website with the existing scraper, fall back to manual entry, review details, and reopen or edit a private save for that package. Package choice uses the existing Clerk return URL and persists in the private record.
- Added the authenticated campaign product API, its typed database contract, and migration `202612150014_directory_campaign_products.sql`. Writes target only the separate owner-controlled table. Application queries and RLS enforce ownership, source eligibility and disabled-identity access. Saved edits use revision checks. Hosted migration 014 remains unapplied pending approval.
- Local checks passed. The Next.js production build completed. ESLint passed on changed TypeScript. Vitest passed 139 tests in 22 files, including embedded PostgreSQL migration and permission checks. A Chromium component check at 320, 390 and 1440 px verified selection, import, manual fallback, edits, package preservation and private save requests with mocked API responses.
- Remaining acceptance after migration approval: real Clerk sign-in return and two-account save, reload and edit in the intended hosted environment, with no public exposure. Checkout, remote MCP access and directory execution remain pending.

## 15 December 2026 - Migration 014 hosted approval preflight

- Ran the read-only catalog checks in the Supabase SQL Editor for SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`). All nine returned true, including absence of conflicting campaign table/index names and presence of the expected columns, UUID keys, RLS, functions, revision trigger and grants. Migration 014 was unchanged and remains unapplied.
- Revised the B18 SQL acceptance script to use unique per-run fixtures in a rollback-only transaction. It compares the exact source product row before and after, checks for launch rows associated with its fixtures, and scopes stale/cross-account writes to fixture IDs. The embedded PostgreSQL suite passed with an unrelated product already present and confirmed the unrelated row was preserved. Three focused test files passed, seven tests total.
- Production read-only checks returned 401 for anonymous campaign reads and 404 for private Markdown. All three package cards still show Coming soon. Hosted CRUD, stale-write, two-account and public-surface verification await the owner's migration confirmation. B19 remains blocked.

## 15 December 2026 - B18 hosted production acceptance

- Owner confirmed migration 014 on SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`). Six read-only SQL Editor checks passed for the table and enabled RLS, three valid indexes, three owner-only policies, the enabled before-update revision trigger, anonymous grant denial and authenticated column restrictions.
- Used two distinct temporary Clerk accounts through real ticket sign-ins on `https://submit-farm.vercel.app`, with no mocked API or database responses. The Growth and Complete package selections survived sign-in. The owner saved a new private product and a separate copy of an owned unpublished product, reopened the saved data after refresh and a new sign-in, and edited it. Revision advanced from 1 to 2. A stale tab returned 409 and did not overwrite the saved edit.
- The second account received an empty list for the owner fixtures. Its app edit returned 409 and foreign-source create returned 404. Direct Supabase requests using its actual Clerk JWT could neither select nor update the owner rows. The owner's direct query saw both rows. Anonymous app reads and writes and anonymous Data API reads returned 401.
- Checked the live launch board, All Products, filtered search, sitemap, public Markdown twins and private/direct product routes. Neither the private website nor saved description was exposed. Private Markdown and the would-be product detail returned 404. The owner source stayed in draft with its original facts, the campaign website remained available through the launch website check, the launch wizard loaded and Zipora's public listing remained accessible. All directory packages remain Coming soon.
- Cleanup verified so far: both temporary Clerk users return 404 and the unpublished fixture source is absent from launch storage. Hosted fixture inventory showed two private campaign records, two profiles and two identity mappings, zero launch products and zero tombstones. The configured service role lacks DELETE on the campaign table. Permanent removal of the six remaining disposable rows in SQL Editor awaits action-time confirmation.
- B19 remains blocked pending the owner's approval of the B18 verification report.

## 15 December 2026 - B18 Done

- The owner accepted the B18 production report and ran the transaction-protected cleanup in SubmitFarm-dev. Independently repeated the read-only fixture checks and found zero campaign products, identity mappings, profiles, tombstones and launch products in the fixture scope. The two disposable Clerk users and unpublished source draft had already been removed.
- The hosted database still showed six nonfixture profiles and two nonsample products. Zipora was published with its genuine owner and its 14 December 2026 launch week and one booking. No acceptance fixture bookings or votes were present. Zipora returned HTTP 200 in production HTML and Markdown. These checks were read-only.
- B18 is Done. The [B19 matching and batch approval plan](B19_DIRECTORY_MATCHING_PLAN.md) is ready for review. B19 implementation awaits explicit owner approval. Purchasing remains disabled.

## 15 December 2026 - B19 directory matching and batch review

- The owner approved the B19 plan at `316e79b`. Added a private matching workspace from saved B18 products, stable ranking from catalogue and guide evidence, eligibility and owner-action reasons, duplicate and shared-intake checks, and selection, removal and final review. Ready coverage is reported separately from research and owner-assisted routes. The public CurlShip index is read without sending private product facts. The documented GET verified Zipora's existing listing 15794.
- Prepared migration `202612150015_directory_matching_batches.sql` with owner-only reads, immutable product-revision snapshots and controlled approval/cancel functions. The local PostgreSQL simulator exercised exclusive claims, replay, lease expiry, stale revisions and cancellation. The deployed app has no simulator or external write endpoint. Approval is disabled while the hosted migration is absent.
- The Next.js production build passed. Vitest passed 146 tests in 24 files with two workers, including B18, launch and scraper regressions. A first run alongside the Next.js build timed out in the existing scraper route test; the two-worker rerun passed. ESLint passed on changed TypeScript. Chromium checks at 320, 390 and 1440 px verified selection, removal, final review, migration gating and simulated approval/cancellation with mocked UI responses.
- Migration 015 remains unapplied pending separate approval. Hosted batch persistence, cancellation and multi-account acceptance remain pending. Purchasing stays disabled and B21 awaits approval.

Production deployment of `9b475a4` reached Ready on Vercel. Live smoke checks confirmed the B19 match page redirects signed-out visitors to sign-in, anonymous GET and POST return 401, and private Markdown returns 404. The B18 account endpoint still requires sign-in, the public launch wizard returns 200, Zipora remains visible, and all three packages show Coming soon.

## 15 December 2026 - Migration 015 hosted approval preflight

- Ran the read-only preflight in the SubmitFarm-dev SQL Editor (project `lwhwmuykcrdgncjxjhvd`). Ten checks passed for available object names and signatures, B18 column/key compatibility, the exact B18 owner policies and revision trigger, identity functions, role permissions, DDL privileges and PostgreSQL built-ins. The migration SQL is unchanged and awaits owner execution.
- Updated the B19 SQL acceptance test to generate fresh subjects, profile handles, product/batch UUIDs and a reserved test hostname per run. The transaction rolls back all fixtures. Embedded PostgreSQL validated the preflight, all six read-only postflight checks and the simulation. The test preserved unrelated launch, campaign, batch and task rows. All eight focused tests passed and changed TypeScript passed ESLint.
- The SQL Editor runbook links the exact migration, preflight and postflight. Hosted two-account production acceptance follows owner confirmation. Purchasing and remote MCP execution remain disabled. B21 is blocked.

## 15 December 2026 - B19 hosted production acceptance

- Confirmed all six migration 015 postflight checks in the SubmitFarm-dev SQL Editor. Used two disposable Clerk accounts, real browser sessions on production Vercel and hosted Supabase. No application or database responses were mocked.
- Saved and edited private B18 products and verified package preservation through sign-in. The live matcher returned package limits of 30, 60 and 100, rejected an over-limit review, identified one eligible ready intake from 134 researched entries, and distinguished owner-assisted destinations. Shared intake routes were grouped. Zipora's existing CurlShip listing excluded it from the eligible batch. In the browser, selecting, removing and reselecting CurlShip produced the expected final review.
- Two simultaneous approvals for the same intake returned 201 and 409. Replaying the winning approval returned the same batch with 200. Replaying it with a different digest returned 409. After the saved product advanced from revision 1 to 2, stale approval returned 409. A fresh Clerk sign-in reopened the original revision-1 snapshot. Cancellation persisted, replayed safely, preserved the snapshot and released the unused intake.
- A second account could not read, match, approve or cancel the owner's records. The hosted Data API returned no foreign rows, denied direct snapshot updates for both accounts and denied anonymous reads. Anonymous app requests returned 401. Private Markdown routes returned 404. The sitemap and public Products Markdown excluded the tested private data. The launch wizard and new-website eligibility check worked. Zipora remained published and readable in Markdown.
- Approval produced one private batch and one task. The hosted task ended cancelled with no request ID, lease token or expiry. Supabase confirmed that anonymous, authenticated and service roles cannot invoke either simulation function. The public packages remained Coming soon with no checkout, and approval created no payment entitlement. Only the embedded PostgreSQL test exercised the simulator. No external submission was executed.
- The hosted browser acceptance and the embedded database suite passed. Read-only cleanup inventory found three private products, one cancelled batch, one unleased cancelled task, two identity mappings and two profiles. It found zero launch records or identity tombstones in fixture scope. The fixture-specific cleanup draft passed an embedded PostgreSQL rehearsal. All seven fixture counts reached zero, an unrelated published record was preserved and a repeat run failed closed. The hosted fixtures and Clerk accounts await separate cleanup approval. Purchasing remains disabled. B21 awaits the owner's acceptance of this report.
