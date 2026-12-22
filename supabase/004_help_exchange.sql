-- Ensure expected columns exist without touching existing data
alter table public.help_requests
  add column if not exists author_id uuid references public.profiles(id) on delete cascade,
  add column if not exists title text,
  add column if not exists description text,
  add column if not exists category text not null default 'General',
  add column if not exists location_name text not null default 'Kathmandu',
  add column if not exists urgency text not null default 'normal', -- low, normal, urgent
  add column if not exists status text not null default 'open',      -- open, matched, completed
  add column if not exists created_at timestamptz not null default now();

alter table public.help_offers
  add column if not exists author_id uuid references public.profiles(id) on delete cascade,
  add column if not exists title text,
  add column if not exists description text,
  add column if not exists category text not null default 'General',
  add column if not exists location_name text not null default 'Kathmandu',
  add column if not exists availability text not null default 'Flexible',
  add column if not exists status text not null default 'active',    -- active, paused
  add column if not exists created_at timestamptz not null default now();

alter table public.help_matches
  add column if not exists request_id uuid references public.help_requests(id) on delete cascade,
  add column if not exists offer_id uuid references public.help_offers(id) on delete set null,
  add column if not exists helper_id uuid references public.profiles(id) on delete cascade,
  add column if not exists message text,
  add column if not exists status text not null default 'pending',   -- pending, accepted, declined
  add column if not exists created_at timestamptz not null default now();

-- Enable RLS
alter table public.help_requests enable row level security;
alter table public.help_offers enable row level security;
alter table public.help_matches enable row level security;

-- Explicit table grants
grant select on public.help_requests, public.help_offers, public.help_matches to anon, authenticated;
grant insert, update, delete on public.help_requests, public.help_offers, public.help_matches to authenticated;

-- Policies: help_requests
drop policy if exists "Help requests readable by all" on public.help_requests;
create policy "Help requests readable by all"
  on public.help_requests for select using (true);

drop policy if exists "Auth users create help requests" on public.help_requests;
create policy "Auth users create help requests"
  on public.help_requests for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "Authors manage own help requests" on public.help_requests;
create policy "Authors manage own help requests"
  on public.help_requests for all to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Policies: help_offers
drop policy if exists "Help offers readable by all" on public.help_offers;
create policy "Help offers readable by all"
  on public.help_offers for select using (true);

drop policy if exists "Auth users create help offers" on public.help_offers;
create policy "Auth users create help offers"
  on public.help_offers for insert to authenticated
  with check (auth.uid() = author_id);

drop policy if exists "Authors manage own help offers" on public.help_offers;
create policy "Authors manage own help offers"
  on public.help_offers for all to authenticated
  using (auth.uid() = author_id)
  with check (auth.uid() = author_id);

-- Policies: help_matches
drop policy if exists "Help matches readable by all" on public.help_matches;
create policy "Help matches readable by all"
  on public.help_matches for select using (true);

drop policy if exists "Auth users create help matches" on public.help_matches;
create policy "Auth users create help matches"
  on public.help_matches for insert to authenticated
  with check (auth.uid() = helper_id);

drop policy if exists "Helpers manage own matches" on public.help_matches;
create policy "Helpers manage own matches"
  on public.help_matches for delete to authenticated
  using (auth.uid() = helper_id);

-- Refresh PostgREST schema cache
notify pgrst, 'reload schema';