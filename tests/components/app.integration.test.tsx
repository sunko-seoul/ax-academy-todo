import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@/context/ThemeProvider';
import { TasksProvider } from '@/context/TasksProvider';
import { MainScreen } from '@/components/main/MainScreen';
import { SAMPLE_TASKS } from '@/lib/store/sample-data';
import type { Task } from '@/lib/types';

// Integration coverage: persistence + theme, exercised through real provider + screen.
// Supabase persistence is mocked globally (setup.ts); this file overrides insertTask
// to track newly added tasks across remounts.

const nav = vi.hoisted(() => ({
  params: new URLSearchParams(),
  push: vi.fn(),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => nav.params,
  useRouter: () => ({ push: nav.push }),
}));

// Track tasks added across remounts
let cloudTasks: Task[] = [...SAMPLE_TASKS];

vi.mock('@/lib/store/supabase-persistence', () => ({
  loadTasksFromSupabase: vi.fn(() => Promise.resolve([...cloudTasks])),
  insertTask: vi.fn(async (task: Omit<Task, 'id' | 'subs'>) => {
    const id = 'integration-' + Math.random().toString(36).slice(2);
    cloudTasks = [{ ...task, id, subs: [] }, ...cloudTasks];
    return id;
  }),
  updateTask: vi.fn().mockResolvedValue(undefined),
  deleteTask: vi.fn((id: string) => {
    cloudTasks = cloudTasks.filter((t) => t.id !== id);
    return Promise.resolve();
  }),
  insertSubtask: vi.fn().mockResolvedValue('sub-uuid'),
  updateSubtask: vi.fn().mockResolvedValue(undefined),
  deleteSubtask: vi.fn().mockResolvedValue(undefined),
}));

beforeEach(() => {
  nav.params = new URLSearchParams();
  nav.push.mockClear();
  document.documentElement.removeAttribute('data-theme');
  cloudTasks = [...SAMPLE_TASKS];
});

function App() {
  return (
    <ThemeProvider>
      <TasksProvider>
        <MainScreen />
      </TasksProvider>
    </ThemeProvider>
  );
}

describe('app integration — persistence & theme (US6)', () => {
  it('seeds the sample tasks on first run', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Q4 디자인 시스템 토큰 마이그레이션 리뷰')).toBeInTheDocument();
    });
  });

  it('persists an added task across a remount (via cloud)', async () => {
    const { unmount } = render(<App />);
    // 초기 렌더 안정화 대기
    await waitFor(() => screen.getByPlaceholderText(/할 일을 추가하세요/), { timeout: 2000 });

    await userEvent.type(
      screen.getByPlaceholderText(/할 일을 추가하세요/),
      '영속성 테스트 작업{Enter}',
    );

    // addTask는 async이므로 dispatch가 완료될 때까지 대기
    await waitFor(
      () => expect(screen.getByText('영속성 테스트 작업')).toBeInTheDocument(),
      { timeout: 3000 },
    );

    unmount();
    render(<App />);
    // 리마운트 후 loadTasksFromSupabase가 cloudTasks를 반환할 때까지 대기
    await waitFor(
      () => expect(screen.getByText('영속성 테스트 작업')).toBeInTheDocument(),
      { timeout: 3000 },
    );
  });

  it('persists the theme across a remount', async () => {
    const { unmount } = render(<App />);
    await waitFor(() => screen.getByRole('switch', { name: /테마/ }));

    expect(document.documentElement.dataset.theme).toBe('light');
    await userEvent.click(screen.getByRole('switch', { name: /테마/ }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    unmount();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
