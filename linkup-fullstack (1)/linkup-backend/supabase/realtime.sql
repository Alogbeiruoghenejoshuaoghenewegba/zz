-- ============================================================
-- Enable Supabase Realtime for community chat.
-- Run this once against your Supabase Postgres (SQL Editor, or
-- `psql $DIRECT_URL -f supabase/realtime.sql`) after your first
-- `prisma migrate dev` has created the tables.
-- ============================================================

-- Realtime broadcasts row changes via Postgres logical replication.
-- Adding a table to the `supabase_realtime` publication is what makes
-- `supabase.channel(...).on('postgres_changes', ...)` receive events
-- for it — this is what the frontend uses instead of polling.

alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table message_reactions;
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table community_members;

-- Realtime respects Row Level Security. Until you add real RLS policies
-- (see INTEGRATION.md), these tables are unrestricted at the Postgres
-- level, so subscriptions will work but are NOT production-safe yet.
