-- B07: RLS, secret-column isolation, eligibility, clock skew, and one-active-session tests.
begin;

create function app_private._b07_assert(ok boolean, label text) returns void
language plpgsql set search_path = '' as $$
begin
  if ok is not true then
    raise exception 'B07 assertion failed: %', label;
  end if;
end
$$;

create function app_private._b07_expect_error(statement text, expected_state text, label text) returns void
language plpgsql set search_path = '' as $$
begin
  begin
    execute statement;
  exception when others then
    if sqlstate = expected_state then
      perform app_private._b07_assert(true, label);
      return;
    end if;
    raise exception 'B07 expected % for %, got % (%)', expected_state, label, sqlstate, sqlerrm;
  end;
  raise exception 'B07 expected error % for %', expected_state, label;
end
$$;

grant execute on function app_private._b07_assert(boolean, text), app_private._b07_expect_error(text, text, text)
  to anon, authenticated, service_role;

insert into public.profiles (id, handle, display_name) values
  ('b0700000-0000-4000-8000-000000000001', 'b07-maker', 'B07 Maker'),
  ('b0700000-0000-4000-8000-000000000002', 'b07-tester', 'B07 Tester'),
  ('b0700000-0000-4000-8000-000000000003', 'b07-other', 'B07 Other');

insert into app_private.identities (clerk_subject, profile_id) values
  ('user_b07_maker', 'b0700000-0000-4000-8000-000000000001'),
  ('user_b07_tester', 'b0700000-0000-4000-8000-000000000002'),
  ('user_b07_other', 'b0700000-0000-4000-8000-000000000003');

insert into public.products (id, maker_id, slug, name, website_url, canonical_url, status, published_at, is_sample) values
  ('b0700000-0000-4000-9000-000000000001', 'b0700000-0000-4000-8000-000000000001', 'b07-live', 'B07 Live', 'https://b07-live.example', 'b07-live.example', 'published', now() - interval '1 hour', false),
  ('b0700000-0000-4000-9000-000000000002', 'b0700000-0000-4000-8000-000000000001', 'b07-approved', 'B07 Approved', 'https://b07-approved.example', 'b07-approved.example', 'approved', null, false),
  ('b0700000-0000-4000-9000-000000000003', 'b0700000-0000-4000-8000-000000000001', 'b07-sample', 'B07 Sample', 'https://b07-sample.example', 'b07-sample.example', 'published', now() - interval '1 hour', true),
  ('b0700000-0000-4000-9000-000000000004', 'b0700000-0000-4000-8000-000000000003', 'b07-live-two', 'B07 Live Two', 'https://b07-two.example', 'b07-two.example', 'published', now() - interval '1 hour', false);

-- Self-test must fail.
select app_private._b07_expect_error(
  $q$select * from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000001',
    'b0700000-0000-4000-8000-000000000001',
    'b0700000-0000-4000-9000-000000000001',
    'sess_1',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'sig_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    now(),
    now() + interval '30 minutes'
  )$q$,
  'P0001',
  'maker cannot start test drive on own product'
);

-- Unpublished approved or sample target must fail.
select app_private._b07_expect_error(
  $q$select * from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000002',
    'b0700000-0000-4000-8000-000000000002',
    'b0700000-0000-4000-9000-000000000002',
    'sess_2',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'sig_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    now(),
    now() + interval '30 minutes'
  )$q$,
  'P0001',
  'approved non-published product cannot start live test drive'
);

select app_private._b07_expect_error(
  $q$select * from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000003',
    'b0700000-0000-4000-8000-000000000002',
    'b0700000-0000-4000-9000-000000000003',
    'sess_2',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'sig_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    now(),
    now() + interval '30 minutes'
  )$q$,
  'P0001',
  'sample product cannot start live test drive'
);

-- Backdated started_at fails clock-skew check.
select app_private._b07_expect_error(
  $q$select * from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000004',
    'b0700000-0000-4000-8000-000000000002',
    'b0700000-0000-4000-9000-000000000001',
    'sess_2',
    'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    'sig_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    now() - interval '20 seconds',
    now() + interval '30 minutes'
  )$q$,
  '22023',
  'backdated started_at is rejected'
);

-- Starting challenge 1 and then challenge 2 invalidates challenge 1 atomically.
select app_private._b07_assert(
  (select count(*) = 1 from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000010',
    'b0700000-0000-4000-8000-000000000002',
    'b0700000-0000-4000-9000-000000000001',
    'sess_2',
    '1111111111111111111111111111111111111111111111111111111111111111',
    'sig_1111111111111111111111111111111111',
    now(),
    now() + interval '30 minutes'
  )),
  'first eligible challenge succeeds'
);

