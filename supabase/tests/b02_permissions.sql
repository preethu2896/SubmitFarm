-- Run ONLY in the identified development project, after both B02 migrations.
-- Requires database-owner privileges to SET ROLE. Fixtures/helpers are rolled back.
-- Claims here deliberately simulate the DB policy boundary, not a verified Clerk login.
begin;

create function app_private._b02_assert(ok boolean, label text) returns void
language plpgsql set search_path = '' as $$
begin
  if ok is not true then
    raise exception 'B02 assertion failed: %', label;
  end if;
  raise notice 'B02 ok: %', label;
end
$$;
create function app_private._b02_expect_denied(statement text, label text) returns void
language plpgsql set search_path = '' as $$
begin
  begin
    execute statement;
  exception when insufficient_privilege then
    perform app_private._b02_assert(true, label);
    return;
  end;
  raise exception 'B02 expected permission denial: %', label;
end
$$;
create function app_private._b02_expect_check(statement text, label text) returns void
language plpgsql set search_path = '' as $$
begin
  begin
    execute statement;
  exception when check_violation then
    perform app_private._b02_assert(true, label);
    return;
  end;
  raise exception 'B02 expected constraint rejection: %', label;
end
$$;
grant execute on function app_private._b02_assert(boolean, text),
  app_private._b02_expect_denied(text, text), app_private._b02_expect_check(text, text)
  to anon, authenticated, service_role;

insert into public.profiles (id, handle, display_name) values
  ('b0200000-0000-4000-8000-000000000001', 'b02-owner-a', 'B02 owner A'),
  ('b0200000-0000-4000-8000-000000000002', 'b02-owner-b', 'B02 owner B'),
  ('b0200000-0000-4000-8000-000000000003', 'b02-staff', 'B02 staff');
insert into app_private.identities (clerk_subject, profile_id) values
  ('user_b02_owner_a', 'b0200000-0000-4000-8000-000000000001'),
  ('user_b02_owner_b', 'b0200000-0000-4000-8000-000000000002'),
  ('user_b02_staff', 'b0200000-0000-4000-8000-000000000003');
insert into app_private.staff_members (profile_id, staff_role)
  values ('b0200000-0000-4000-8000-000000000003', 'admin');

insert into public.products (id, maker_id, slug, name, website_url, status, published_at, is_sample) values
  ('b0200000-0000-4000-9000-000000000001', 'b0200000-0000-4000-8000-000000000001', 'b02-draft', 'B02 draft', 'https://example.org', 'draft', null, false),
  ('b0200000-0000-4000-9000-000000000002', 'b0200000-0000-4000-8000-000000000001', 'b02-published', 'B02 published', 'https://example.org', 'published', now() - interval '1 day', false),
  ('b0200000-0000-4000-9000-000000000003', 'b0200000-0000-4000-8000-000000000002', 'b02-hidden', 'B02 hidden', 'https://example.org', 'hidden', now() - interval '1 day', false),
  ('b0200000-0000-4000-9000-000000000004', 'b0200000-0000-4000-8000-000000000002', 'b02-pending', 'B02 pending', 'https://example.org', 'pending_review', null, false),
  ('b0200000-0000-4000-9000-000000000005', 'b0200000-0000-4000-8000-000000000002', 'b02-sample', 'B02 sample', 'https://example.org', 'published', now() - interval '1 day', true),
  ('b0200000-0000-4000-9000-000000000006', 'b0200000-0000-4000-8000-000000000002', 'b02-future', 'B02 future', 'https://example.org', 'published', now() + interval '1 day', false),
  ('b0200000-0000-4000-9000-000000000007', 'b0200000-0000-4000-8000-000000000001', 'b02-rejected', 'B02 rejected', 'https://example.org', 'rejected', null, false);
insert into public.product_categories (product_id, category_slug)
  select id, 'productivity' from public.products where slug in
    ('b02-draft', 'b02-published', 'b02-hidden', 'b02-pending', 'b02-sample', 'b02-future', 'b02-rejected');
