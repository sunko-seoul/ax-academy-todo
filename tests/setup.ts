import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { SAMPLE_TASKS } from '@/lib/store/sample-data';

// Reset DOM + localStorage between tests so persistence/theme cases start clean.
afterEach(() => {
  cleanup();
  localStorage.clear();
});

// Global Supabase mock — prevents createBrowserClient from requiring real env vars.
// Individual test files can override these mocks with vi.mock() for specific assertions.
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'test-user' } } }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
      signInWithPassword: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signUp: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
      signInWithOAuth: vi.fn().mockResolvedValue({ data: {}, error: null }),
      onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    },
  }),
}));

// Global supabase-persistence mock — loadTasksFromSupabase never resolves so the
// hydration effect does NOT fire during tests. TasksProvider starts with SAMPLE_TASKS
// (initial state) and stays there, matching the pre-Supabase behavior.
// Test files that specifically test persistence (TasksProvider.test, app.integration,
// supabase-persistence.test) override this with their own vi.mock().
vi.mock('@/lib/store/supabase-persistence', () => ({
  loadTasksFromSupabase: vi.fn().mockReturnValue(new Promise(() => {})), // never resolves
  insertTask: vi.fn().mockResolvedValue('mock-task-uuid'),
  updateTask: vi.fn().mockResolvedValue(undefined),
  deleteTask: vi.fn().mockResolvedValue(undefined),
  insertSubtask: vi.fn().mockResolvedValue('mock-sub-uuid'),
  updateSubtask: vi.fn().mockResolvedValue(undefined),
  deleteSubtask: vi.fn().mockResolvedValue(undefined),
}));
