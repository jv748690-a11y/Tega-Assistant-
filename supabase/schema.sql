-- Run this in Supabase: SQL Editor -> New Query -> paste and run
-- Safe to re-run: uses "if not exists" everywhere

-- ============ CONVERSATIONS ============
create table if not exists conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text default 'New conversation' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table conversations enable row level security;

drop policy if exists "Users can view their own conversations" on conversations;
create policy "Users can view their own conversations"
  on conversations for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own conversations" on conversations;
create policy "Users can insert their own conversations"
  on conversations for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own conversations" on conversations;
create policy "Users can update their own conversations"
  on conversations for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own conversations" on conversations;
create policy "Users can delete their own conversations"
  on conversations for delete
  using (auth.uid() = user_id);

-- ============ MESSAGES (updated to belong to a conversation) ============
alter table messages add column if not exists conversation_id uuid references conversations(id) on delete cascade;

create index if not exists messages_conversation_id_created_at_idx
  on messages (conversation_id, created_at);

-- ============ REMINDERS ============
create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  text text not null,
  remind_at timestamptz,
  is_done boolean default false not null,
  created_at timestamptz default now() not null
);

alter table reminders enable row level security;

drop policy if exists "Users can view their own reminders" on reminders;
create policy "Users can view their own reminders"
  on reminders for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own reminders" on reminders;
create policy "Users can insert their own reminders"
  on reminders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own reminders" on reminders;
create policy "Users can update their own reminders"
  on reminders for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete their own reminders" on reminders;
create policy "Users can delete their own reminders"
  on reminders for delete
  using (auth.uid() = user_id);