insert into public.product_assets (product_id, kind, object_path, mime_type, byte_size, status) values
  ('b0200000-0000-4000-9000-000000000001', 'screenshot', 'b0200000-0000-4000-9000-000000000001/draft.png', 'image/png', 100, 'pending'),
  ('b0200000-0000-4000-9000-000000000002', 'screenshot', 'b0200000-0000-4000-9000-000000000002/approved.png', 'image/png', 100, 'approved'),
  ('b0200000-0000-4000-9000-000000000002', 'screenshot', 'b0200000-0000-4000-9000-000000000002/pending.png', 'image/png', 100, 'pending'),
  ('b0200000-0000-4000-9000-000000000003', 'screenshot', 'b0200000-0000-4000-9000-000000000003/hidden.png', 'image/png', 100, 'approved'),
  ('b0200000-0000-4000-9000-000000000005', 'screenshot', 'b0200000-0000-4000-9000-000000000005/sample.png', 'image/png', 100, 'approved');

select app_private._b02_assert((select count(*) = 20 from public.categories), '20 real taxonomy categories seeded');
select app_private._b02_assert((select bool_and(c.relrowsecurity) from pg_class c
  join pg_namespace n on n.oid = c.relnamespace where
  (n.nspname = 'public' and c.relname in ('profiles', 'categories', 'products', 'product_categories', 'product_assets'))
  or (n.nspname = 'app_private' and c.relname in ('identities', 'staff_members'))), 'all seven tables have RLS');

select set_config('request.jwt.claims', '{}', true);
set local role anon;
select app_private._b02_assert((select count(*) = 1 from public.products where slug like 'b02-%'), 'anonymous sees only published non-sample non-future product');
select app_private._b02_assert((select count(*) = 1 from public.profiles where handle like 'b02-%'), 'anonymous sees only maker with public product');
select app_private._b02_assert((select count(*) = 1 from public.product_categories where product_id::text like 'b0200000-%'), 'anonymous category links follow product visibility');
select app_private._b02_assert((select count(*) = 1 from public.product_assets where object_path like 'b0200000-%'), 'anonymous assets require approved file and public product');
select app_private._b02_expect_denied('select * from app_private.identities', 'anonymous cannot read Clerk identities');
select app_private._b02_expect_denied('select * from app_private.staff_members', 'anonymous cannot read staff membership');
select app_private._b02_expect_denied('select app_private.current_profile_id()', 'anonymous cannot invoke owner identity helper');
select app_private._b02_expect_denied($q$insert into public.products (slug,name,website_url) values ('b02-anon-write','Forbidden','https://example.org')$q$, 'anonymous cannot create draft');
select app_private._b02_expect_denied($q$select public.provision_profile('user_b02_fake','b02-fake','Forbidden')$q$, 'anonymous cannot provision an identity');
reset role;

select set_config('request.jwt.claims', '{"sub":"user_b02_owner_a","role":"authenticated","user_metadata":{"role":"admin"}}', true);
set local role authenticated;
select app_private._b02_assert(app_private.current_profile_id() = 'b0200000-0000-4000-8000-000000000001', 'Clerk text subject maps to internal UUID');
select app_private._b02_assert(not app_private.is_admin(), 'editable JWT metadata does not grant admin');
select app_private._b02_assert((select count(*) = 3 from public.products where slug like 'b02-%'), 'owner sees own private drafts/rejected plus published');
select app_private._b02_assert((select count(*) = 0 from public.profiles where handle = 'b02-owner-b'), 'owner cannot enumerate another private profile');
select app_private._b02_assert((select count(*) = 0 from public.products where slug = 'b02-pending'), 'owner cannot read another maker pending listing');
select app_private._b02_expect_denied('select * from app_private.identities', 'authenticated cannot read identity map');
select app_private._b02_expect_denied($q$insert into app_private.staff_members values ('b0200000-0000-4000-8000-000000000001','admin',now())$q$, 'cannot self-assign staff role');
select app_private._b02_expect_denied($q$select public.provision_profile('user_b02_fake','b02-fake','Forbidden')$q$, 'authenticated cannot impersonate another Clerk subject');

insert into public.products (slug, name, website_url) values ('b02-owner-created', 'Owner-created draft', 'https://example.org');
select app_private._b02_assert((select maker_id = app_private.current_profile_id() and status = 'draft'
  and completed_test_count = 0 and outbound_click_count = 0 and published_at is null
  from public.products where slug = 'b02-owner-created'), 'draft defaults bind owner and zero trusted counters');
