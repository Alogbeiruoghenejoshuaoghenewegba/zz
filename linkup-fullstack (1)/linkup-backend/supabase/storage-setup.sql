-- ============================================================
-- Run once in the Supabase SQL Editor (or via the dashboard's
-- Storage UI) before /api/upload will work.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('linkup-uploads', 'linkup-uploads', true)
on conflict (id) do nothing;

-- Anyone can read (bucket is public — these are profile photos, event
-- banners, etc., meant to be visible). Only the uploading user's own
-- folder (first path segment after purpose = their user id) can be
-- written to, enforced by matching auth.uid() against the path.

create policy "public read access"
on storage.objects for select
using (bucket_id = 'linkup-uploads');

create policy "users upload to their own folder"
on storage.objects for insert
with check (
  bucket_id = 'linkup-uploads'
  and (storage.foldername(name))[2] = auth.uid()::text
);

create policy "users delete their own uploads"
on storage.objects for delete
using (
  bucket_id = 'linkup-uploads'
  and (storage.foldername(name))[2] = auth.uid()::text
);
