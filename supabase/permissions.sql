-- Run in the Supabase SQL Editor if the app reports "permission denied".
-- These grants allow signed-in users to reach the tables; row-level security
-- policies in schema.sql continue to limit each user to their own records.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.user_categories to authenticated;

drop policy if exists "Users can update their own categories" on public.user_categories;
create policy "Users can update their own categories" on public.user_categories
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
