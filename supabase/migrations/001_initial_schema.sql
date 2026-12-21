-- CommonGround: Initial Database Schema & RLS Policies
-- Tables: 15 core tables from docs/project_plan.md

create extension if not exists "pgcrypto";

-- --------------------------------------------------------
-- Helper function: safe role lookup without RLS recursion
-- --------------------------------------------------------
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.get_my_role() in ('moderator', 'admin'), false);
$$;

-- --------------------------------------------------------
-- 1. profiles (linked 1:1 with auth.users)
-- --------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  bio text default '',
  location text default 'Nepal',
  skills text[] default '{}',
  interests text[] default '{}',
  role text not null default 'member' check (role in ('member', 'moderator', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- --------------------------------------------------------
-- 2. communities
-- --------------------------------------------------------
create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text default '',
  location text default 'Nepal',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 3. community_members
-- --------------------------------------------------------
create table public.community_members (
  community_id uuid not null references public.communities(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

-- --------------------------------------------------------
-- 4. posts
-- --------------------------------------------------------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  community_id uuid references public.communities(id) on delete set null,
  title text not null,
  content text not null,
  category text not null default 'Discussion',
  likes_count integer not null default 0,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 5. comments
-- --------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 6. problems (Problem Radar)
-- --------------------------------------------------------
create table public.problems (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  urgency text not null default 'medium' check (urgency in ('low', 'medium', 'high', 'critical')),
  status text not null default 'reported' check (status in ('reported', 'under_review', 'in_progress', 'resolved', 'closed')),
  location_label text not null,
  latitude double precision,
  longitude double precision,
  hide_exact_location boolean not null default false,
  image_url text,
  duplicate_of uuid references public.problems(id) on delete set null,
  moderation_status text not null default 'approved' check (moderation_status in ('pending', 'approved', 'flagged')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 7. problem_votes
-- --------------------------------------------------------
create table public.problem_votes (
  problem_id uuid not null references public.problems(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (problem_id, user_id)
);

-- --------------------------------------------------------
-- 8. help_requests
-- --------------------------------------------------------
create table public.help_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null check (category in ('Education', 'Technology', 'Food', 'Clothing', 'Transportation', 'Volunteering', 'Other assistance')),
  location text not null,
  urgency text not null default 'medium' check (urgency in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open' check (status in ('open', 'matched', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 9. help_offers
-- --------------------------------------------------------
create table public.help_offers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null check (category in ('Education', 'Technology', 'Food', 'Clothing', 'Transportation', 'Volunteering', 'Other assistance')),
  location text not null,
  status text not null default 'available' check (status in ('available', 'matched', 'completed', 'paused')),
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 10. help_matches
-- --------------------------------------------------------
create table public.help_matches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.help_requests(id) on delete cascade,
  offer_id uuid not null references public.help_offers(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'completed', 'cancelled')),
  requester_confirmed boolean not null default false,
  helper_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (request_id, offer_id)
);

-- --------------------------------------------------------
-- 11. resources
-- --------------------------------------------------------
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid references public.profiles(id) on delete set null,
  title text not null,
  description text not null,
  category text not null,
  url text,
  location text default 'Nepal',
  is_verified boolean not null default false,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 12. saved_resources
-- --------------------------------------------------------
create table public.saved_resources (
  resource_id uuid not null references public.resources(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (resource_id, user_id)
);

-- --------------------------------------------------------
-- 13. notifications
-- --------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 14. contributions (Verified Impact Records)
-- --------------------------------------------------------
create table public.contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('problem_resolved', 'help_completed', 'donation', 'volunteering', 'resource_verified')),
  reference_id uuid,
  description text not null,
  verified_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- 15. reports (Moderation queue)
-- --------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('post', 'comment', 'problem', 'resource', 'user')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- --------------------------------------------------------
-- Indexes for fast filtering & feeds
-- --------------------------------------------------------
create index idx_posts_created_at on public.posts (created_at desc);
create index idx_comments_post_id on public.comments (post_id);
create index idx_problems_status on public.problems (status);
create index idx_problems_category on public.problems (category);
create index idx_help_requests_category on public.help_requests (category, status);
create index idx_help_offers_category on public.help_offers (category, status);
create index idx_notifications_user_unread on public.notifications (user_id, is_read);
create index idx_contributions_user on public.contributions (user_id);

-- --------------------------------------------------------
-- Enable Row Level Security (RLS) on ALL tables
-- --------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.problems enable row level security;
alter table public.problem_votes enable row level security;
alter table public.help_requests enable row level security;
alter table public.help_offers enable row level security;
alter table public.help_matches enable row level security;
alter table public.resources enable row level security;
alter table public.saved_resources enable row level security;
alter table public.notifications enable row level security;
alter table public.contributions enable row level security;
alter table public.reports enable row level security;

-- --------------------------------------------------------
-- Basic RLS Policies (Public read where safe, owner/staff write)
-- --------------------------------------------------------

-- profiles: anyone can read; users can update their own profile (but NOT their role)
create policy "Profiles are publicly readable" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = public.get_my_role());
create policy "Admins manage all profiles" on public.profiles for update
  using (public.get_my_role() = 'admin');

-- communities & memberships
create policy "Communities readable by all" on public.communities for select using (true);
create policy "Staff create communities" on public.communities for insert with check (public.is_staff());
create policy "Memberships readable by all" on public.community_members for select using (true);
create policy "Users join communities" on public.community_members for insert with check (auth.uid() = user_id);
create policy "Users leave communities" on public.community_members for delete using (auth.uid() = user_id);

-- posts & comments
create policy "Visible posts readable by all" on public.posts for select using (not is_hidden or public.is_staff());
create policy "Auth users create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Owners or staff update posts" on public.posts for update using (auth.uid() = author_id or public.is_staff());
create policy "Owners or staff delete posts" on public.posts for delete using (auth.uid() = author_id or public.is_staff());

create policy "Comments readable by all" on public.comments for select using (true);
create policy "Auth users create comments" on public.comments for insert with check (auth.uid() = author_id);
create policy "Owners or staff delete comments" on public.comments for delete using (auth.uid() = author_id or public.is_staff());

-- problems & votes
create policy "Problems readable by all" on public.problems for select using (true);
create policy "Auth users report problems" on public.problems for insert with check (auth.uid() = reporter_id);
create policy "Reporters or staff update problems" on public.problems for update using (auth.uid() = reporter_id or public.is_staff());

create policy "Votes readable by all" on public.problem_votes for select using (true);
create policy "Users vote once" on public.problem_votes for insert with check (auth.uid() = user_id);
create policy "Users remove own vote" on public.problem_votes for delete using (auth.uid() = user_id);

-- help requests, offers, matches
create policy "Requests readable by all" on public.help_requests for select using (true);
create policy "Auth users create requests" on public.help_requests for insert with check (auth.uid() = user_id);
create policy "Owners update own requests" on public.help_requests for update using (auth.uid() = user_id or public.is_staff());

create policy "Offers readable by all" on public.help_offers for select using (true);
create policy "Auth users create offers" on public.help_offers for insert with check (auth.uid() = user_id);
create policy "Owners update own offers" on public.help_offers for update using (auth.uid() = user_id or public.is_staff());

create policy "Matches readable by participants or staff" on public.help_matches for select using (
  public.is_staff()
  or exists (select 1 from public.help_requests r where r.id = request_id and r.user_id = auth.uid())
  or exists (select 1 from public.help_offers o where o.id = offer_id and o.user_id = auth.uid())
);
create policy "Auth users create matches" on public.help_matches for insert with check (auth.uid() is not null);
create policy "Participants update matches" on public.help_matches for update using (
  public.is_staff()
  or exists (select 1 from public.help_requests r where r.id = request_id and r.user_id = auth.uid())
  or exists (select 1 from public.help_offers o where o.id = offer_id and o.user_id = auth.uid())
);

-- resources & bookmarks
create policy "Resources readable by all" on public.resources for select using (true);
create policy "Auth users submit resources" on public.resources for insert with check (auth.uid() = submitted_by and is_verified = false);
create policy "Staff verify/update resources" on public.resources for update using (public.is_staff());

create policy "Users manage own saved resources" on public.saved_resources for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- notifications (private to owner)
create policy "Users view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users mark own notifications read" on public.notifications for update using (auth.uid() = user_id);

-- contributions (publicly viewable impact ledger, staff-verified writes)
create policy "Contributions publicly readable" on public.contributions for select using (true);
create policy "Staff record verified contributions" on public.contributions for insert with check (public.is_staff());

-- reports (private moderation queue)
create policy "Users submit reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Staff view and manage reports" on public.reports for select using (public.is_staff() or auth.uid() = reporter_id);
create policy "Staff update reports" on public.reports for update using (public.is_staff());