select app_private._b07_assert(
  (select count(*) = 1 from public.issue_test_challenge(
    'b0700000-0000-4000-a000-000000000011',
    'b0700000-0000-4000-8000-000000000002',
    'b0700000-0000-4000-9000-000000000004',
    'sess_2',
    '2222222222222222222222222222222222222222222222222222222222222222',
    'sig_2222222222222222222222222222222222',
    now(),
    now() + interval '30 minutes'
  )),
  'second eligible challenge succeeds'
);

select app_private._b07_assert(
  (select status = 'invalidated' and invalidated_at is not null from public.test_challenges where id = 'b0700000-0000-4000-a000-000000000010'),
  'prior active challenge was atomically invalidated'
);

select app_private._b07_assert(
  (select status = 'active' and minimum_ready_at = started_at + interval '15 seconds' from public.test_challenges where id = 'b0700000-0000-4000-a000-000000000011'),
  'new challenge is active with server 15s minimum window'
);

-- Direct duplicate active insert violates unique partial index.
select app_private._b07_expect_error(
  $q$insert into public.test_challenges (id, tester_id, product_id, clerk_session_id, nonce_hash, challenge_signature, target_url, status, started_at, minimum_ready_at, expires_at)
  values ('b0700000-0000-4000-a000-000000000012', 'b0700000-0000-4000-8000-000000000002', 'b0700000-0000-4000-9000-000000000001', 'sess_2', '3333333333333333333333333333333333333333333333333333333333333333', 'sig_3333333333333333333333333333333333', 'https://b07-live.example', 'active', now(), now() + interval '15 seconds', now() + interval '30 minutes')$q$,
  '23505',
  'second concurrent active challenge blocked by partial unique index'
);

-- Anon denied.
select set_config('request.jwt.claims', '{}', true);
set local role anon;
select app_private._b07_expect_error('select id from public.test_challenges', '42501', 'anon cannot read challenges');
reset role;

-- Other authenticated user sees zero rows of tester challenges.
select set_config('request.jwt.claims', '{"sub":"user_b07_other","role":"authenticated"}', true);
set local role authenticated;
select app_private._b07_assert((select count(*) = 0 from public.test_challenges), 'other user cannot enumerate tester challenges');
select app_private._b07_expect_error(
  $q$select * from public.issue_test_challenge('b0700000-0000-4000-a000-000000000013', 'b0700000-0000-4000-8000-000000000003', 'b0700000-0000-4000-9000-000000000001', 'sess_3', '4444444444444444444444444444444444444444444444444444444444444444', 'sig_4444444444444444444444444444444444', now(), now() + interval '30 minutes')$q$,
  '42501',
  'authenticated user cannot execute service-only RPC'
);
reset role;

-- Tester sees own non-secret columns, but cannot read secret nonce_hash/challenge_signature/clerk_session_id or mutate status.
select set_config('request.jwt.claims', '{"sub":"user_b07_tester","role":"authenticated"}', true);
set local role authenticated;
select app_private._b07_assert((select count(*) = 2 from public.test_challenges), 'tester reads own challenge metadata');
select app_private._b07_expect_error('select nonce_hash from public.test_challenges', '42501', 'tester cannot select nonce_hash');
select app_private._b07_expect_error('select challenge_signature from public.test_challenges', '42501', 'tester cannot select challenge_signature');
select app_private._b07_expect_error('select clerk_session_id from public.test_challenges', '42501', 'tester cannot select clerk_session_id');
select app_private._b07_expect_error(
  $q$update public.test_challenges set minimum_ready_at = started_at + interval '15 seconds'$q$,
  '42501',
  'tester cannot update challenge directly'
);
reset role;

-- Service-role execution and disabled-identity denial, beyond owner/superuser tests.
set local role service_role;
select app_private._b07_assert(
 (select count(*) = 1 from public.issue_test_challenge(
 'b0700000-0000-4000-a000-000000000014',
 'b0700000-0000-4000-8000-000000000003',
 'b0700000-0000-4000-9000-000000000001', 'sess_3',
 repeat('a',64), repeat('b',64), now(), now() + interval '30 minutes')),
 'service role can issue challenge');
reset role;
update app_private.identities set disabled_at = now() where clerk_subject = 'user_b07_other';
select app_private._b07_expect_error(
 $q$select * from public.issue_test_challenge(
 'b0700000-0000-4000-a000-000000000015',
 'b0700000-0000-4000-8000-000000000003',
 'b0700000-0000-4000-9000-000000000001', 'sess_3',
 repeat('a',64), repeat('b',64), now(), now() + interval '30 minutes')$q$,
 'P0001', 'disabled tester denied');
rollback;
