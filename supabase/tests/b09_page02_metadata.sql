-- Page 02 database verification: extended metadata constraints, reserved-slug & source-draft
-- enforcement, max-3 categories + cross-product UPDATE trigger, atomic RPC rollback safety,
-- isolated product_launch_comments RLS/grants across roles & lifecycle states, and 32 KiB Unicode drafts.
begin;

do $$
declare
  maker_a uuid;
  maker_b uuid;
  admin_u uuid;
  draft_a uuid;
  prod_a uuid;
  prod_b uuid;
  cat_count integer;
  c_text text;
  rpc_res record;
  unicode_blob text;
begin
  -- Verify launch_comment column was removed from public.products
  if exists (
    select 1
    from pg_attribute
    where attrelid = 'public.products'::regclass
      and attname = 'launch_comment'
      and not attisdropped
  ) then
    raise exception 'public.products must not expose a launch_comment column';
  end if;

  maker_a := public.provision_profile('user_p2_a', 'p2-maker-a', 'Page2 Maker A');
  maker_b := public.provision_profile('user_p2_b', 'p2-maker-b', 'Page2 Maker B');
  admin_u := public.provision_profile('user_p2_admin', 'p2-admin', 'Page2 Admin');
  insert into app_private.staff_members (profile_id, staff_role) values (admin_u, 'admin');

  -- Reserved slug rejection in direct SQL
  begin
    insert into public.products (maker_id, slug, name, tagline, description, website_url, status)
    values (maker_a, 'admin', 'Bad Slug', 'Valid tagline line here', 'Valid description over twenty characters long.', 'https://badslug.example.com', 'draft');
    raise exception 'Reserved slug should have been rejected by DB constraint';
  exception when check_violation then
    null;
  end;

  -- Save a large Unicode account draft (~25 KB JSONB, safely within 32768-byte limit)
  unicode_blob := repeat('é漢🚀\"', 3000);
  insert into public.account_drafts (maker_id, data)
  values (
    maker_a,
    jsonb_build_object(
      'website', 'https://p2-legacy.example.com',
      'name', 'P2 Legacy',
      'tagline', 'Backward compatible pitch',
      'description', substr(unicode_blob, 1, 2000),
      'category', 'productivity',
      'pricing', 'Free',
      'audience', substr(unicode_blob, 1, 500),
      'alternatives', substr(unicode_blob, 1, 500),
      'launchComment', substr(unicode_blob, 1, 1500)
    )
  )
  returning id into draft_a;

  -- Reject > 32768-byte account_drafts payload
  begin
    insert into public.account_drafts (maker_id, data)
    values (maker_a, jsonb_build_object('website', 'https://too-big.example.com', 'blob', repeat('x', 33000)));
    raise exception 'Oversized >32768-byte account_drafts payload should have been rejected';
  exception when check_violation then
    null;
  end;

  -- Backward-compatible insert omitting extended columns receives safe defaults
  insert into public.products (maker_id, slug, name, tagline, description, website_url, source_draft_id, status)
  values (maker_a, 'p2-legacy-compat', 'P2 Legacy', 'Backward compatible pitch', 'Valid description over twenty characters long.', 'https://p2-legacy.example.com', draft_a, 'draft')
  returning id into prod_a;

  insert into public.products (maker_id, slug, name, tagline, description, website_url, status)
  values (maker_a, 'p2-second-prod', 'P2 Second', 'Second product tagline', 'Valid description over twenty characters long.', 'https://p2-second.example.com', 'draft')
  returning id into prod_b;

  -- Duplicate active source_draft_id rejected by products_active_source_draft_idx
  begin
    insert into public.products (maker_id, slug, name, tagline, description, website_url, source_draft_id, status)
    values (maker_a, 'p2-dup-draft-row', 'P2 Dup Draft', 'Duplicate draft tagline', 'Valid description over twenty characters long.', 'https://p2-dup.example.com', draft_a, 'pending_review');
    raise exception 'Duplicate active source_draft_id row should have been rejected';
  exception when unique_violation then
    null;
  end;

  -- Multi-category: 1, 2 distinct succeed; duplicate rejected by PK (23505); 3rd succeeds; 4th rejected by trigger (23514)
  insert into public.product_categories (product_id, category_slug)
  values
    (prod_a, 'productivity'),
    (prod_a, 'developer-tools');

  begin
    insert into public.product_categories (product_id, category_slug) values (prod_a, 'productivity');
    raise exception 'Duplicate category should have been rejected';
  exception when unique_violation then
    null;
  end;

  insert into public.product_categories (product_id, category_slug) values (prod_a, 'design');

  select count(*) into cat_count from public.product_categories where product_id = prod_a;
  if cat_count <> 3 then
    raise exception 'Expected 3 product categories, got %', cat_count;
  end if;

  begin
    insert into public.product_categories (product_id, category_slug) values (prod_a, 'analytics');
    raise exception '4th category should have been rejected';
  exception when check_violation then
    null;
  end;

  -- Same-product category UPDATE works when keeping count at 3
  update public.product_categories
  set category_slug = 'analytics'
  where product_id = prod_a and category_slug = 'design';

  -- Cross-product category UPDATE moving a row onto full 3-category product MUST fail
  insert into public.product_categories (product_id, category_slug)
  values (prod_b, 'design');

  begin
    update public.product_categories
    set product_id = prod_a
    where product_id = prod_b and category_slug = 'design';
    raise exception 'Cross-product UPDATE bypassing 3-category limit should have been rejected';
  exception when check_violation then
    null;
  end;

  -- Atomic replace_product_categories: rollback preserves existing 3 categories when invalid category supplied
  begin
    perform public.replace_product_categories(prod_a, array['productivity', 'ai', 'does-not-exist']);
    raise exception 'Invalid category in replace_product_categories should have failed';
  exception when foreign_key_violation then
    null;
  end;
  select count(*) into cat_count from public.product_categories where product_id = prod_a;
  if cat_count <> 3 then
    raise exception 'Existing categories must remain intact after failed atomic replacement, got %', cat_count;
  end if;

  -- Reject unknown platform, blank/overlong technology, non-string/unsafe social link
  begin
    update public.products set platforms = array['Symbian'] where id = prod_a;
    raise exception 'Invalid platform should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set technologies = array['t1','t2','t3','t4','t5','t6','t7','t8','t9','t10','t11','t12','t13'] where id = prod_a;
    raise exception 'Over 12 technologies should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set technologies = array[repeat('x', 41)] where id = prod_a;
    raise exception 'Over-40-char technology should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set technologies = array['  React  '] where id = prod_a;
    raise exception 'Untrimmed technology should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set social_links = '{"tiktok":"https://tiktok.com/@x"}'::jsonb where id = prod_a;
    raise exception 'Unknown social link key should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set social_links = '{"github": 123}'::jsonb where id = prod_a;
    raise exception 'Non-string social link value should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set social_links = '{"github": "javascript:alert(1)"}'::jsonb where id = prod_a;
    raise exception 'Unsafe social link URL scheme should have been rejected';
  exception when check_violation then null;
  end;

  begin
    update public.products set social_links = '{"github": "https://user:pass@github.com/acme"}'::jsonb where id = prod_a;
    raise exception 'Credentialed social link URL should have been rejected';
  exception when check_violation then null;
  end;

  -- Owner edits launch comment directly in draft state via RLS
  perform set_config('request.jwt.claims', '{"sub":"user_p2_a"}', true);
  set local role authenticated;
  insert into public.product_launch_comments (product_id, comment)
  values (prod_a, 'Initial draft note before submit');
  update public.product_launch_comments
  set comment = 'Updated draft note'
  where product_id = prod_a;
  select comment into c_text from public.product_launch_comments where product_id = prod_a;
  if c_text <> 'Updated draft note' then
    raise exception 'Owner should read and edit own launch comment while product is editable';
  end if;

  -- Owner cannot execute service-only RPCs
  begin
    perform public.replace_product_categories(prod_a, array['productivity']);
    raise exception 'authenticated role must not execute replace_product_categories';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Reject >1500 char launch comment
  begin
    update public.product_launch_comments set comment = repeat('a', 1501) where product_id = prod_a;
    raise exception 'Oversized launch comment should have been rejected';
  exception when check_violation then null;
  end;

  -- Failed atomic resubmit must preserve old categories, tagline, and launch comment
  begin
    perform * from public.resubmit_product_revision(
      prod_a, maker_a, 'p2-legacy-compat', 'P2 Legacy', 'Should rollback pitch',
      'Valid description over twenty characters long.', 'https://p2-legacy.example.com', 'p2-legacy.example.com',
      'Free', 'Web', array['Web'], array['Next.js'], '{}'::jsonb, '', '',
      array['nonexistent-category'], 'Should rollback comment'
    );
    raise exception 'Atomic resubmit with invalid category should fail';
  exception when foreign_key_violation then null;
  end;

  select comment into c_text from public.product_launch_comments where product_id = prod_a;
  if c_text <> 'Updated draft note' then
    raise exception 'Failed atomic resubmit must not alter launch comment';
  end if;

  -- Successful atomic resubmit transitions draft -> pending_review cleanly with extended metadata
  select * into rpc_res from public.resubmit_product_revision(
    prod_a, maker_a, 'p2-legacy-compat', 'P2 Legacy', 'Updated clean pitch',
    'Valid description over twenty characters long.', 'https://p2-legacy.example.com', 'p2-legacy.example.com',
    'Free', 'Web, Mac, CLI', array['Web', 'Mac', 'CLI'], array['Next.js', 'TypeScript', 'PostgreSQL'],
    '{"github":"https://github.com/acme/tool","x":"https://x.com/acmetool"}'::jsonb,
    'Indie makers and developer teams', 'Notion, Linear',
    array['productivity', 'developer-tools', 'design'],
    'Launching our public beta today with a free starter workspace!'
  );
  if rpc_res.status <> 'pending_review' then
    raise exception 'Expected status pending_review after resubmit, got %', rpc_res.status;
  end if;

  -- Owner CANNOT modify launch comment while pending_review, CAN read it
  perform set_config('request.jwt.claims', '{"sub":"user_p2_a"}', true);
  set local role authenticated;
  select comment into c_text from public.product_launch_comments where product_id = prod_a;
  if c_text <> 'Launching our public beta today with a free starter workspace!' then
    raise exception 'Owner should still read own launch comment in pending_review';
  end if;
  update public.product_launch_comments set comment = 'Tamper' where product_id = prod_a;
  if found then
    raise exception 'Owner must not edit launch comment in pending_review';
  end if;
  delete from public.product_launch_comments where product_id = prod_a;
  if found then
    raise exception 'Owner must not delete launch comment in pending_review';
  end if;
  reset role;

  update public.products set status = 'approved' where id = prod_b;
  perform set_config('request.jwt.claims', '{"sub":"user_p2_a"}', true);
  set local role authenticated;
  begin
    insert into public.product_launch_comments (product_id, comment) values (prod_b, 'Blocked approved insert');
    raise exception 'Owner must not insert launch comment when product is approved';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Publish product and verify anon + unrelated maker isolation vs admin read access
  update public.products
  set status = 'published', published_at = now() - interval '1 minute'
  where id = prod_a;

  -- Unrelated maker cannot read or mutate published product's private launch comment
  perform set_config('request.jwt.claims', '{"sub":"user_p2_b"}', true);
  set local role authenticated;
  if exists (select 1 from public.product_launch_comments where product_id = prod_a) then
    raise exception 'Unrelated maker read private launch comment of published product';
  end if;
  begin
    insert into public.product_launch_comments (product_id, comment) values (prod_a, 'Hijack');
    raise exception 'Unrelated maker inserted launch comment onto published product';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Anonymous user can query public product row but CANNOT access product_launch_comments
  set local role anon;
  if not exists (select 1 from public.products where id = prod_a) then
    raise exception 'Published product should remain publicly readable by anon';
  end if;
  begin
    perform 1 from public.product_launch_comments where product_id = prod_a;
    raise exception 'Anonymous role must be denied access to product_launch_comments';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.submit_draft_product(
      maker_b, draft_a, 'hack', 'Hack', 'Hack tagline line', 'Long enough description text here.',
      'https://hack.example.com', 'hack.example.com', 'Free', 'Web', array['Web'], '{}', '{}'::jsonb,
      '', '', array['productivity'], ''
    );
    raise exception 'Anonymous role must not execute submit_draft_product';
  exception when insufficient_privilege then null;
  end;
  reset role;

  -- Authorized moderator can read private launch comment
  perform set_config('request.jwt.claims', '{"sub":"user_p2_admin"}', true);
  set local role authenticated;
  select comment into c_text from public.product_launch_comments where product_id = prod_a;
  if c_text <> 'Launching our public beta today with a free starter workspace!' then
    raise exception 'Authorized moderator should be able to read private launch comment';
  end if;
  reset role;

  -- Parent product delete cascades to product_launch_comments
  delete from public.products where id = prod_a;
  if exists (select 1 from public.product_launch_comments where product_id = prod_a) then
    raise exception 'Deleting product should cascade delete its launch comment';
  end if;

  -- Two-phase submit_draft_product starts in draft (never pending_review before asset transfer)
  select * into rpc_res from public.submit_draft_product(
    maker_a, draft_a, 'p2-two-phase', 'Two Phase App', 'Two phase launch pitch',
    'Valid description over twenty characters long.', 'https://p2-twophase.example.com', 'p2-twophase.example.com',
    'Free', 'Web', array['Web'], array['Next.js'], '{}'::jsonb, '', '', array['productivity'], ''
  );
  if rpc_res.status <> 'draft' then
    raise exception 'submit_draft_product must start product in draft before asset transfer, got %', rpc_res.status;
  end if;

  -- finalize_draft_product_submission rejects mismatched asset counts (INCOMPLETE_ASSET_TRANSFER)
  begin
    perform * from public.finalize_draft_product_submission(rpc_res.id, maker_a, 1);
    raise exception 'finalize_draft_product_submission should reject missing assets';
  exception when check_violation then null;
  end;

  select * into rpc_res from public.finalize_draft_product_submission(rpc_res.id, maker_a, 0);
  if rpc_res.status <> 'pending_review' then
    raise exception 'finalize_draft_product_submission should promote verified product to pending_review, got %', rpc_res.status;
  end if;

  set local role anon;
  begin
    perform * from public.finalize_draft_product_submission(rpc_res.id, maker_a, 0);
    raise exception 'Anonymous role must not execute finalize_draft_product_submission';
  exception when insufficient_privilege then null;
  end;
  reset role;
end $$;

rollback;
