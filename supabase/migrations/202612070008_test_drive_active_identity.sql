-- Repair the already-hosted B07 RPC without recreating tables or changing its other rules.
begin;
do $repair$
declare
  definition text;
  guard text := $guard$
 if not exists (
   select 1 from app_private.identities i
   where i.profile_id = p_tester_id and i.disabled_at is null
     and not exists (select 1 from app_private.identity_blocks b where b.clerk_subject = i.clerk_subject)
 ) then
   raise exception 'ACCOUNT_DISABLED' using errcode = 'P0001';
 end if;
$guard$;
begin
  definition := pg_get_functiondef('public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz)'::regprocedure);
  -- SQL Editor may retain CRLF line endings in the stored function body.
  definition := replace(definition, E'\r\n', E'\n');
  if position('ACCOUNT_DISABLED' in definition) = 0 then
    if definition !~ E'\n[ \t]*begin[ \t]*\n' then
      raise exception 'Unexpected B07 function format; no change applied';
    end if;
    definition := regexp_replace(definition, E'(\n[ \t]*begin[ \t]*\n)', E'\\1' || guard);
    execute definition;
  end if;
end
$repair$;
revoke all on function public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz) to service_role;
commit;
