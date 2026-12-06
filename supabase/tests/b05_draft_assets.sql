begin;
do $$
declare
  prof_a uuid;
  prof_b uuid;
  draft_a uuid;
  asset_a uuid := 'b0500000-0000-4000-8000-000000000001';
begin
  prof_a := public.provision_profile('user_b05_a', 'b05-owner-a', 'B05 Owner A');
  prof_b := public.provision_profile('user_b05_b', 'b05-owner-b', 'B05 Owner B');

  insert into public.account_drafts (maker_id, data)
  values (prof_a, '{"name":"B05 Draft A"}'::jsonb)
  returning id into draft_a;

  -- Direct untrusted authenticated insert must fail (server-verified upload only)
  begin
    set local role authenticated;
    perform set_config('request.jwt.claims', '{"sub":"user_b05_a","role":"authenticated"}', true);
    insert into public.draft_assets (id, draft_id, maker_id, kind, object_path, mime_type, byte_size)
    values (
      asset_a,
      draft_a,
      prof_a,
      'logo',
      prof_a::text || '/' || draft_a::text || '/' || asset_a::text || '.png',
      'image/png',
      1234
    );
    raise exception 'Direct authenticated draft_assets insert should be denied';
  exception when insufficient_privilege then
    null;
  end;
  reset role;

  -- Path scoping constraint rejects mismatched maker/draft prefix
  begin
    insert into public.draft_assets (id, draft_id, maker_id, kind, object_path, mime_type, byte_size)
    values (
      asset_a,
      draft_a,
      prof_a,
      'logo',
      prof_b::text || '/' || draft_a::text || '/' || asset_a::text || '.png',
      'image/png',
      1234
    );
    raise exception 'Mismatched object_path prefix should fail check constraint';
  exception when check_violation then
    null;
  end;

  -- Service role inserts verified asset for owner A
  insert into public.draft_assets (id, draft_id, maker_id, kind, object_path, mime_type, byte_size)
  values (
    asset_a,
    draft_a,
    prof_a,
    'logo',
    prof_a::text || '/' || draft_a::text || '/' || asset_a::text || '.png',
    'image/png',
    1234
  );

  -- Owner A can read own draft asset
  set local role authenticated;
  perform set_config('request.jwt.claims', '{"sub":"user_b05_a","role":"authenticated"}', true);
  if (select count(*) from public.draft_assets) <> 1 then
    raise exception 'Owner A could not read own draft asset';
  end if;

  -- Owner B cannot read or delete Owner A draft asset
  perform set_config('request.jwt.claims', '{"sub":"user_b05_b","role":"authenticated"}', true);
  if exists (select 1 from public.draft_assets) then
    raise exception 'Owner B read Owner A draft asset';
  end if;
  delete from public.draft_assets;

  -- Owner A still sees asset, then deletes it cleanly
  perform set_config('request.jwt.claims', '{"sub":"user_b05_a","role":"authenticated"}', true);
  if (select count(*) from public.draft_assets) <> 1 then
    raise exception 'Owner B deleted Owner A draft asset';
  end if;
  delete from public.draft_assets where id = asset_a;
  if exists (select 1 from public.draft_assets) then
    raise exception 'Owner A failed to delete own draft asset';
  end if;
  reset role;

  -- Anonymous access denied
  set local role anon;
  begin
    perform * from public.draft_assets;
    raise exception 'Anonymous read allowed on draft_assets';
  exception when insufficient_privilege then
    null;
  end;
  reset role;
end $$;
rollback;
