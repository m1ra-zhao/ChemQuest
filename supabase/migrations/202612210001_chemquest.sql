begin;

create table public.cq_profiles (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$')
);
alter table public.cq_profiles enable row level security;
revoke all on public.cq_profiles from public, anon, authenticated;
grant select, insert(username) on public.cq_profiles to authenticated;
create policy own_profile on public.cq_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy claim_handle on public.cq_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

-- Claim a handle only when email sign-up is complete. Conflicts are resolved
-- in the user's signed-in session, without blocking email access.
create function public.cq_new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare handle text := lower(new.raw_user_meta_data->>'username');
begin
  if new.email is not null and new.email_confirmed_at is not null
     and handle ~ '^[a-z0-9_]{3,24}$' then
    insert into public.cq_profiles(user_id,username) values (new.id,handle)
      on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.cq_new_profile() from public, anon, authenticated;
create trigger cq_profile_on_confirmation after insert or update of email_confirmed_at
  on auth.users for each row execute function public.cq_new_profile();

-- The Edge Function is the only client with access to this lookup.
create schema if not exists cq_private;
revoke all on schema cq_private from public, anon, authenticated;
create table cq_private.login_windows (
  user_id uuid primary key references auth.users(id) on delete cascade,
  started timestamptz not null, attempts int not null
);
alter table cq_private.login_windows enable row level security;
create function public.cq_login_email(handle text) returns text
language plpgsql security definer set search_path = '' as $$
declare account uuid; address text; hits int;
begin
  select u.id,u.email into account,address
    from public.cq_profiles p join auth.users u on u.id=p.user_id
    where p.username=handle and u.email_confirmed_at is not null;
  if account is null then return null; end if;
  insert into cq_private.login_windows as w values (account,now(),1)
    on conflict (user_id) do update set
      attempts=case when w.started < now()-interval '1 minute' then 1 else w.attempts+1 end,
      started=case when w.started < now()-interval '1 minute' then now() else w.started end
    returning attempts into hits;
  if hits <= 8 then return address; end if;
  return null;
end;
$$;
revoke all on function public.cq_login_email(text) from public, anon, authenticated;
grant execute on function public.cq_login_email(text) to service_role;

-- Append-only. Replaying an offline event never duplicates an attempt.
create table public.cq_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null,
  question_id text not null check (question_id ~ '^[A-Za-z0-9_()-]{1,64}$'),
  kind text not null check (kind in ('answer','bookmark')),
  value boolean not null,
  pick smallint check (pick between 0 and 4),
  self_marked boolean not null default false,
  happened_at timestamptz not null check (isfinite(happened_at)),
  received_at timestamptz not null default now(),
  primary key (user_id,event_id),
  check (kind='answer' or (pick is null and not self_marked))
);
create index cq_latest on public.cq_events
  (user_id,question_id,kind,happened_at desc,received_at desc,event_id desc);
alter table public.cq_events enable row level security;
revoke all on public.cq_events from public, anon, authenticated;
grant select,insert(user_id,event_id,question_id,kind,value,pick,self_marked,happened_at)
  on public.cq_events to authenticated;
create policy own_events on public.cq_events for select to authenticated
  using (user_id=(select auth.uid()));
create policy record_own on public.cq_events for insert to authenticated
  with check (user_id=(select auth.uid()));

-- One scalar response, independent of PostgREST's row limit.
create function public.cq_snapshot() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'username',(select username from public.cq_profiles where user_id=auth.uid()),
    'latest',coalesce(jsonb_agg(to_jsonb(last_event)), '[]'::jsonb)
  ) from (
    select distinct on (question_id,kind) question_id,kind,value,pick,self_marked,
      happened_at,count(*) over (partition by question_id,kind) as total
    from public.cq_events where user_id=auth.uid()
    order by question_id,kind,happened_at desc,received_at desc,event_id desc
  ) last_event;
$$;
revoke all on function public.cq_snapshot() from public, anon;
grant execute on function public.cq_snapshot() to authenticated;
commit;
