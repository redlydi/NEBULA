-- NEBULA authenticates Telegram sessions on the application server.
-- No application table is accessible through a Supabase browser role.
do $migration$
declare
  target text;
  api_role text;
begin
  foreach target in array array[
    'users', 'subscriptions', 'access_links', 'link_fetches', 'payments',
    'ledger', 'promo_codes', 'events', 'schema_migrations'
  ] loop
    execute format('alter table public.%I enable row level security', target);
    execute format('revoke all on table public.%I from public', target);
    foreach api_role in array array['anon', 'authenticated'] loop
      if exists (select from pg_roles where rolname = api_role) then
        execute format('revoke all on table public.%I from %I', target, api_role);
      end if;
    end loop;
  end loop;
end;
$migration$;
