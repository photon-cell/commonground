# CommonGround

**Small actions. Stronger communities.** CommonGround helps communities in Nepal share local problems, exchange help, and discover useful services.

[Live demo](https://commonground-n35c.netlify.app)

## Screenshots

### Impact Dashboard

![Impact Dashboard showing community metrics](docs/screenshots/impact.jpg)

### Resource Finder

![Resource Finder with category and location filters](docs/screenshots/resources.jpg)

## Features

- **Accounts** — Register, sign in, and manage your profile and preferences.
- **Community** — Publish posts, comment, like, and filter discussions.
- **Problem Radar** — Report issues on a map, support reports, and view their status.
- **Help Exchange** — Create requests and offers and connect through matches.
- **Resource Finder** — Search and filter the Nepal services directory by category and location. Verify listing details directly with the organization.
- **Impact Dashboard** — View community totals and status breakdowns.
- **Notifications** — Review recent activity and mark items as read.
- **Profile and Settings** — Update your name, change your password, and manage appearance and notification preferences.

## Tech stack

React, Vite, JavaScript, Tailwind CSS v4, React Router, Supabase Auth and PostgreSQL, Lucide icons, Leaflet and OpenStreetMap, Recharts, and Netlify.

## Local setup

1. Clone the repository and enter its directory.

   ```sh
   git clone https://github.com/photon-cell/commonground.git
   cd commonground
   npm install
   ```

2. Copy the environment template.

   ```sh
   cp .env.example .env.local
   ```

   On PowerShell, use `Copy-Item .env.example .env.local`.

3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local` using your Supabase project URL and public anon key. Keep the file out of Git.
4. Set up the project database using the SQL files in `supabase/migrations/` and the Help Exchange SQL in `supabase/004_help_exchange.sql`, as appropriate for your database.
5. Start the development server.

   ```sh
   npm run dev
   ```

## Production build

```sh
npm run build
npm run preview
```

Netlify builds with `npm run build` and publishes `dist/`. Configure the same public Supabase environment variables in the Netlify project.

## Routes

| Page | Route |
| --- | --- |
| Home | `/` |
| Community | `/community` |
| Problem Radar | `/problem-radar` |
| Help Exchange | `/help-exchange` |
| Resource Finder | `/resources` |
| Impact Dashboard | `/impact` |
| Notifications | `/notifications` |
| Profile | `/profile` |
| Settings | `/settings` |
| Sign in / Register | `/login` / `/register` |
