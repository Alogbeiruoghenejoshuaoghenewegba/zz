# LinkUp — Merged Full-Stack App

One Next.js 15 project. Frontend pages + API routes run together as a
single application — `npm run dev` starts both.

## 1. Summary of what was implemented this pass

Building on the previous pass (Auth + AI Companion), this pass adds real,
working backend + frontend for:

- **Real-time Community chat** — join/leave rooms, send/receive messages
  via **Supabase Realtime** (`postgres_changes`, not polling), reply-to,
  emoji reactions, edit/delete own messages. `src/lib/services/community.service.ts`,
  `src/components/CommunityRooms.tsx`, `supabase/realtime.sql`.
- **Events** — public listing, admin create/edit/archive/delete, register/
  cancel with waitlisting past capacity, confirmation notifications.
  `src/lib/services/event.service.ts`, `src/components/EventsPanel.tsx`.
- **Daily Reflections** — admin create/edit/delete/schedule/publish, user
  like/bookmark with real counts. `src/lib/services/reflection.service.ts`,
  `src/components/GrowthPanel.tsx`.
- **Games** — generic progress/streak/points/badge system backing the
  Gratitude Challenge (wired end-to-end) and ready for the others (Journal,
  Trivia, Conversation Cards, Kindness Missions all use the same
  `POST /api/games/:slug/progress` endpoint — only the frontend UI for those
  specific games still needs building). `src/lib/services/game.service.ts`.
- **Notifications** — real DB-backed list/unread-count/mark-read, created
  automatically on replies, event registration, and badge-earning.
  `src/components/NotificationsBell.tsx` in the nav.
- **File uploads** — real Supabase Storage integration, wired to profile
  avatars (`src/app/profile/page.tsx`). `supabase/storage-setup.sql` sets up
  the bucket + policies.
- **User profiles** — view/edit nickname, bio, avatar. `GET/PATCH /api/users/me`.
- **Admin dashboard** — real aggregate stats (user/message/event counts,
  recent signups), admin-gated. `src/app/admin/page.tsx`.
- **Row Level Security** — closed the gap flagged in the previous pass.
  `supabase/rls-policies.sql` now has real policies for every
  user-data table.

## 2. What's genuinely still not done — read before calling this "complete"

- **Games UI**: only Gratitude Challenge has a frontend. Journal, Trivia,
  Conversation Cards, Kindness Missions need their own small UI components
  (the backend API already supports all of them identically).
- **Admin content management UI**: the dashboard shows stats only. Creating/
  editing events and reflections has to be done via direct API calls (e.g.
  Postman/curl) until a form UI is built — the APIs themselves are complete
  and admin-gated.
- **Friend requests/friendships, prayer requests UI, journal UI**: schema
  and nothing else — no API routes yet.
- **Chat image uploads**: the upload API supports a `chat-image` purpose,
  but `CommunityRooms.tsx` doesn't have an image picker wired to it yet
  (companion's Talk tab also doesn't support images).
- **Push/email notifications**: only in-app notifications exist. No web
  push, no email sending (would need a provider like Resend).
- **Full responsive QA pass**: the marketing page CSS is the same
  breakpoint-tested CSS from the original static build. The new components
  (CommunityRooms, GrowthPanel, EventsPanel, admin dashboard, profile page)
  have NOT been manually tested across breakpoints — I can't run a browser
  here to verify. They use the same flexible CSS patterns as the rest of
  the widget, so they should scale, but "should" isn't "verified."
- **Automated tests**: still only cover the Zod validation layer from the
  previous pass. None of this pass's services/routes have tests yet.
- **Build/type-check**: still unverified end-to-end — see the note below.

## 3. Build & run instructions

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase + OpenAI keys
npx prisma migrate dev --name init
npm run prisma:seed
```

Then, in the Supabase SQL Editor (or via `psql $DIRECT_URL -f <file>`), run
these two files **in order**:
```
supabase/storage-setup.sql
supabase/realtime.sql
supabase/rls-policies.sql
```

Add to Supabase → Authentication → URL Configuration → Redirect URLs:
- `http://localhost:3000/auth/callback`
- `http://localhost:3000/auth/reset-password`

```bash
npm run dev
```

To make yourself an admin (for the dashboard and event/reflection creation),
run this once your user exists:
```sql
insert into admins (id, user_id) values (gen_random_uuid(), 'YOUR_USER_UUID');
update users set role = 'ADMIN' where id = 'YOUR_USER_UUID';
```

### Deploying (Vercel)
1. Push this repo to GitHub, import into Vercel.
2. Set all `.env.local` values as Vercel environment variables.
3. Vercel auto-detects Next.js — no `vercel.json` needed. Override the
   build command to `prisma migrate deploy && next build` so schema changes
   apply automatically on deploy.
