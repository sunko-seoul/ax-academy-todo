import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Task } from '@/lib/types';

// 전역 setup.ts의 supabase-persistence 모킹을 해제하고 실제 구현을 사용
vi.mock('@/lib/store/supabase-persistence', async (importOriginal) => {
  return await importOriginal();
});

// Supabase 클라이언트 체이닝 API 모킹 헬퍼
const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockEq = vi.fn();
const mockSingle = vi.fn();

// 체인 반환값 설정 헬퍼
function makeChain(finalValue: unknown) {
  const chain = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(finalValue),
    then: vi.fn(),
  };
  // thenable so await works
  Object.assign(chain, Promise.resolve(finalValue));
  return chain;
}

const mockFromTodos = vi.fn();
const mockFromSubtasks = vi.fn();

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === 'todos') return mockFromTodos();
      if (table === 'subtasks') return mockFromSubtasks();
    },
  }),
}));

// 실제 구현 모듈 import
import {
  loadTasksFromSupabase,
  insertTask,
  updateTask,
  deleteTask,
  insertSubtask,
  updateSubtask,
  deleteSubtask,
} from '@/lib/store/supabase-persistence';

beforeEach(() => {
  vi.clearAllMocks();
});

const sampleTask: Omit<Task, 'id' | 'subs'> = {
  title: '테스트 할 일',
  due: '2026-05-20',
  priority: 'high',
  category: 'dev',
  starred: false,
  done: false,
  notes: '',
};

describe('loadTasksFromSupabase', () => {
  it('todos 테이블에서 subtasks를 포함하여 SELECT 호출', async () => {
    const rows = [
      { id: 'uuid-1', ...sampleTask, user_id: 'user-1', subtasks: [] },
    ];
    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: rows, error: null }),
    };
    mockFromTodos.mockReturnValue(chain);

    const result = await loadTasksFromSupabase();
    expect(chain.select).toHaveBeenCalledWith(expect.stringContaining('subtasks'));
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('테스트 할 일');
  });

  it('에러 발생 시 빈 배열 반환', async () => {
    const chain = {
      select: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: null, error: { message: 'DB error' } }),
    };
    mockFromTodos.mockReturnValue(chain);

    const result = await loadTasksFromSupabase();
    expect(result).toEqual([]);
  });
});

describe('insertTask', () => {
  it('todos 테이블에 INSERT 호출 후 생성된 id 반환', async () => {
    const chain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: 'new-uuid' }, error: null }),
    };
    mockFromTodos.mockReturnValue(chain);

    const id = await insertTask(sampleTask, 'user-1');
    expect(chain.insert).toHaveBeenCalledWith(
      expect.objectContaining({ title: '테스트 할 일', user_id: 'user-1' })
    );
    expect(id).toBe('new-uuid');
  });
});

describe('updateTask', () => {
  it('todos 테이블에 UPDATE 호출', async () => {
    const chain = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
    };
    mockFromTodos.mockReturnValue(chain);

    await updateTask('uuid-1', { done: true });
    expect(chain.update).toHaveBeenCalledWith(expect.objectContaining({ done: true }));
    expect(chain.eq).toHaveBeenCalledWith('id', 'uuid-1');
  });
});

describe('deleteTask', () => {
  it('todos 테이블에 DELETE 호출', async () => {
    const chain = {
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
    };
    mockFromTodos.mockReturnValue(chain);

    await deleteTask('uuid-1');
    expect(chain.delete).toHaveBeenCalled();
    expect(chain.eq).toHaveBeenCalledWith('id', 'uuid-1');
  });
});

describe('insertSubtask', () => {
  it('subtasks 테이블에 INSERT 후 생성된 id 반환', async () => {
    const chain = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: 'sub-uuid' }, error: null }),
    };
    mockFromSubtasks.mockReturnValue(chain);

    const id = await insertSubtask('todo-uuid', '서브태스크 텍스트');
    expect(chain.insert).toHaveBeenCalledWith(
      expect.objectContaining({ todo_id: 'todo-uuid', text: '서브태스크 텍스트' })
    );
    expect(id).toBe('sub-uuid');
  });
});

describe('updateSubtask', () => {
  it('subtasks 테이블에 UPDATE 호출', async () => {
    const chain = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
    };
    mockFromSubtasks.mockReturnValue(chain);

    await updateSubtask('sub-uuid', { done: true });
    expect(chain.update).toHaveBeenCalledWith({ done: true });
    expect(chain.eq).toHaveBeenCalledWith('id', 'sub-uuid');
  });
});

describe('deleteSubtask', () => {
  it('subtasks 테이블에 DELETE 호출', async () => {
    const chain = {
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
    };
    mockFromSubtasks.mockReturnValue(chain);

    await deleteSubtask('sub-uuid');
    expect(chain.delete).toHaveBeenCalled();
    expect(chain.eq).toHaveBeenCalledWith('id', 'sub-uuid');
  });
});