update public.products set name = 'Updated own draft' where slug = 'b02-draft';
select app_private._b02_assert((select name = 'Updated own draft' from public.products where slug = 'b02-draft'), 'owner can edit permitted draft metadata');
with changed as (update public.products set name = 'Cross-owner update' where slug = 'b02-pending' returning id)
  select app_private._b02_assert((select count(*) = 0 from changed), 'cross-owner update changes zero rows');
with changed as (update public.products set name = 'Published mutation' where slug = 'b02-published' returning id)
  select app_private._b02_assert((select count(*) = 0 from changed), 'direct published metadata writes are blocked');
select app_private._b02_expect_denied($q$update public.products set completed_test_count = 99 where slug = 'b02-draft'$q$, 'cannot fabricate accepted test counts');
select app_private._b02_expect_denied($q$update public.products set outbound_click_count = 99 where slug = 'b02-draft'$q$, 'cannot fabricate outbound clicks');
select app_private._b02_expect_denied($q$update public.products set status = 'published', published_at = now() where slug = 'b02-draft'$q$, 'cannot bypass moderation/publication gate');
select app_private._b02_expect_denied($q$update public.products set maker_id = 'b0200000-0000-4000-8000-000000000002' where slug = 'b02-draft'$q$, 'cannot transfer protected ownership');
select app_private._b02_expect_denied($q$insert into public.products (maker_id,slug,name,website_url) values ('b0200000-0000-4000-8000-000000000002','b02-spoof-owner','Forbidden','https://example.org')$q$, 'cannot insert a product under another owner');
select app_private._b02_expect_denied($q$insert into public.products (slug,name,website_url,status) values ('b02-spoof-status','Forbidden','https://example.org','published')$q$, 'cannot insert a protected initial status');
select app_private._b02_expect_denied($q$update public.products set is_bootstrap = true where slug = 'b02-draft'$q$, 'cannot assign bootstrap exemption');
select app_private._b02_expect_denied($q$delete from public.products where slug = 'b02-draft'$q$, 'product deletion waits for trusted lifecycle handling');

update public.profiles set bio = 'An owner-controlled public bio' where handle = 'b02-owner-a';
select app_private._b02_assert((select bio = 'An owner-controlled public bio' from public.profiles where handle = 'b02-owner-a'), 'owner can edit public profile fields');
select app_private._b02_expect_denied($q$update public.profiles set id = 'b0200000-0000-4000-8000-000000000099' where handle = 'b02-owner-a'$q$, 'cannot change protected profile identity');
select app_private._b02_expect_denied($q$insert into public.profiles (handle,display_name) values ('b02-spoof-profile','Forbidden')$q$, 'cannot bypass trusted profile provisioning');
select app_private._b02_expect_denied($q$update public.categories set name = 'Changed taxonomy' where slug = 'productivity'$q$, 'taxonomy edits are trusted only');
select app_private._b02_expect_check($q$update public.profiles set avatar_url = 'javascript:alert(1)' where handle = 'b02-owner-a'$q$, 'profile avatar rejects executable URL scheme');
select app_private._b02_expect_check($q$update public.products set description = repeat('x', 2001) where slug = 'b02-draft'$q$, 'draft description has a bounded length');
select app_private._b02_expect_check($q$update public.products set website_url = 'https://user:password@example.org' where slug = 'b02-draft'$q$, 'stored website URL rejects inline credentials');
select app_private._b02_expect_check($q$update public.products set features = array['valid',null] where slug = 'b02-draft'$q$, 'feature array rejects null elements');

insert into public.product_categories (product_id,category_slug) values ('b0200000-0000-4000-9000-000000000001','design');
select app_private._b02_assert((select count(*) = 2 from public.product_categories where product_id = 'b0200000-0000-4000-9000-000000000001'), 'owner can categorize own editable draft');
select app_private._b02_expect_denied($q$insert into public.product_categories (product_id,category_slug) values ('b0200000-0000-4000-9000-000000000004','design')$q$, 'cannot categorize another maker draft');
select app_private._b02_expect_denied($q$insert into public.product_categories (product_id,category_slug) values ('b0200000-0000-4000-9000-000000000002','design')$q$, 'cannot categorize an already published product directly');

insert into public.product_assets (product_id,kind,object_path,mime_type,byte_size) values
  ('b0200000-0000-4000-9000-000000000001','logo','b0200000-0000-4000-9000-000000000001/new-logo.png','image/png',200);
