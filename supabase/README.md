# SubmitFarm database foundation (B02)

Target: the owner's hosted **SubmitFarm-dev** development project, not production. Clerk provides planned identity/session authentication; Supabase supplies PostgreSQL/storage. These scripts do not install Clerk, publish a product, create an actual Storage bucket, or implement the feedback/exchange/payment/weekly launch workflows.

## Applied development status

On 5 December 2026 both migrations and the rollback-only 61-assertion permission suite succeeded in project `lwhwmuykcrdgncjxjhvd` (SubmitFarm-dev, PostgreSQL 17.12). Postflight found 20 categories, seven RLS tables and zero retained product/profile/identity/staff fixtures/helpers. Do not rerun the core CREATE migration there. These instructions also document reproduction on a fresh explicitly identified development database. The website/Clerk client is not connected yet.

## B03 extension (applied to hosted development on 5 December 2026)

Local migration [202612050003_clerk_account_lifecycle.sql](migrations/202612050003_clerk_account_lifecycle.sql) adds caller-only account context and private deletion tombstones. [b03_identity_lifecycle.sql](tests/b03_identity_lifecycle.sql) tests idempotency, deletion-before-provision and revoked access, with rollback. Both B02 and B03 SQL suites pass locally against embedded PostgreSQL. Migration 003 and its rollback suite also passed on the hosted development project after explicit owner approval, with zero retained profiles/identities/blocks/helpers. Do not replay it. Native Clerk integration and actual signed-token/PostgREST tests remain pending; see [AUTH_SETUP.md](../AUTH_SETUP.md).

## Files and order

1. [202612050001_core_foundation.sql](migrations/202612050001_core_foundation.sql): five public data tables, private Clerk identity/staff tables, grants, RLS, policy helpers, service-only identity provisioning.
2. [202612050002_category_taxonomy.sql](migrations/202612050002_category_taxonomy.sql): the 20 existing product categories. No fictional makers, products, activity, credits or orders are seeded.
3. [b02_permissions.sql](tests/b02_permissions.sql): database-role/ownership/constraint test. It creates clearly named fixtures and helper functions inside a transaction and rolls them all back. It does not use real accounts or contact details.

Keep the migrations versioned. Run once in order on a fresh identified development database. Existing conflicting objects cause the first transaction to fail rather than dropping or overwriting an unknown schema. Do not resolve an error by dropping tables or disabling RLS. Inspect the failure and write a reviewed correction if necessary.

## Applying through the Supabase SQL Editor

1. Open the development project and verify its name/reference. Supabase dashboard sign-in is separate from your application's Clerk users. No account email or database password needs to be copied into these files.
2. Open SQL Editor and create a new query. Paste the entire first migration, including `begin` and `commit`. Review it, then run as the database owner. This creates new tables/access rules; it does not migrate existing customer records.
3. On success, run the entire second migration in a separate query.
4. Run the entire permissions test as one query in the same development project. It uses `SET LOCAL ROLE` and simulated claims to test the DB authorization boundary. Success returns `B02 permissions completed; all test fixtures/helpers rolled back.` An error means verification failed: capture the error text without secrets and stop. If running statements interactively after an error, `ROLLBACK` the failed test transaction before retrying; never remove its rollback or commit fixtures.
5. Record the actual project reference (not credentials), applied migration IDs, test result/date and any errors in BUILD_LOG.md. Only then can hosted B02 verification be marked complete. Running SQL tests is not end-to-end Clerk JWT/API verification; that is B03.

SQL Editor execution does not automatically register files in the Supabase CLI migration history. If adopting the CLI later, reconcile the already-applied versions using the provider's documented migration-repair workflow after checking the schema; do not blindly `db push` these files again. Do not manually modify Supabase's internal migration tables based on guessed schemas.

## Read-only post-apply checks

The exact final audit query is also saved as [b02_verify.sql](tests/b02_verify.sql).

Run after applying both migrations, as the owner:

