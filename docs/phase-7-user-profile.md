Phase 7: User Profile & Activity

Objective

Implement the User Profile & Activity page for CommonGround Nepal, allowing signed-in members to:

View and edit their profile details (full_name, location_name, bio).

View and manage (delete) their own activity across all platform modules via tabs:

Problem Reports (problems)

Help Requests (help_requests)

Help Offers (help_offers)

My Matches (help_matches)

Posts (posts)

Tech Stack & Project Conventions

Frontend: Vite + React, Tailwind CSS v4 (dark/light mode via CSS variables like --border-subtle, --text-muted, --text-primary, --bg-app).

Backend: Supabase (PostgreSQL + RLS + PostgREST).

Routing: react-router (Link, Route).

Icons: lucide-react.

UI Components: Reuse existing components from src/components/ui/: Card, Button, Badge.

Auth: Reuse useAuth() from src/context/AuthContext ({ user, profile }).

Supabase Client: Import { supabase } from src/lib/supabase.

Data Fetching Rule: Always use two-step profile/relation lookups instead of PostgREST foreign-key joins to avoid schema cache / relationship ambiguity errors.

Step 1: Git Branch

git checkout main && git pull
git checkout -b phase-7/user-profile


Step 2: Database Migration (Supabase SQL Editor)

Ensure public.profiles has the required columns and allows authenticated users to update their own row. Save a copy as supabase/migrations/005_user_profile.sql:

alter table public.profiles
  add column if not exists full_name text,
  add column if not exists location_name text,
  add column if not exists bio text;

alter table public.profiles enable row level security;

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

notify pgrst, 'reload schema';


Step 3: Create / Replace src/pages/Profile.jsx

Requirements for Profile.jsx:

If !user, render a centered Card prompting the user to sign in with a <Link to="/login"> button.

Profile Form Card:

Display avatar icon, full_name (or fallback 'Community Member'), user.email, profile.role, and a location Badge if location_name is set.

Controlled inputs for full_name, location_name, and bio.

Submit updates public.profiles where id = user.id and displays inline save feedback ('Profile saved.' or error message).

Activity Tabs:

Tabs for: problems, requests, offers, matches, posts with live counts.

Fetch all 5 lists in parallel using Promise.all filtered by the current user:

problems: .eq('reporter_id', user.id)

requests: .eq('author_id', user.id)

offers: .eq('author_id', user.id)

matches: .eq('helper_id', user.id) (then perform a second query on help_requests with .in('id', reqIds) to attach request_title and request_location)

posts: .eq('author_id', user.id) (verify column name in existing posts table; adjust to user_id if needed)

Each activity row displays a title, concise metadata line, and a delete button (Trash2 icon) that deletes the row from Supabase and removes it from local state.

Step 4: Wire Routing & Navigation

In src/App.jsx, import Profile from ./pages/Profile and register:

<Route path="/profile" element={<Profile />} />


In the navbar/sidebar component, add a Profile navigation link pointing to /profile (if not already present).

Step 5: Verification Checklist

[ ] Run npm run dev and navigate to /profile while signed out → shows sign-in prompt.

[ ] Sign in and navigate to /profile → profile fields pre-populate from AuthContext.

[ ] Edit full_name, location_name, and bio, click Save Profile, and refresh → changes persist in Supabase.

[ ] Switch through all 5 activity tabs → counts and rows load without console errors.

[ ] Verify the My Matches tab displays the corresponding help request title and location (two-step lookup).

[ ] Delete a test item from any tab and refresh → deletion persists in Supabase.

[ ] Confirm dark and light modes look clean with proper contrast.

Step 6: Build, Commit & Merge

npm run build
git add .
git commit -m "feat(phase-7): add user profile editing and activity tabs"
git push -u origin phase-7/user-profile


Then merge into main:

git checkout main
git merge phase-7/user-profile
git push
