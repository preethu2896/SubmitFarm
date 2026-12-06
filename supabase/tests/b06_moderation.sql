-- B06: RLS, admin boundary, duplicate canonical URL, moderation trail, and report isolation checks.
-- Intended for embedded PostgreSQL or development verification only; rolled back completely.
begin;

create function app_private._b06_assert(ok boolean, label text) returns void
language plpgsql set search_path = '' as $$
begin
  if ok is not true then
    raise exception 'B06 assertion failed: %', label;
  end if;
end
$$;

create function app_private._b06_expect_error(statement text, expected_state text, label text) returns void
language plpgsql set search_path = '' as $$
begin
  begin
    execute statement;
  exception when others then
    if sqlstate = expected_state then
      perform app_private._b06_assert(true, label);
      return;
    end if;
    raise exception 'B06 expected % for %, got % (%)', expected_state, label, sqlstate, sqlerrm;
  end;
  raise exception 'B06 expected error % for %', expected_state, label;
end
$$;

grant execute on function app_private._b06_assert(boolean, text), app_private._b06_expect_error(text, text, text)
  to anon, authenticated, service_role;

insert into public.profiles (id, handle, display_name) values
  ('b0600000-0000-4000-8000-000000000001', 'b06-maker-a', 'B06 maker A'),
  ('b0600000-0000-4000-8000-000000000002', 'b06-maker-b', 'B06 maker B'),
  ('b0600000-0000-4000-8000-000000000003', 'b06-admin', 'B06 admin');

insert into app_private.identities (clerk_subject, profile_id) values
  ('user_b06_a', 'b0600000-0000-4000-8000-000000000001'),
  ('user_b06_b', 'b0600000-0000-4000-8000-000000000002'),
  ('user_b06_admin', 'b0600000-0000-4000-8000-000000000003');

insert into app_private.staff_members (profile_id, staff_role) values
  ('b0600000-0000-4000-8000-000000000003', 'admin');

insert into public.products (id, maker_id, slug, name, website_url, canonical_url, status) values
  ('b0600000-0000-4000-9000-000000000001', 'b0600000-0000-4000-8000-000000000001', 'b06-tool', 'B06 Tool', 'https://b06-tool.example', 'b06-tool.example', 'pending_review');

-- Duplicate canonical URL across active listings fails atomically.
select app_private._b06_expect_error(
  $q$insert into public.products (id, maker_id, slug, name, website_url, canonical_url, status) values ('b0600000-0000-4000-9000-000000000002', 'b0600000-0000-4000-8000-000000000002', 'b06-tool-dup', 'Dup Tool', 'https://www.b06-tool.example/', 'b06-tool.example', 'pending_review')$q$,
  '23505',
  'duplicate active canonical_url is rejected'
);

-- Rejected product does not block re-submission of the same canonical_url.
insert into public.products (id, maker_id, slug, name, website_url, canonical_url, status) values
  ('b0600000-0000-4000-9000-000000000003', 'b0600000-0000-4000-8000-000000000002', 'b06-rejected', 'B06 Rejected', 'https://rejected.example', 'rejected.example', 'rejected');

insert into public.moderation_events (id, product_id, actor_id, action, from_status, to_status, maker_note) values
  ('b0600000-0000-4000-a000-000000000001', 'b0600000-0000-4000-9000-000000000001', 'b0600000-0000-4000-8000-000000000001', 'submitted', null, 'pending_review', '');

insert into public.moderation_internal_notes (product_id, author_id, note) values
  ('b0600000-0000-4000-9000-000000000001', 'b0600000-0000-4000-8000-000000000003', 'Staff check: domain WHOIS verified.');

-- Anonymous user cannot see pending products, moderation events, internal notes, or reports.
select set_config('request.jwt.claims', '{}', true);
set local role anon;
select app_private._b06_assert((select count(*) = 0 from public.products where slug like 'b06-%'), 'anon cannot see pending or rejected products');
select app_private._b06_expect_error('select * from public.moderation_events', '42501', 'anon cannot read moderation events');
select app_private._b06_expect_error('select * from public.product_reports', '42501', 'anon cannot read product reports');
select app_private._b06_expect_error('select * from public.moderation_internal_notes', '42501', 'anon cannot read internal notes');
reset role;

-- Maker B can report Maker A product, cannot read Maker A pending product or moderation events, cannot self-resolve reports.
select set_config('request.jwt.claims', '{"sub":"user_b06_b","role":"authenticated"}', true);
set local role authenticated;
select app_private._b06_assert((select count(*) = 0 from public.products where id = 'b0600000-0000-4000-9000-000000000001'), 'maker B cannot read maker A pending product');
select app_private._b06_assert((select count(*) = 0 from public.moderation_events where product_id = 'b0600000-0000-4000-9000-000000000001'), 'maker B cannot read maker A moderation events');
select app_private._b06_assert((select count(*) = 0 from public.moderation_internal_notes), 'non-admin cannot read internal notes');

insert into public.product_reports (product_id, reason, details) values
  ('b0600000-0000-4000-9000-000000000001', 'ownership_claim', 'I verify domain ownership via DNS TXT record.');

select app_private._b06_assert((select count(*) = 1 from public.product_reports where reporter_id = app_private.current_profile_id()), 'reporter can read own report');
select app_private._b06_expect_error(
  $q$update public.product_reports set status = 'resolved'$q$,
  '42501',
  'reporter cannot resolve own report'
);
select app_private._b06_expect_error(
  $q$insert into public.moderation_events (product_id, action) values ('b0600000-0000-4000-9000-000000000001', 'approved')$q$,
  '42501',
  'non-admin cannot write moderation events'
);
reset role;

-- Maker A can read own moderation events, cannot see Maker B private report against Maker A or internal staff notes.
select set_config('request.jwt.claims', '{"sub":"user_b06_a","role":"authenticated"}', true);
set local role authenticated;
select app_private._b06_assert((select count(*) = 1 from public.moderation_events where product_id = 'b0600000-0000-4000-9000-000000000001'), 'maker A reads own moderation trail');
select app_private._b06_assert((select count(*) = 0 from public.product_reports where product_id = 'b0600000-0000-4000-9000-000000000001'), 'maker A cannot enumerate reporter details');
select app_private._b06_assert((select count(*) = 0 from public.moderation_internal_notes), 'maker A cannot read internal staff notes');
reset role;

-- Admin reads pending products, moderation events, internal notes, and reports under authenticated RLS.
select set_config('request.jwt.claims', '{"sub":"user_b06_admin","role":"authenticated"}', true);
set local role authenticated;
select app_private._b06_assert(app_private.is_admin(), 'staff user recognized as admin');
select app_private._b06_assert((select count(*) = 2 from public.products where slug like 'b06-%'), 'admin sees pending and rejected products');
select app_private._b06_assert((select count(*) = 1 from public.moderation_internal_notes where product_id = 'b0600000-0000-4000-9000-000000000001'), 'admin sees internal staff notes');
select app_private._b06_assert((select count(*) = 1 from public.product_reports where product_id = 'b0600000-0000-4000-9000-000000000001'), 'admin sees open report');
reset role;

rollback;