```sql
select n.nspname as schema_name, c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where c.relkind = 'r' and (
  (n.nspname = 'public' and c.relname in
    ('profiles', 'products', 'categories', 'product_categories', 'product_assets'))
  or (n.nspname = 'app_private' and c.relname in ('identities', 'staff_members'))
) order by 1, 2;

select count(*) as categories from public.categories; -- expected 20
select count(*) as products from public.products;    -- expected 0 in a fresh project
select count(*) as profiles from public.profiles;    -- expected 0 in a fresh project
```

## Authorization model

- Clerk `sub` is text and maps privately to an internal UUID; it is not `auth.uid()` and does not require `auth.users`. B03 must configure Supabase's native Clerk third-party integration and use valid tokens. Never add unauthenticated endpoints that accept an arbitrary subject.
- `public.profiles` contains only public-profile fields. Country is nullable and explicitly public when supplied; collect consent before filling it. No email/provider subject/staff role is in that table.
- `app_private.identities` and `staff_members` have RLS and no client table grants. Keep `app_private` out of API exposed schemas. Do not grant admin through editable Clerk metadata. Bootstrap staff membership only through a reviewed trusted owner/server operation; this migration creates no staff user.
- Anonymous visitors see published, non-sample, non-future product rows, their public maker profiles/category links and approved asset records. Owners can additionally see their own private records. Authenticated staff can review rows but cannot directly write protected publication fields from the browser.
- Column grants restrict owner mutations to permitted draft/rejected metadata and public profile fields. Ownership, IDs, counters, status, timestamps, sample/bootstrap flags and asset approval are not writable by clients. Published metadata and account/product deletion await trusted lifecycle APIs.
- The service-only `provision_profile` function is idempotent per verified Clerk subject. Future B03 code must verify the real identity before passing it, use server-only service credentials and respect a disabled mapping. A retry never re-enables disabled identity or overwrites a profile.
- Website URL checks are stored-data shape checks, not DNS-aware SSRF protection or domain ownership proof. B05 must validate actual fetch targets, redirects and files. Category/asset mutation APIs need transaction/parent-state handling when publishing is added; do not treat these initial RLS policies as a complete concurrent publication workflow.
- Asset records start Pending, have constrained product-scoped object paths and allowed image formats/sizes. They do not prove a file exists or was scanned. No public bucket/object access policy is created yet; uploads, signed URLs and file approval belong to B05.
- Feedback challenges/credits, bookings/votes, entitlements, orders, directory campaigns and marketplace records are deliberately not scaffolded as fake working features in B02.

## Docker-free local verification

`pnpm test:db` runs the same SQL migration/test against development-only PGlite (embedded PostgreSQL), with Supabase role and `auth.jwt()` shims. It checks real SQL constraints, grants, RLS and rollback behavior without Docker or a hosted connection. The shim does **not** validate signatures, configured issuers, PostgREST, actual Storage policies or hosted project settings. Hosted SQL Editor tests and later B03 integration checks are still required.

## Scheduled founding Free publication

The release needs two scripts in this order on the same project used by Vercel.

