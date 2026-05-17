# Data Model: Real Authentication & Cloud Storage

**Feature**: 002-supabase-auth-cloud  
**Date**: 2026-05-17

---

## Supabase Schema

### `auth.users` (Supabase 내장)

Supabase Auth가 관리. 직접 접근하지 않고 `auth.uid()`로 참조.

| 컬럼 | 타입 | 설명 |
|------|------|------|
| `id` | `uuid` | PK, 사용자 식별자 |
| `email` | `text` | 이메일 (이메일 로그인 시) |
| `provider` | `text` | `email` 또는 `google` |

---

### `todos` 테이블

```sql
create table todos (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  title       text not null,
  due         text not null default '',           -- 'YYYY-MM-DD' 또는 ''
  priority    text not null default 'none',       -- 'high' | 'med' | 'low' | 'none'
  category    text not null default 'personal',   -- 'design' | 'dev' | 'meeting' | 'plan' | 'personal'
  starred     boolean not null default false,
  done        boolean not null default false,
  notes       text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
```

**RLS 정책**:
```sql
alter table todos enable row level security;

create policy "todos: 자신의 항목만 접근"
  on todos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

---

### `subtasks` 테이블

```sql
create table subtasks (
  id         uuid primary key default gen_random_uuid(),
  todo_id    uuid references todos(id) on delete cascade not null,
  text       text not null,
  done       boolean not null default false,
  sort_order integer not null default 0
);
```

**RLS 정책**:
```sql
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
```

---

## TypeScript 타입 매핑

기존 `src/lib/types.ts`의 `Task` / `Subtask` 타입은 **변경 없이** 유지.  
단, `id` 필드는 기존 `Math.random()` 생성 단문자열 대신 `uuid`가 된다.

| 기존 (localStorage) | Supabase 컬럼 |
|---------------------|---------------|
| `task.id` | `todos.id` (uuid) |
| `task.title` | `todos.title` |
| `task.due` | `todos.due` |
| `task.priority` | `todos.priority` |
| `task.category` | `todos.category` |
| `task.starred` | `todos.starred` |
| `task.done` | `todos.done` |
| `task.notes` | `todos.notes` |
| `task.subs[]` | `subtasks` (JOIN) |
| `sub.id` | `subtasks.id` (uuid) |
| `sub.text` | `subtasks.text` |
| `sub.done` | `subtasks.done` |

---

## 데이터 흐름

```
로그인 성공
  └→ TasksProvider mount
       └→ supabase.from('todos').select('*, subtasks(*)').eq('user_id', uid)
            └→ dispatch({ type: 'hydrate', tasks: rows })

할 일 추가
  └→ supabase.from('todos').insert({ ...task, user_id: uid })
       └→ 반환된 id로 dispatch({ type: 'add', id: newId, ... })

할 일 수정
  └→ supabase.from('todos').update(patch).eq('id', id)
       └→ dispatch({ type: 'update', id, patch })

할 일 삭제
  └→ supabase.from('todos').delete().eq('id', id)
       └→ dispatch({ type: 'delete', id })

서브태스크 추가
  └→ supabase.from('subtasks').insert({ todo_id: taskId, text, done: false, sort_order })
       └→ dispatch({ type: 'addSub', taskId, subId: newId, text })
```

---

## Migration 파일 위치

```text
supabase/
└── migrations/
    └── 20260517000000_add_todos_and_rls.sql
```

이 파일은 Supabase MCP `apply_migration`으로 실행.
