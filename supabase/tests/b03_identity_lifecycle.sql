-- Development only. Simulated JWT claims test SQL authorization, not Clerk verification.
begin;
create function app_private._b03_assert(ok boolean, label text) returns void
language plpgsql set search_path = '' as $$
begin
  if ok is not true then raise exception 'B03 assertion failed: %', label; end if;
end $$;
grant execute on function app_private._b03_assert(boolean, text) to authenticated, service_role;

select app_private._b03_assert(not has_function_privilege('anon', 'public.my_account_context()', 'execute'), 'anonymous context denied');
select app_private._b03_assert(not has_function_privilege('authenticated', 'public.disable_clerk_identity(text,text)', 'execute'), 'browser deletion denied');
select app_private._b03_assert(not has_table_privilege('authenticated', 'app_private.identity_blocks', 'select'), 'tombstones private');
set local role service_role;
select public.provision_profile('user_b03_owner', 'b03-owner', 'Owner');
select public.provision_profile('user_b03_owner', 'b03-ignored', 'Ignored retry');
reset role;
select app_private._b03_assert((select count(*) = 1 from public.profiles where handle = 'b03-owner'), 'provisioning idempotent');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"user_b03_owner","role":"authenticated","user_metadata":{"is_admin":true}}', true);
select app_private._b03_assert((select profile_id is not null and not is_admin and not is_blocked from public.my_account_context()), 'own context ignores metadata role');
select set_config('request.jwt.claims', '{"sub":"user_b03_other","role":"authenticated"}', true);
select app_private._b03_assert((select profile_id is null and not is_admin and not is_blocked from public.my_account_context()), 'other subject cannot inherit owner');
reset role;
set local role service_role;
select public.disable_clerk_identity('user_b03_owner', 'evt_b03_owner');
select public.disable_clerk_identity('user_b03_owner', 'evt_b03_owner');
select public.disable_clerk_identity('user_b03_before', 'evt_b03_before');
reset role;
select app_private._b03_assert((select count(*) = 2 from app_private.identity_blocks), 'deletion deduplicated');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"user_b03_owner","role":"authenticated"}', true);
select app_private._b03_assert((select profile_id is null and not is_admin and is_blocked from public.my_account_context()), 'deleted owner loses identity');
reset role;
do $$
begin
  begin
    perform public.provision_profile('user_b03_before', 'b03-before', 'Late event');
    raise exception 'Expected disabled identity';
  exception when invalid_authorization_specification then null;
  end;
  begin
    perform public.provision_profile('user_b03_owner', 'b03-retry', 'Retry');
    raise exception 'Expected disabled identity';
  exception when invalid_authorization_specification then null;
  end;
end $$;
select app_private._b03_assert(not exists(select 1 from public.profiles where handle in ('b03-before','b03-retry')), 'late bootstrap cannot resurrect');
rollback;
