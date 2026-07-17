-- ============================================================
-- Row Level Security policies.
-- Run once against your Supabase Postgres, after `prisma migrate dev`.
-- Prisma-created tables have RLS OFF by default — this file turns it on
-- and adds policies for every table exposed to the anon/authenticated
-- key. Tables only ever touched by service-role code (which bypasses
-- RLS entirely) still get RLS enabled for defense-in-depth, with no
-- policies — meaning even a leaked anon key can't touch them directly.
-- ============================================================

-- ---------- users / profiles ----------
alter table users enable row level security;
alter table profiles enable row level security;
alter table admins enable row level security; -- no policies: service-role only

create policy "users can read their own row" on users
  for select using (auth.uid() = id);

create policy "profiles are publicly readable" on profiles
  for select using (true); -- nickname/avatar/bio are meant to be seen in community/chat UI

create policy "users can update their own profile" on profiles
  for update using (auth.uid() = user_id);

-- ---------- chat: AI companion + community rooms ----------
alter table chat_sessions enable row level security;
alter table messages enable row level security;
alter table message_reactions enable row level security;

create policy "users can read their own AI companion sessions" on chat_sessions
  for select using (type = 'AI_COMPANION' and auth.uid() = user_id);

create policy "any authenticated user can read community room sessions" on chat_sessions
  for select using (type = 'COMMUNITY_ROOM' and auth.uid() is not null);

create policy "users can read messages in their own AI sessions" on messages
  for select using (
    exists (
      select 1 from chat_sessions cs
      where cs.id = messages.chat_session_id
        and cs.type = 'AI_COMPANION'
        and cs.user_id = auth.uid()
    )
  );

create policy "any authenticated user can read community room messages" on messages
  for select using (
    exists (
      select 1 from chat_sessions cs
      where cs.id = messages.chat_session_id
        and cs.type = 'COMMUNITY_ROOM'
    )
    and auth.uid() is not null
  );

create policy "users can react as themselves" on message_reactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- communities ----------
alter table communities enable row level security;
alter table community_members enable row level security;

create policy "communities are publicly readable" on communities
  for select using (true);

create policy "users manage their own membership" on community_members
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- events ----------
alter table events enable row level security;
alter table event_registrations enable row level security;

create policy "events are publicly readable" on events
  for select using (deleted_at is null);

create policy "users manage their own registrations" on event_registrations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- reflections ----------
alter table daily_reflections enable row level security;
alter table saved_reflections enable row level security;
alter table reflection_likes enable row level security;

create policy "published reflections are publicly readable" on daily_reflections
  for select using (published_at is not null and deleted_at is null);

create policy "users manage their own saved reflections" on saved_reflections
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own reflection likes" on reflection_likes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- games ----------
alter table games enable row level security;
alter table game_progress enable row level security;
alter table badges enable row level security;
alter table user_badges enable row level security;

create policy "games are publicly readable" on games for select using (true);
create policy "badges are publicly readable" on badges for select using (true);

create policy "users manage their own game progress" on game_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users read their own badges" on user_badges
  for select using (auth.uid() = user_id);

-- ---------- notifications / journal / prayer ----------
alter table notifications enable row level security;
alter table journal_entries enable row level security;
alter table prayer_requests enable row level security;

create policy "users manage their own notifications" on notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own journal" on journal_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users manage their own prayer requests" on prayer_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------- friends / reports / activity logs ----------
-- Enabled with no policies for now (service-role/API-only access via
-- Prisma + requireUser()/requireAdmin() in route handlers). Add policies
-- here if/when these are exposed directly through the Supabase client.
alter table friend_requests enable row level security;
alter table friendships enable row level security;
alter table reports enable row level security;
alter table activity_logs enable row level security;

-- ============================================================
-- NOTE: all app writes currently go through Prisma using DATABASE_URL,
-- which connects as the Postgres role — NOT through the Supabase anon/
-- authenticated key — so Prisma-driven writes are unaffected by RLS.
-- These policies matter specifically for:
--   1. Realtime subscriptions (supabase/realtime.sql), which DO respect
--      RLS and use the authenticated user's JWT
--   2. Any future direct-from-browser Supabase client reads/writes
-- Without this file, a leaked anon key could read/write everything;
-- with it, the anon/authenticated key is scoped to what's listed above.
-- ============================================================
