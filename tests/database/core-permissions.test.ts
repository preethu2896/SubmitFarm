import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { expect, test } from 'vitest';

test('B02/B03 migrations, role policies and identity lifecycle execute in embedded PostgreSQL', async () => {
  const db = await PGlite.create();
  try {
    // Supabase supplies these roles/auth.jwt() in hosted projects. This shim tests
    // SQL permission behavior only; it does not validate Clerk JWTs or PostgREST.
    await db.exec(`
      create role anon nologin;
      create role authenticated nologin;
      create role service_role nologin bypassrls;
      create schema auth;
      create function auth.jwt() returns jsonb language sql stable as $$
        select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
      $$;
      grant usage on schema auth to anon, authenticated, service_role;
      grant execute on function auth.jwt() to anon, authenticated, service_role;
    `);
    const files = (await readdir('supabase/migrations')).filter(file => file.endsWith('.sql')).sort();
    expect(files).toEqual([
      '202612050001_core_foundation.sql',
      '202612050002_category_taxonomy.sql',
      '202612050003_clerk_account_lifecycle.sql',
      '202612060004_account_drafts.sql',
      '202612060005_draft_assets.sql',
      '202612060006_moderation_and_submissions.sql',
      '202612060007_test_drive_challenges.sql',
      '202612070008_test_drive_active_identity.sql',
      '202612090009_page_02_product_metadata.sql',
      '202612100010_launch_week_preview.sql',
      '202612100011_founding_free_launch.sql',
      '202612110012_scheduled_free_publication.sql',
      '202612110013_weekly_voting.sql',
      '202612150014_directory_campaign_products.sql',
      '202612150015_directory_matching_batches.sql',
    ]);
    for (const file of files) {
      if (file === '202612150014_directory_campaign_products.sql') {
        const preflight = await db.query<{ label: string; ready: boolean }>(
          await readFile('supabase/operations/preflight_directory_campaign_products.sql', 'utf8'),
        );
        expect(preflight.rows).toHaveLength(9);
        expect(preflight.rows.filter(row => !row.ready)).toEqual([]);
      }
      if (file === '202612150015_directory_matching_batches.sql') {
        const preflight = await db.query<{ label: string; ready: boolean }>(
          await readFile('supabase/operations/preflight_directory_matching_batches.sql', 'utf8'),
        );
        expect(preflight.rows).toHaveLength(10);
        expect(preflight.rows.filter(row => !row.ready)).toEqual([]);
      }
      await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'));
      if (file === '202612150015_directory_matching_batches.sql') {
        const postflight = await db.query<{ label: string; ready: boolean }>(
          await readFile('supabase/operations/verify_directory_matching_batches.sql', 'utf8'),
        );
        expect(postflight.rows).toHaveLength(6);
        expect(postflight.rows.filter(row => !row.ready)).toEqual([]);
      }
    }
    await db.exec(await readFile('supabase/tests/b02_permissions.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/b03_identity_lifecycle.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/b04_drafts.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/b05_draft_assets.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/b06_moderation.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/b09_page02_metadata.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/launch_week_preview.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/founding_free_launch.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/scheduled_free_publication.sql', 'utf8'));
    await db.exec(await readFile('supabase/tests/weekly_voting.sql', 'utf8'));
    // Exercise the rollback suite with unrelated launch data already in place.
    await db.exec(`
      select public.provision_profile('user_b18_unrelated', 'b18-unrelated', 'Unrelated maker');
      insert into public.products (id, maker_id, slug, name, website_url)
      select 'b1800000-0000-4000-8000-000000000099', profile_id, 'b18-unrelated-product',
        'Unrelated product', 'https://b18-unrelated.example'
      from app_private.identities where clerk_subject = 'user_b18_unrelated';
    `);
    const unrelated = () => db.query(
      "select to_jsonb(p) as product from public.products p where id = 'b1800000-0000-4000-8000-000000000099'",
    );
    const beforeB18 = await unrelated();
    expect(beforeB18.rows).toHaveLength(1);
    await db.exec(await readFile('supabase/tests/b18_directory_campaign_products.sql', 'utf8'));
    await db.exec(`
      insert into public.directory_campaign_products (id, maker_id, package_id, data)
      select 'b1900000-0000-4000-8000-000000000090', profile_id, 'growth',
        '{"name":"Unrelated campaign","website":"https://unrelated.example"}'
      from app_private.identities where clerk_subject = 'user_b18_unrelated';
      insert into public.directory_campaign_batches (id, campaign_product_id, maker_id, product_host, product_revision, snapshot, digest)
      select 'b1900000-0000-4000-8000-000000000091', id, maker_id, 'unrelated.example', revision, '{}', repeat('a',64)
      from public.directory_campaign_products where id = 'b1900000-0000-4000-8000-000000000090';
      insert into app_private.directory_batch_tasks (batch_id, directory_id, intake_key, position)
      values ('b1900000-0000-4000-8000-000000000091', 'existing', 'example.test/b', 1);
    `);
    const unrelatedBatches = () => db.query(`
      select to_jsonb(p) as product, to_jsonb(b) as batch, to_jsonb(t) as task
      from public.directory_campaign_products p
      join public.directory_campaign_batches b on b.campaign_product_id = p.id
      join app_private.directory_batch_tasks t on t.batch_id = b.id
      where b.id = 'b1900000-0000-4000-8000-000000000091'
    `);
    const beforeB19 = await unrelatedBatches();
    expect(beforeB19.rows).toHaveLength(1);
    await db.exec(await readFile('supabase/tests/b19_directory_matching_batches.sql', 'utf8'));
    expect((await unrelatedBatches()).rows).toEqual(beforeB19.rows);
    const retainedB19 = await db.query<{ count: number }>(
      "select count(*)::integer as count from public.profiles where handle like 'b19-a-%' or handle like 'b19-b-%'",
    );
    expect(retainedB19.rows[0].count).toBe(0);
    expect((await unrelated()).rows).toEqual(beforeB18.rows);
    await db.exec(`
      delete from public.directory_campaign_products where id = 'b1900000-0000-4000-8000-000000000090';
      delete from public.products where id = 'b1800000-0000-4000-8000-000000000099';
      delete from app_private.identities where clerk_subject = 'user_b18_unrelated';
      delete from public.profiles where handle = 'b18-unrelated';
    `);
    // Reproduce hosted drift (RPC missing its guard), then exercise the corrective migration.
    const definition = await db.query<{ body: string }>(
      "select pg_get_functiondef('public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz)'::regprocedure) as body",
    );
    const unguarded = definition.rows[0].body.replace(/ if not exists \(select 1 from app_private\.identities[\s\S]*? end if;\n/, '');
    expect(unguarded).not.toContain('ACCOUNT_DISABLED');
    await db.exec(unguarded.replace(/\n/g, '\r\n'));
    const repair = await readFile('supabase/migrations/202612070008_test_drive_active_identity.sql', 'utf8');
    await db.exec(repair);
    await db.exec(repair); // Retry is safe; it must not duplicate the guard.
    await db.exec(await readFile('supabase/tests/b07_test_drives.sql', 'utf8'));
    const blocks = await db.query<{ count: number }>('select count(*)::integer as count from app_private.identity_blocks');
    expect(blocks.rows[0].count).toBe(0);
    const products = await db.query<{ count: number }>('select count(*)::integer as count from public.products');
    const profiles = await db.query<{ count: number }>('select count(*)::integer as count from public.profiles');
    const categories = await db.query<{ count: number }>('select count(*)::integer as count from public.categories');
    expect(products.rows[0].count).toBe(0);
    expect(profiles.rows[0].count).toBe(0);
    expect(categories.rows[0].count).toBe(20);
    const helpers = await db.query<{ count: number }>(
      "select count(*)::integer as count from pg_proc where proname like '_b02_%'",
    );
    expect(helpers.rows[0].count).toBe(0);
  } finally {
    await db.close();
  }
}, 60_000);
