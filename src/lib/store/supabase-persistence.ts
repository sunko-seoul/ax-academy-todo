// Supabase CRUD for todos and subtasks.
// Replaces localStorage persistence for cloud storage and cross-device sync.

import type { Task, Subtask } from '@/lib/types';
import { createClient } from '@/lib/supabase/client';

/** DB row → Task 변환 */
function rowToTask(row: Record<string, unknown>): Task {
  const subs: Subtask[] = Array.isArray(row.subtasks)
    ? (row.subtasks as Record<string, unknown>[]).map((s) => ({
        id: s.id as string,
        text: s.text as string,
        done: s.done as boolean,
      }))
    : [];

  return {
    id: row.id as string,
    title: row.title as string,
    due: (row.due as string) ?? '',
    priority: (row.priority as Task['priority']) ?? 'none',
    category: (row.category as Task['category']) ?? 'personal',
    starred: (row.starred as boolean) ?? false,
    done: (row.done as boolean) ?? false,
    notes: (row.notes as string) ?? '',
    subs,
    completedAt: (row.completed_at as string) ?? undefined,
  };
}

/** 현재 로그인 사용자의 모든 할 일을 subtasks 포함하여 로드 */
export async function loadTasksFromSupabase(): Promise<Task[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('todos')
    .select('*, subtasks(*)')
    .order('created_at', { ascending: true });

  if (error || !data) return [];
  return data.map(rowToTask);
}

/** 새 할 일을 INSERT — 생성된 uuid 반환 */
export async function insertTask(
  task: Omit<Task, 'id' | 'subs'>,
  userId: string
): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase
    .from('todos')
    .insert({ ...task, user_id: userId })
    .select('id')
    .single();
  return (data as { id: string }).id;
}

/** 할 일 필드 UPDATE */
export async function updateTask(
  id: string,
  patch: Partial<Omit<Task, 'id' | 'subs'>>
): Promise<void> {
  const supabase = createClient();
  // Map camelCase Task fields → snake_case DB columns
  const { completedAt, ...rest } = patch;
  const dbPatch: Record<string, unknown> = {
    ...rest,
    updated_at: new Date().toISOString(),
  };
  if ('completedAt' in patch) {
    dbPatch.completed_at = completedAt ?? null;
  }
  await supabase.from('todos').update(dbPatch).eq('id', id);
}

/** 할 일 DELETE (subtasks cascade 자동 삭제) */
export async function deleteTask(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('todos').delete().eq('id', id);
}

/** 서브태스크 INSERT — 생성된 uuid 반환 */
export async function insertSubtask(todoId: string, text: string): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase
    .from('subtasks')
    .insert({ todo_id: todoId, text, done: false, sort_order: 0 })
    .select('id')
    .single();
  return (data as { id: string }).id;
}

/** 서브태스크 UPDATE */
export async function updateSubtask(
  id: string,
  patch: { done?: boolean; text?: string }
): Promise<void> {
  const supabase = createClient();
  await supabase.from('subtasks').update(patch).eq('id', id);
}

/** 서브태스크 DELETE */
export async function deleteSubtask(id: string): Promise<void> {
  const supabase = createClient();
  await supabase.from('subtasks').delete().eq('id', id);
}
