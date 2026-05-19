'use client';

// Shared task state. Thin React wrapper around the pure tasksReducer.
//
// Persistence: Supabase cloud storage (replaces localStorage).
// Mount effect loads tasks from Supabase. Each action (add/update/delete)
// writes to Supabase and then updates local state via dispatch.

import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from 'react';
import type { CategoryId, Task, ViewId } from '@/lib/types';
import { tasksReducer } from '@/lib/store/reducer';
import { SAMPLE_TASKS } from '@/lib/store/sample-data';
import {
  loadTasksFromSupabase,
  insertTask,
  updateTask as dbUpdateTask,
  deleteTask as dbDeleteTask,
  insertSubtask,
  updateSubtask,
  deleteSubtask,
} from '@/lib/store/supabase-persistence';
import { createClient } from '@/lib/supabase/client';
import { TODAY_KEY } from '@/lib/store/dates';

interface TasksContextValue {
  tasks: Task[];
  addTask: (title: string, categoryHint: CategoryId | null, view: ViewId) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleDone: (id: string) => void;
  toggleStar: (id: string) => void;
  addSub: (taskId: string, text: string) => void;
  toggleSub: (taskId: string, subId: string) => void;
  deleteSub: (taskId: string, subId: string) => void;
}

const TasksContext = createContext<TasksContextValue | null>(null);

/** 뷰/카테고리 힌트에서 기본 category를 결정 */
function defaultCategory(
  categoryHint: CategoryId | null,
  view: ViewId
): CategoryId {
  if (categoryHint) return categoryHint;
  if (view === 'today' || view === 'upcoming' || view === 'inbox') return 'personal';
  return 'personal';
}

export function TasksProvider({ children }: { children: ReactNode }) {
  // SSR 하이드레이션 일치를 위해 SAMPLE_TASKS로 초기화 후 Supabase 데이터로 교체
  const [tasks, dispatch] = useReducer(tasksReducer, SAMPLE_TASKS);

  // 마운트 시 + 로그인 상태 변경 시 Supabase에서 할 일 로드
  useEffect(() => {
    const supabase = createClient();

    // 최초 로드
    loadTasksFromSupabase().then((loaded) => {
      dispatch({ type: 'hydrate', tasks: loaded });
    });

    // 로그인/로그아웃 이벤트 감지 → 재로드
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') {
        loadTasksFromSupabase().then((loaded) => {
          dispatch({ type: 'hydrate', tasks: loaded });
        });
      } else if (event === 'SIGNED_OUT') {
        dispatch({ type: 'hydrate', tasks: [] });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const value: TasksContextValue = {
    tasks,

    addTask: async (title, categoryHint, view) => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const taskData: Omit<Task, 'id' | 'subs'> = {
        title,
        due: view === 'upcoming' ? '' : TODAY_KEY,
        priority: 'none',
        category: defaultCategory(categoryHint, view),
        starred: false,
        done: false,
        notes: '',
      };
      const id = await insertTask(taskData, user.id);
      dispatch({ type: 'add', id, title, categoryHint, view });
    },

    updateTask: (id, patch) => {
      dbUpdateTask(id, patch);
      dispatch({ type: 'update', id, patch });
    },

    deleteTask: (id) => {
      dbDeleteTask(id);
      dispatch({ type: 'delete', id });
    },

    toggleDone: (id) => {
      const task = tasks.find((t) => t.id === id);
      if (task) {
        const newDone = !task.done;
        dbUpdateTask(id, {
          done: newDone,
          completedAt: newDone ? new Date().toISOString() : undefined,
        });
      }
      dispatch({ type: 'toggleDone', id });
    },

    toggleStar: (id) => {
      const task = tasks.find((t) => t.id === id);
      if (task) dbUpdateTask(id, { starred: !task.starred });
      dispatch({ type: 'toggleStar', id });
    },

    addSub: async (taskId, text) => {
      const subId = await insertSubtask(taskId, text);
      dispatch({ type: 'addSub', taskId, subId, text });
    },

    toggleSub: (taskId, subId) => {
      const task = tasks.find((t) => t.id === taskId);
      const sub = task?.subs.find((s) => s.id === subId);
      if (sub) updateSubtask(subId, { done: !sub.done });
      dispatch({ type: 'toggleSub', taskId, subId });
    },

    deleteSub: (taskId, subId) => {
      deleteSubtask(subId);
      dispatch({ type: 'deleteSub', taskId, subId });
    },
  };

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

export function useTasks(): TasksContextValue {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used within a TasksProvider');
  return ctx;
}
