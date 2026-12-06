begin;
select public.provision_profile('user_b04_a','b04-owner-a','Owner A');
select public.provision_profile('user_b04_b','b04-owner-b','Owner B');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_b04_a","role":"authenticated"}',true);
insert into public.account_drafts(data,import_key) values ('{"name":"Private A"}','b0400000-0000-4000-8000-000000000001');
do $$ begin
  if (select count(*) from public.account_drafts) <> 1 then raise exception 'Owner read failed'; end if;
end $$;
update public.account_drafts set data='{"name":"Edited A"}' where revision=1;
do $$ begin
  if (select revision from public.account_drafts) <> 2 then raise exception 'Revision did not advance'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"user_b04_b","role":"authenticated"}',true);
do $$ begin
  if exists(select 1 from public.account_drafts) then raise exception 'Cross owner read'; end if;
end $$;
update public.account_drafts set data='{"name":"Stolen"}';
delete from public.account_drafts;
select set_config('request.jwt.claims','{"sub":"user_b04_a","role":"authenticated"}',true);
do $$ begin
  if (select data->>'name' from public.account_drafts) <> 'Edited A' then raise exception 'Cross owner mutation'; end if;
end $$;
update public.account_drafts set data='{"name":"Stale"}' where revision=1;
do $$ begin
  if (select data->>'name' from public.account_drafts) <> 'Edited A' then raise exception 'Stale edit accepted'; end if;
end $$;
delete from public.account_drafts where revision=1;
do $$ begin
  if not exists(select 1 from public.account_drafts) then raise exception 'Stale delete accepted'; end if;
end $$;
delete from public.account_drafts where revision=2;
reset role;
set local role anon;
do $$ begin
  begin perform * from public.account_drafts; raise exception 'Anonymous read allowed'; exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
