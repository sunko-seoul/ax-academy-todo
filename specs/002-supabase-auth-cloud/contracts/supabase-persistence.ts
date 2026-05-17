// Contract: supabase-persistence 모듈의 공개 API
// 실제 구현은 src/lib/store/supabase-persistence.ts
// 이 파일은 계약 명세 — 구현 없이 타입과 시그니처만 정의

import type { Task } from '@/lib/types';

/** 현재 로그인한 사용자의 모든 할 일을 로드 (subtasks 포함) */
export declare function loadTasksFromSupabase(): Promise<Task[]>;

/** 새 할 일을 Supabase에 삽입. 생성된 uuid를 반환 */
export declare function insertTask(
  task: Omit<Task, 'id' | 'subs'>,
  userId: string
): Promise<string>;

/** 기존 할 일의 필드를 업데이트 */
export declare function updateTask(
  id: string,
  patch: Partial<Omit<Task, 'id' | 'subs'>>
): Promise<void>;

/** 할 일 삭제 (cascade로 subtasks 자동 삭제) */
export declare function deleteTask(id: string): Promise<void>;

/** 서브태스크 추가. 생성된 uuid를 반환 */
export declare function insertSubtask(
  todoId: string,
  text: string
): Promise<string>;

/** 서브태스크 완료 상태 토글 */
export declare function updateSubtask(
  id: string,
  patch: { done?: boolean; text?: string }
): Promise<void>;

/** 서브태스크 삭제 */
export declare function deleteSubtask(id: string): Promise<void>;