4. Run the three `supabase/*.sql` files against your production database
   once (they're idempotent-ish but review before re-running).

### ⚠️ Honest build-error disclaimer, unchanged from last time
I still have no network access in this sandbox — I cannot run
`npm install`, `next build`, or hit a real Supabase/OpenAI project. Every
file across the whole project (71 files as of this pass) passes a real
TypeScript+JSX syntax check with 0 errors, and I hand-verified every Prisma
compound-key name against the schema. That catches syntax bugs and a class
of schema-mismatch bugs — it does not catch every possible type error
against installed package versions, or runtime bugs. Budget real time for
your first `npm install && npm run build`.

## Previous pass's content below, still accurate


Checked against the exact checklist from the integration brief:

- ✅ Frontend and backend are merged into **one project** (this repo — pages
  in `src/app`, API routes in `src/app/api`, no separate frontend repo anymore)
- ✅ Chatbot works with **real** AI responses — streamed from OpenAI through
  `/api/chat`, rendered token-by-token in `LinkCompanion.tsx`
- ✅ User authentication works — signup/login/logout/forgot/reset password,
  all calling real Supabase-backed routes from real forms (`/login`, `/signup`,
  `/auth/reset-password`)
- ✅ Database operations work — Prisma writes real rows for users, profiles,
  chat sessions, messages
- ⏳ Community chat — **not real yet.** Schema is ready (`ChatSession` with
  `type: COMMUNITY_ROOM`), but there's no Realtime subscription or room API.
  Not shown as functional in the UI (see "Coming Soon" note below).
- ⏳ Events — same status: schema exists, no API, no UI wired.
- ⏳ Daily reflections — same status.
- ⏳ Games — same status.
- ⏳ File uploads — no Supabase Storage integration yet.
- ⏳ Notifications — no API or realtime wiring yet.
- ✅ Every button that's actually shown performs a real action — I did **not**
  wire buttons to features that don't have a backend; instead those are
  visibly marked "Coming Soon" in the companion widget rather than faked.
- ✅ Forms submit successfully (auth forms) and are validated server-side (Zod)
- ✅ No placeholder *content* — copy is real, images are real files (not
  base64 blobs anymore — see below)
- ⚠️ "Project builds without errors" — **unverified.** My sandbox has no
  network access, so I cannot run `npm install` or `next build` here. Every
  file passed a real TypeScript/JSX syntax check (0 errors across 34 files),
  but that only catches syntax issues, not type errors against the actual
  installed package types, missing imports, or runtime bugs. Budget time to
  fix real build errors on your first `npm install && npm run build` —
  that's expected with a project this size that's never been compiled.
- ❌ "Ready for deployment" — not yet, honestly, until the ⏳ items above are
  built and RLS is configured (see Security below).

## What changed from the previous two deliverables

- The old static HTML file used `window.storage` and browser calls to
  Anthropic directly — those only work inside Claude.ai's artifact sandbox.
  The AI Companion is now a real React client component (`LinkCompanion.tsx`)
  calling your own `/api/chat` route, which is what actually keeps the OpenAI
  key server-side and off the client, as the brief required.
- Images went from base64-embedded (fine for a single portable HTML file,
  wasteful for a real app) to real files in `public/images/`, referenced with
  `next/image` for automatic optimization/lazy-loading.
- The companion no longer pretends to have working Community/Reflections/
  Games/Events tabs — those are visibly labeled "Coming Soon" until their
  backend modules exist, instead of quietly doing nothing when clicked.

## Setup

Same as before — see the original setup section:

```bash
npm install
cp .env.local.example .env.local   # fill in Supabase + OpenAI keys
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev
```

Also add to Supabase → Authentication → URL Configuration → Redirect URLs:
- `http://localhost:3000/auth/callback`
- `http://localhost:3000/auth/reset-password`

## ⚠️ Security gap to close before any production use

Prisma-created tables do **not** have Row Level Security enabled by default —
that's a raw Postgres behavior, separate from Supabase's dashboard-managed
tables. Right now, the anon key can read/write more than it should at the
database level unless you add RLS policies. Minimum before going live:

```sql
alter table users enable row level security;
alter table profiles enable row level security;
alter table messages enable row level security;
alter table chat_sessions enable row level security;
alter table admins enable row level security;
-- repeat for every table, then add policies, e.g.:
create policy "users read own profile" on profiles
  for select using (auth.uid() = user_id);
create policy "users update own profile" on profiles
  for update using (auth.uid() = user_id);
```

This wasn't in the original brief's checklist explicitly, but it's the kind
of thing that "ready for deployment" has to include — flagging it now rather
than after it becomes a real vulnerability.

## Next in the queue

Same as last time, unchanged: Supabase Realtime community chat, Events CRUD,
Reflections CRUD, Games API, Notifications, Supabase Storage — plus now RLS
policies. Say which to build next.