1. Apply [migration 012](migrations/202612110012_scheduled_free_publication.sql) once after migration 011.
2. Run [the scheduler setup](operations/enable_scheduled_free_publication.sql) as the project database owner. The setup uses one named Supabase Cron job. Rerunning it updates that job. [Supabase Cron quickstart](https://supabase.com/docs/guides/cron/quickstart)
3. Check that `submitfarm-activate-free-launches` appears as active in **Integrations → Cron** and has a successful run. The job checks the database clock every minute and keeps future bookings private.

The private job records real publication time, updates one confirmed Free claim per product, and retries safely. It releases missed claims after the five-minute start window and shows a manual rebooking action in the maker dashboard. Review-blocked products stay private. Check the dashboard and both the launch board and All Products at the booked start. Never force the clock forward on hosted data to test activation.

## Weekly voting and rankings

1. Apply [migration 013](migrations/202612110013_weekly_voting.sql) once after migration 012.
2. Run [the vote closure setup](operations/enable_weekly_vote_closure.sql) as the database owner after enabling Supabase Cron for B10.
3. Confirm `submitfarm-close-weekly-votes` is active and runs successfully in **Integrations → Cron**. This is a separate job from scheduled publication and leaves the publication job in place.

The vote mutation stops at Monday midnight UTC regardless of Cron timing. The job saves final rankings from each ended week with activated launch records and can safely retry. The public archive reads the saved aggregate results. Individual votes and voter identities are private.

## B18 private directory campaign products

The read-only [migration 014 preflight](operations/preflight_directory_campaign_products.sql) returned nine passing checks in SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`) on 15 December 2026. The target names were available. Required UUID keys, columns, ownership helpers, the draft revision trigger, RLS and grants were present. Migration 014 is awaiting owner execution.

1. Confirm the project's reference in Supabase and verify it is the one configured for the production SubmitFarm site. Open **SQL Editor → New query**. Run the preflight again if the target or schema has changed. Continue only when all nine checks are true. If the target table is already present, inspect its state rather than replaying the migration.
2. Open a separate query and paste [the exact migration 014 SQL](migrations/202612150014_directory_campaign_products.sql) in full, from `begin;` to `commit;`. Run it once as the database owner. The transaction creates owner-only campaign storage, specifies RLS and grants, and reuses the existing revision function. It does not create a public product or a purchase.
3. Confirm SQL Editor reports success. Run the entire [B18 SQL acceptance script](tests/b18_directory_campaign_products.sql) separately if needed. It uses per-run fixture IDs and accounts, checks the exact source row and its fixture products, and rolls back every fixture. The success message is `B18 SQL acceptance passed; all fixtures rolled back.` If a statement fails, capture the error and check the transaction before retrying.
4. After confirmation, use two real authorized Clerk accounts against the deployed app. Save and reopen an owned-product copy and a new-site record. In two tabs of the owner account, save one edit and confirm the stale tab receives a conflict. Verify a different account cannot list or edit the saved record. Search the public board, All Products and their Markdown for a unique marker from the private record. The private Markdown route should return 404. Do not proceed to B19 before this passes.

## B19 directory review and approval storage

[Migration 015](migrations/202612150015_directory_matching_batches.sql) is prepared for owner review. It adds an owner-readable approval table and private simulation tasks. Approval and cancellation writes are restricted to server-only functions. Simulation claim and completion functions are callable by the database owner in local tests. Browser clients, the configured service role and the production app cannot invoke the simulator.

All ten [read-only preflight checks](operations/preflight_directory_matching_batches.sql) passed on SubmitFarm-dev (`lwhwmuykcrdgncjxjhvd`) on 15 December 2026. The batch schema is awaiting owner execution. Matching and review remain available from the B18 schema, and approval remains disabled until migration 015 is installed.

1. Confirm the hosted project reference before opening **SQL Editor → New query**. If the schema or target changed, rerun the preflight on the intended migration-014 database. All ten rows should be true before the first application.
2. Paste the [exact migration 015 SQL](migrations/202612150015_directory_matching_batches.sql), including `begin;` and `commit;`, into a separate query. Run the entire file once as the database owner. Stop and capture any error before retrying.
3. The [read-only postflight](operations/verify_directory_matching_batches.sql) should return six true rows after commit. Confirm successful execution for production acceptance.
4. Keep the [SQL simulation suite](tests/b19_directory_matching_batches.sql) in one transaction from `begin;` through its `rollback;`. Every run uses fresh fixture identities, IDs and a reserved test hostname. The embedded test verifies unrelated launch, campaign, batch and task rows remain unchanged.
5. After confirmation, verify matching and approval with two real production accounts. Reopen an approved batch, reject duplicate intake and stale-revision attempts, cancel the batch, and verify cross-account isolation. Confirm that approval stores a private plan with no checkout, entitlement or external execution. Purchasing and remote MCP execution remain disabled. B21 waits for B19 production acceptance.

The engine is a pinned dev dependency and never imported by the website or production MCP. Existing preview records are not switched to this database in B02. Test fixture data is not retained, and no live directory request is sent.

Current progress: [BUILD_PLAN.md](../BUILD_PLAN.md), [BUILD_LOG.md](../BUILD_LOG.md). Hosted application is not claimed until recorded there. No secret values belong in repository docs or test output.
