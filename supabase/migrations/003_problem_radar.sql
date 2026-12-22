-- Ensure tables exist (safe if already created in your initial schema)
create table if not exists public.problems (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null default 'Infrastructure',
  severity text not null default 'medium', -- low, medium, high, critical
  status text not null default 'open',       -- open, in_progress, resolved
  location_name text not null default 'Kathmandu',
  latitude double precision not null,
  longitude double precision not null,
  votes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.problem_votes (
  problem_id uuid not null references public.problems(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (problem_id, user_id)
);

-- Enable RLS
alter table public.problems enable row level security;
alter table public.problem_votes enable row level security;

-- Table grants
grant select on public.problems, public.problem_votes to anon, authenticated;
grant insert, update, delete on public.problems, public.problem_votes to authenticated;

-- Policies for problems
drop policy if exists "Problems readable by all" on public.problems;
create policy "Problems readable by all"
  on public.problems for select using (true);

drop policy if exists "Auth users report problems" on public.problems;
create policy "Auth users report problems"
  on public.problems for insert to authenticated
  with check (auth.uid() = reporter_id);

drop policy if exists "Reporters update own problems" on public.problems;
create policy "Reporters update own problems"
  on public.problems for update to authenticated
  using (auth.uid() = reporter_id);

drop policy if exists "Reporters delete own problems" on public.problems;
create policy "Reporters delete own problems"
  on public.problems for delete to authenticated
  using (auth.uid() = reporter_id);

-- Policies for problem_votes
drop policy if exists "Problem votes readable by all" on public.problem_votes;
create policy "Problem votes readable by all"
  on public.problem_votes for select using (true);

drop policy if exists "Auth users vote on problems" on public.problem_votes;
create policy "Auth users vote on problems"
  on public.problem_votes for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users remove own votes" on public.problem_votes;
create policy "Users remove own votes"
  on public.problem_votes for delete to authenticated
  using (auth.uid() = user_id);

-- Auto-sync problems.votes_count
create or replace function public.sync_problem_votes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.problems set votes_count = votes_count + 1 where id = new.problem_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.problems set votes_count = greatest(0, votes_count - 1) where id = old.problem_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_problem_vote_changed on public.problem_votes;
create trigger on_problem_vote_changed
  after insert or delete on public.problem_votes
  for each row execute procedure public.sync_problem_votes_count();
  