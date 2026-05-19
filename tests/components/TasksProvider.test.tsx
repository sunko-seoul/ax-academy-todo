import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TasksProvider, useTasks } from '@/context/TasksProvider';
import { SAMPLE_TASKS } from '@/lib/store/sample-data';
import type { Task } from '@/lib/types';

// Supabase persistence 모킹
const mockLoadTasks = vi.fn();
const mockInsertTask = vi.fn();
const mockUpdateTask = vi.fn();
const mockDeleteTask = vi.fn();
const mockInsertSubtask = vi.fn();
const mockUpdateSubtask = vi.fn();
const mockDeleteSubtask = vi.fn();

vi.mock('@/lib/store/supabase-persistence', () => ({
  loadTasksFromSupabase: () => mockLoadTasks(),
  insertTask: (...args: unknown[]) => mockInsertTask(...args),
  updateTask: (...args: unknown[]) => mockUpdateTask(...args),
  deleteTask: (...args: unknown[]) => mockDeleteTask(...args),
  insertSubtask: (...args: unknown[]) => mockInsertSubtask(...args),
  updateSubtask: (...args: unknown[]) => mockUpdateSubtask(...args),
  deleteSubtask: (...args: unknown[]) => mockDeleteSubtask(...args),
}));

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: () => Promise.resolve({ data: { user: { id: 'user-1' } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      signOut: () => Promise.resolve({ error: null }),
    },
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mockLoadTasks.mockResolvedValue(SAMPLE_TASKS);
  mockInsertTask.mockResolvedValue('new-task-uuid');
  mockInsertSubtask.mockResolvedValue('new-sub-uuid');
});

// Test harness
function Probe() {
  const { tasks, addTask, toggleDone, deleteTask, updateTask, addSub, toggleSub, deleteSub } = useTasks();
  const first = tasks[0];
  return (
    <div>
      <span data-testid="count">{tasks.length}</span>
      <span data-testid="first-title">{first?.title}</span>
      <span data-testid="first-done">{String(first?.done)}</span>
      <span data-testid="first-subs">{first?.subs.length}</span>
      <span data-testid="first-sub0-done">{String(first?.subs[0]?.done)}</span>
      <button onClick={() => addTask('새 작업', null, 'today')}>add</button>
      <button onClick={() => first && toggleDone(first.id)}>toggleDone</button>
      <button onClick={() => first && deleteTask(first.id)}>delete</button>
      <button onClick={() => first && updateTask(first.id, { title: '수정됨' })}>update</button>
      <button onClick={() => first && addSub(first.id, '새 서브')}>addSub</button>
      <button onClick={() => first && toggleSub(first.id, first.subs[0]?.id)}>toggleSub</button>
      <button onClick={() => first && deleteSub(first.id, first.subs[0]?.id)}>deleteSub</button>
    </div>
  );
}

function setup() {
  return render(<TasksProvider><Probe /></TasksProvider>);
}

describe('TasksProvider', () => {
  it('hydrates from Supabase on mount', async () => {
    setup();
    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length));
    });
    expect(screen.getByTestId('first-title')).toHaveTextContent(SAMPLE_TASKS[0].title);
  });

  it('hydrates with custom tasks returned from Supabase', async () => {
    const custom: Task[] = [{ id: 'c1', title: '커스텀', due: '', priority: 'none', category: 'dev', starred: false, done: false, notes: '', subs: [] }];
    mockLoadTasks.mockResolvedValue(custom);
    setup();
    await waitFor(() => {
      expect(screen.getByTestId('count')).toHaveTextContent('1');
      expect(screen.getByTestId('first-title')).toHaveTextContent('커스텀');
    });
  });

  it('addTask calls insertTask and updates state', async () => {
    setup();
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length)));
    await userEvent.click(screen.getByText('add'));
    await waitFor(() => {
      expect(mockInsertTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: '새 작업' }),
        'user-1'
      );
      expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length + 1));
    });
  });

  it('toggleDone flips the task done flag and calls updateTask', async () => {
    setup();
    await waitFor(() => expect(screen.getByTestId('first-done')).toHaveTextContent('false'));
    await userEvent.click(screen.getByText('toggleDone'));
    expect(mockUpdateTask).toHaveBeenCalledWith(
      SAMPLE_TASKS[0].id,
      expect.objectContaining({ done: true })
    );
    expect(screen.getByTestId('first-done')).toHaveTextContent('true');
  });

  it('deleteTask removes the task and calls deleteTask', async () => {
    setup();
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length)));
    await userEvent.click(screen.getByText('delete'));
    expect(mockDeleteTask).toHaveBeenCalledWith(SAMPLE_TASKS[0].id);
    expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length - 1));
  });

  it('updateTask patches the task and calls updateTask', async () => {
    setup();
    await waitFor(() => expect(screen.getByTestId('first-title')).toHaveTextContent(SAMPLE_TASKS[0].title));
    await userEvent.click(screen.getByText('update'));
    expect(mockUpdateTask).toHaveBeenCalledWith(SAMPLE_TASKS[0].id, { title: '수정됨' });
    expect(screen.getByTestId('first-title')).toHaveTextContent('수정됨');
  });

  it('addSub / toggleSub / deleteSub mutate subtasks and call DB', async () => {
    setup();
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent(String(SAMPLE_TASKS.length)));

    const subsBefore = SAMPLE_TASKS[0].subs.length;
    await userEvent.click(screen.getByText('addSub'));
    await waitFor(() => {
      expect(mockInsertSubtask).toHaveBeenCalled();
      expect(screen.getByTestId('first-subs')).toHaveTextContent(String(subsBefore + 1));
    });

    // SAMPLE_TASKS[0].subs[0] starts done: true
    expect(screen.getByTestId('first-sub0-done')).toHaveTextContent('true');
    await userEvent.click(screen.getByText('toggleSub'));
    expect(mockUpdateSubtask).toHaveBeenCalledWith(SAMPLE_TASKS[0].subs[0].id, { done: false });
    expect(screen.getByTestId('first-sub0-done')).toHaveTextContent('false');

    await userEvent.click(screen.getByText('deleteSub'));
    expect(mockDeleteSubtask).toHaveBeenCalledWith(SAMPLE_TASKS[0].subs[0].id);
    expect(screen.getByTestId('first-subs')).toHaveTextContent(String(subsBefore));
  });
});
