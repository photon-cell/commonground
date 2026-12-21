# CommonGround

> **Don't just report problems. Help solve them.**

- **Product type:** Community-powered full-stack web platform
- **Initial target market:** Nepal
- **Audience:** Students, individuals and local communities
- **Development ambition:** Production-style application
- **Project motto:** Small actions. Stronger communities.

---

## 1. Vision

CommonGround connects people who need help with people who can provide it.
It allows communities to report problems, exchange resources, organise initiatives and measure their collective impact.
The goal is to make helping others easier, more organised and more accessible.

---

## 2. Core Modules

### A. Community Hub
- Community activity feed.
- Browse community discussions.
- Search and filter posts.
- Like and comment.
- Follow community initiatives.

### B. Problem Radar
- Report community problems.
- Upload photographs.
- Add location and category.
- Support existing reports.
- Track problem status.
- Mark duplicate reports.
- View problems on an interactive map.

**Problem statuses:** Reported, Under review, In progress, Resolved, Closed

### C. Help Exchange
- Request assistance.
- Offer assistance.
- Browse available opportunities.
- Connect requests with relevant offers.
- Accept and complete requests.
- Confirm successful exchanges.

**Categories:** Education, Technology, Food, Clothing, Transportation, Volunteering, Other assistance

### D. Resource Finder
- Discover useful resources.
- Search educational opportunities.
- Find donation centres.
- Discover organisations.
- Submit new resources.
- Save favourite resources.
- Verify resource information.

### E. Community Impact
- Problems resolved, people assisted, donations completed, volunteer contributions.
- Community activity statistics.
- Personal contribution history.

### F. Notifications
- New comments, request updates, help exchange responses, problem status changes, community announcements.

### G. User Profiles
- Profile picture, name and biography, location, skills and interests.
- Contribution history, completed activities, account settings.

### H. Administration
- Review reported content, manage users, verify resources, moderate community posts, review problem reports, handle inappropriate behaviour.

---

## 3. User Roles

- **Guest:** Browse public content, view resources and community problems, register or log in.
- **Member:** Create reports, request and offer help, comment and interact, save resources, receive notifications.
- **Moderator:** Review reported content, moderate posts, review community submissions, handle inappropriate behaviour.
- **Administrator:** Manage platform settings, manage users and moderators, access platform analytics, control administrative permissions.

---

## 4. Main Navigation

1. Home
2. Community
3. Problem Radar
4. Help Exchange
5. Resource Finder
6. Impact Dashboard
7. Notifications
8. Profile
9. Settings

Administrative pages will be available according to user permissions.

---

## 5. Technology Stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, Framer Motion, Recharts
- **Backend:** Supabase, PostgreSQL, Supabase Authentication, Supabase Storage, Supabase Realtime
- **Maps:** Leaflet, OpenStreetMap
- **Development:** VS Code, Git, GitHub, GitHub Copilot, Codex, OpenCode
- **Deployment:** Netlify (frontend), Supabase (backend)

Prefer free and open-source solutions where practical.

---

## 6. Initial Database Design

| Table | Purpose |
| --- | --- |
| `profiles` | User information |
| `communities` | Community information |
| `community_members` | Community membership |
| `posts` | Community posts |
| `comments` | Post comments |
| `problems` | Community problem reports |
| `problem_votes` | Support for problem reports |
| `help_requests` | Requests for assistance |
| `help_offers` | Offers of assistance |
| `help_matches` | Connections between requests and offers |
| `resources` | Resource directory |
| `saved_resources` | Saved resources |
| `notifications` | User notifications |
| `contributions` | Verified contribution records |
| `reports` | Moderation reports |

- Use UUID primary keys, timestamps, foreign keys, and appropriate indexes.
- Apply Row Level Security (RLS) to protect user data and enforce permissions.

---

## 7. Unique Features

1. **Community Priority Engine:** Prioritises problems using community support, urgency, age, and moderation status.
2. **Smart Help Matching:** Suggests relevant offers based on requests, categories, and location.
3. **Verified Impact Records:** Tracks completed contributions with confirmation rather than unverified points.
4. **Duplicate Problem Detection:** Helps users discover existing reports before submitting another.
5. **Community Transparency:** Shows progress and history of community initiatives.

Use transparent rule-based logic initially rather than expensive AI APIs.

---

## 8. Design System

- Premium modern interface with dark and light themes.
- Deep charcoal backgrounds, electric purple primary accents, cyan secondary accents.
- Clean typography, glass-inspired surfaces, smooth animations, responsive layouts, accessible contrast.

---

## 9. Development Phases (Progress Tracker)

### Phase 1 — Foundation
- [ ] Project setup.
- [ ] Design system.
- [ ] Routing.
- [ ] Responsive navigation.
- [ ] Landing page.
- [ ] Dashboard layout.

### Phase 2 — Authentication
- [ ] Registration.
- [ ] Login.
- [ ] Logout.
- [ ] User profiles.
- [ ] Protected routes.

### Phase 3 — Community Hub
- [ ] Posts.
- [ ] Comments.
- [ ] Search.
- [ ] Filtering.
- [ ] Community interactions.

### Phase 4 — Problem Radar
- [ ] Create reports.
- [ ] Upload images.
- [ ] Location support.
- [ ] Voting.
- [ ] Status tracking.
- [ ] Interactive maps.

### Phase 5 — Help Exchange
- [ ] Create requests.
- [ ] Create offers.
- [ ] Matching.
- [ ] Request management.
- [ ] Completion confirmation.

### Phase 6 — Resource Finder
- [ ] Resource directory.
- [ ] Search and filtering.
- [ ] Resource submissions.
- [ ] Bookmarks.
- [ ] Verification.

### Phase 7 — Notifications and Impact
- [ ] Notifications.
- [ ] Contribution tracking.
- [ ] Impact dashboard.
- [ ] Realtime updates.

### Phase 8 — Administration
- [ ] Moderation dashboard.
- [ ] User management.
- [ ] Content review.
- [ ] Resource verification.

### Phase 9 — Finalisation
- [ ] Security review.
- [ ] Testing.
- [ ] Performance optimisation.
- [ ] Mobile responsiveness.
- [ ] Documentation.
- [ ] Deployment.

---

## 10. Security Requirements

- Row Level Security for database access.
- Protected administrative operations & server-side validation.
- Image upload restrictions, auth checks, rate limiting, spam/abuse protection.
- Privacy-conscious location handling.
- No secret keys in frontend code.

**Never trust frontend role checks alone.**

---

## 11. Development Rules

1. Keep components reusable.
2. Separate business logic from UI components.
3. Use a consistent folder structure.
4. Avoid unnecessary dependencies.
5. Use environment variables appropriately.
6. Commit after completing working milestones.
7. Test features before moving forward.
8. Document important architectural decisions.
9. Never overwrite working functionality without reviewing it.
10. Keep all AI coding assistants aligned with this document.

---

## 12. Definition of Success

A real user can:
1. Register an account.
2. Discover their community.
3. Report a problem.
4. Support an existing problem.
5. Request or offer assistance.
6. Discover useful resources.
7. Participate in community initiatives.
8. Track meaningful contributions.
9. Receive relevant notifications.