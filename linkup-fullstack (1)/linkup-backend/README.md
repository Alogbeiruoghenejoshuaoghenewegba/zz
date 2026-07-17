# LinkUp Backend

Next.js 15 (App Router) + TypeScript + Prisma + Supabase (Auth/Postgres/Realtime)
+ OpenAI, built to sit behind the existing LinkUp frontend.

## Status — what's real right now

✅ **Done, fully implemented, no placeholders:**
- Full Prisma schema — all 23 tables from the spec, with relations, indexes,
  cascades, and soft deletes where it matters (`prisma/schema.prisma`)
- Supabase Auth: signup, login, logout, forgot password, reset password,
  email verification (status check + resend), session endpoint
- Edge middleware that protects routes and enforces admin-only routes
- **AI Companion — the priority module**: `/api/chat` streams real OpenAI
  responses token-by-token, persists every message, maintains session memory
  (last 20 messages sent as context), and supports conversation restoration
  (`GET /api/chat/:sessionId`) and pagination (`GET /api/chat/:sessionId/messages`)
- Rate limiting (in-memory for dev; drop-in Upstash Redis for production —
  see `src/lib/utils/rate-limit.ts`)
- Zod validation on every route, centralized error handling, typed API responses
- Seed script for communities, games, badges, and sample reflections
- Real unit tests for the validation layer (`npm test`)

⏳ **Scoped but not yet built** — next iterations, one module at a time
(matching how the rest of this project has been built):
- Realtime community chat via Supabase Realtime (schema is ready — `chat_sessions`
  with `type = COMMUNITY_ROOM`, `messages`, `message_reactions`)
- Events CRUD + registration + reminders
- Daily reflections CRUD (admin) + like/bookmark/comment (user)
- Games API (gratitude challenge, journal, trivia, kindness missions) + streaks/badges
- Notifications (real-time + email)
- File storage (avatars, event banners, chat images) via Supabase Storage
- Friend requests / friendships
- Reports + admin moderation endpoints
- Full API documentation (OpenAPI/Swagger)
- Integration/API-level tests (current tests cover validation only)

Say which of these to build next and I'll build it the same way as the rest —
real code, not scaffolding.

## Why you need to run this yourself

This code was written in a sandboxed environment with no network access, so
it's never been through `npm install`, `next build`, a real Supabase project,
or a real OpenAI key. It's been checked carefully for correctness, but you
are the first one to actually run it — expect to fix small things (a version
mismatch, an env var typo) the way you would with any new codebase.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Create a Supabase project
- Go to [supabase.com](https://supabase.com), create a project
- In **Authentication → URL Configuration**, set your site URL and add
  `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/reset-password`
  as redirect URLs
- In **Authentication → Email Templates**, the default confirm/reset templates work out of the box

### 3. Configure environment variables
```bash
cp .env.local.example .env.local
```
Fill in:
- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`
  — from Project Settings → API
- `DATABASE_URL` / `DIRECT_URL` — from Project Settings → Database → Connection string
  (pooled connection for `DATABASE_URL`, direct connection for `DIRECT_URL`)
- `OPENAI_API_KEY` — from platform.openai.com

### 4. Run migrations and seed the database
```bash
npx prisma migrate dev --name init
npm run prisma:seed
```

### 5. Run it
```bash
npm run dev
```

### 6. Run tests
```bash
npm test
```

## Frontend integration notes

**Auth**: the frontend should call `/api/auth/signup`, `/api/auth/login`, etc.
directly with `credentials: "include"` so the Supabase session cookie is set.
Check auth state with `GET /api/auth/session`.

**AI Companion streaming**: `POST /api/chat` returns a raw streamed response
body (not SSE-framed — just plain text chunks), which is enough for a simple
reader loop:

```js
const res = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  credentials: "include",
  body: JSON.stringify({ content: userMessage, mood: "okay" }),
});
const reader = res.body.getReader();
const decoder = new TextDecoder();
let text = "";
while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  text += decoder.decode(value, { stream: true });
  // render `text` incrementally
}
```
The session id used is returned in the `X-Session-Id` response header —
store it and pass it back as `sessionId` on the next message to keep
the conversation going.

## Architecture notes

- **Route handlers stay thin.** All business logic lives in `src/lib/services/*`;
  routes just validate input, call a service, and format the response.
- **Two Supabase clients**: `createSupabaseServerClient()` (cookie-aware, respects
  RLS, used in almost every route) vs `createSupabaseAdminClient()` (service-role,
  bypasses RLS — only for trusted admin/background code).
- **Prisma vs Supabase client**: Prisma/Postgres is the source of truth for app
  data (via `DATABASE_URL`); the Supabase JS client is used specifically for
  Auth and will be used for Realtime/Storage in the next iteration. Both point
  at the same Postgres database.
- **Errors**: throw `AppError` subclasses from `src/lib/utils/errors.ts` inside
  services; routes catch everything with `handleApiError()` for a consistent
  JSON error shape (`{ error: { code, message } }`).
