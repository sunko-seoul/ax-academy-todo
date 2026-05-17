-- Migration: todos + subtasks 테이블 생성 및 RLS 설정
-- Feature: 002-supabase-auth-cloud

-- ── todos ──────────────────────────────────────────────────────────────────
create table if not exists todos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  due         text not null default '',
  priority    text not null default 'none',
  category    text not null default 'personal',
  starred     boolean not null default false,
  done        boolean not null default false,
  notes       text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table todos enable row level security;

create policy "todos: 자신의 항목만 접근"
  on todos for all
  using  (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── subtasks ───────────────────────────────────────────────────────────────
create table if not exists subtasks (
  id         uuid primary key default gen_random_uuid(),
  todo_id    uuid references todos(id) on delete cascade not null,
  text       text not null,
  done       boolean not null default false,
  sort_order integer not null default 0
);

alter table subtasks enable row level security;

create policy "subtasks: 자신의 todo에 속한 항목만 접근"
  on subtasks for all
  using (
    exists (
      select 1 from todos
      where todos.id = subtasks.todo_id
        and todos.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from todos
      where todos.id = subtasks.todo_id
        and todos.user_id = auth.uid()
    )
  );
