create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '',
  category text not null default 'Personal',
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  tags text[] not null default '{}',
  assignee text,
  due_date date,
  due_time time,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_user_created_idx on public.tasks (user_id, created_at desc);
create index if not exists tasks_user_due_idx on public.tasks (user_id, due_date);

alter table public.tasks enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

drop policy if exists "Users can read their own tasks" on public.tasks;
create policy "Users can read their own tasks" on public.tasks
  for select using (auth.uid() = user_id);

drop policy if exists "Users can create their own tasks" on public.tasks;
create policy "Users can create their own tasks" on public.tasks
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks" on public.tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks" on public.tasks
  for delete using (auth.uid() = user_id);

create or replace function public.set_task_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_task_updated_at on public.tasks;
create trigger set_task_updated_at before update on public.tasks
  for each row execute function public.set_task_updated_at();

-- Categories belong to an individual account and can be created before tasks exist.
create table if not exists public.user_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now()
);

create unique index if not exists user_categories_user_name_idx
  on public.user_categories (user_id, lower(name));

alter table public.user_categories enable row level security;

grant select, insert, update, delete on public.user_categories to authenticated;

drop policy if exists "Users can read their own categories" on public.user_categories;
create policy "Users can read their own categories" on public.user_categories
  for select using (auth.uid() = user_id);

drop policy if exists "Users can create their own categories" on public.user_categories;
create policy "Users can create their own categories" on public.user_categories
  for insert with check (auth.uid() = user_id);

drop policy if exists "Users can update their own categories" on public.user_categories;
create policy "Users can update their own categories" on public.user_categories
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own categories" on public.user_categories;
create policy "Users can delete their own categories" on public.user_categories
  for delete using (auth.uid() = user_id);

-- Enable live updates in Supabase Realtime. Ignore the duplicate-object error
-- if this table is already part of the publication.
do $$
begin
  alter publication supabase_realtime add table public.tasks;
exception when duplicate_object then null;
end;
$$;