select app_private._b02_assert((select status = 'pending' from public.product_assets where object_path like '%/new-logo.png'), 'owner asset insert is pending, not approved');
update public.product_assets set alt_text = 'Draft screenshot' where object_path like '%/draft.png';
select app_private._b02_assert((select alt_text = 'Draft screenshot' from public.product_assets where object_path like '%/draft.png'), 'owner edits own pending asset description');
select app_private._b02_expect_denied($q$update public.product_assets set status = 'approved' where object_path like '%/draft.png'$q$, 'owner cannot approve an asset');
select app_private._b02_expect_denied($q$insert into public.product_assets (product_id,kind,object_path,mime_type,byte_size) values ('b0200000-0000-4000-9000-000000000004','logo','b0200000-0000-4000-9000-000000000004/other.png','image/png',200)$q$, 'cannot attach assets to another maker draft');
select app_private._b02_expect_check($q$insert into public.product_assets (product_id,kind,object_path,mime_type,byte_size) values ('b0200000-0000-4000-9000-000000000001','logo','b0200000-0000-4000-9000-000000000004/wrong.png','image/png',200)$q$, 'asset object path must belong to the product');
select app_private._b02_expect_check($q$insert into public.product_assets (product_id,kind,object_path,mime_type,byte_size) values ('b0200000-0000-4000-9000-000000000001','logo','b0200000-0000-4000-9000-000000000001/active.svg','image/svg+xml',200)$q$, 'unverified active SVG upload records are rejected');
with removed as (delete from public.product_assets where object_path like '%/approved.png' returning id)
  select app_private._b02_assert((select count(*) = 0 from removed), 'cannot delete approved published asset directly');
reset role;

select set_config('request.jwt.claims', '{"sub":"user_b02_owner_b","role":"authenticated"}', true);
set local role authenticated;
select app_private._b02_assert((select count(*) = 5 from public.products where slug like 'b02-%'), 'second owner sees own hidden/pending/sample/future and the public product only');
select app_private._b02_assert((select count(*) = 0 from public.products where slug = 'b02-draft'), 'second owner cannot read first owner draft');
reset role;

select set_config('request.jwt.claims', '{"sub":"user_b02_unprovisioned","role":"authenticated"}', true);
set local role authenticated;
select app_private._b02_assert(app_private.current_profile_id() is null, 'unknown Clerk subject has no profile');
select app_private._b02_expect_denied($q$insert into public.products (slug,name,website_url) values ('b02-unprovisioned','Forbidden','https://example.org')$q$, 'unprovisioned identity cannot create an owned draft');
reset role;

update app_private.identities set disabled_at = now() where clerk_subject = 'user_b02_owner_a';
select set_config('request.jwt.claims', '{"sub":"user_b02_owner_a","role":"authenticated"}', true);
set local role authenticated;
select app_private._b02_assert(app_private.current_profile_id() is null, 'disabled identity loses owned access');
select app_private._b02_assert((select count(*) = 0 from public.products where slug = 'b02-draft'), 'disabled identity cannot read its old private draft');
reset role;

select set_config('request.jwt.claims', '{"sub":"user_b02_staff","role":"authenticated"}', true);
set local role authenticated;
select app_private._b02_assert(app_private.is_admin(), 'server-owned staff mapping grants review access');
select app_private._b02_assert((select count(*) = 8 from public.products where slug like 'b02-%'), 'admin can review all fixture states');
select app_private._b02_expect_denied($q$update public.products set status = 'published' where slug = 'b02-draft'$q$, 'admin browser still cannot mutate protected publication field');
select app_private._b02_expect_denied('select * from app_private.identities', 'admin browser cannot enumerate private provider identities');
reset role;

set local role service_role;
select app_private._b02_assert(public.provision_profile('user_b02_provisioned','b02-provisioned','Provisioned fixture') =
  public.provision_profile('user_b02_provisioned','b02-other-handle','Must not overwrite'), 'service provisioning is idempotent for a verified subject');
select app_private._b02_assert((select display_name = 'Provisioned fixture' from public.profiles where handle = 'b02-provisioned'), 'provision retries do not overwrite public profile');
reset role;

-- Never persist test users, products, staff privileges or test helper functions.
rollback;
select 'B02 permissions completed; all test fixtures/helpers rolled back.' as result;
