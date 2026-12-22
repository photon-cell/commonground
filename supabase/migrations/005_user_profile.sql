alter table public.profiles
  add column if not exists full_name text,
  add column if not exists location_name text,
  add column if not exists bio text;

update public.profiles
set location_name = coalesce(location_name, location)
where location_name is null;

alter table public.profiles enable row level security;

drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id and role = public.get_my_role());

-- Allow members to remove only their own help activity. Support both the
-- user_id columns from the initial schema and author_id/helper_id used by
-- the current application queries.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'help_requests' and column_name = 'author_id'
  ) then
    execute 'drop policy if exists "Owners delete own requests" on public.help_requests';
    execute 'create policy "Owners delete own requests" on public.help_requests for delete to authenticated using (auth.uid() = author_id)';
  elsif exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'help_requests' and column_name = 'user_id'
  ) then
    execute 'drop policy if exists "Owners delete own requests" on public.help_requests';
    execute 'create policy "Owners delete own requests" on public.help_requests for delete to authenticated using (auth.uid() = user_id)';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'help_offers' and column_name = 'author_id'
  ) then
    execute 'drop policy if exists "Owners delete own offers" on public.help_offers';
    execute 'create policy "Owners delete own offers" on public.help_offers for delete to authenticated using (auth.uid() = author_id)';
  elsif exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'help_offers' and column_name = 'user_id'
  ) then
    execute 'drop policy if exists "Owners delete own offers" on public.help_offers';
    execute 'create policy "Owners delete own offers" on public.help_offers for delete to authenticated using (auth.uid() = user_id)';
  end if;

  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'help_matches' and column_name = 'helper_id'
  ) then
    execute 'drop policy if exists "Participants delete own matches" on public.help_matches';
    execute 'create policy "Participants delete own matches" on public.help_matches for delete to authenticated using (auth.uid() = helper_id)';
  else
    execute 'drop policy if exists "Participants delete own matches" on public.help_matches';
    execute 'create policy "Participants delete own matches" on public.help_matches for delete to authenticated using (exists (select 1 from public.help_requests r where r.id = request_id and r.user_id = auth.uid()) or exists (select 1 from public.help_offers o where o.id = offer_id and o.user_id = auth.uid()))';
  end if;
end $$;

notify pgrst, 'reload schema';
