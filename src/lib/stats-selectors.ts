// Pure selector functions for the Stats screen.
// No side effects — same input always produces same output.
// All date inputs use 'YYYY-MM-DD' string format.

import type { Task, CategoryId } from '@/lib/types';
import { CATEGORIES } from '@/lib/store/sample-data';

// Re-export types so consumers can import from one place.
export interface CategoryStat {
  id: CategoryId;
  name: string;
  color: string;
  total: number;
  done: number;
}

export interface WeekDay {
  dow: string;       // '월' | '화' | '수' | '목' | '금' | '토' | '일'
  date: string;      // 'M/D' 형식
  completed: number;
  total: number;
  isToday: boolean;
}

// ---------------------------------------------------------------------------
// US1: completionRate
// ---------------------------------------------------------------------------

/** 전체 할 일 대비 완료 비율 (0~100 정수). 빈 배열이면 0. */
export function completionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((t) => t.done).length;
  return Math.round((done / tasks.length) * 100);
}

// ---------------------------------------------------------------------------
// US1: completedCount
// ---------------------------------------------------------------------------

/** 완료된 할 일 총 개수. */
export function completedCount(tasks: Task[]): number {
  return tasks.filter((t) => t.done).length;
}

// ---------------------------------------------------------------------------
// US2: categoryStats
// ---------------------------------------------------------------------------

/** 카테고리별 통계 — 5개 고정 카테고리 순서 (design→dev→meeting→plan→personal). */
export function categoryStats(tasks: Task[]): CategoryStat[] {
  return CATEGORIES.map((cat) => {
    const catTasks = tasks.filter((t) => t.category === cat.id);
    return {
      id: cat.id,
      name: cat.name,
      color: cat.color,
      total: catTasks.length,
      done: catTasks.filter((t) => t.done).length,
    };
  });
}

// ---------------------------------------------------------------------------
// US3: weeklyChart
// ---------------------------------------------------------------------------

const DOW_LABELS = ['월', '화', '수', '목', '금', '토', '일'];

/** 날짜 문자열(YYYY-MM-DD)을 Date로 변환 (UTC 기준). */
function toDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Date → 'YYYY-MM-DD' */
function toDateStr(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Date → 'M/D' */
function toMonthDay(date: Date): string {
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

/**
 * 이번 주(월~일) 요일별 차트 데이터.
 * 집계 기준: task.due가 이번 주(월~일)인 할 일.
 * completed: done === true인 수.
 */
export function weeklyChart(tasks: Task[], today: string): WeekDay[] {
  const todayDate = toDate(today);
  // getUTCDay(): 0=일, 1=월, ..., 6=토 → 월요일 기준으로 조정
  const dayOfWeek = todayDate.getUTCDay(); // 0=일 ~ 6=토
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // 이번주 월요일까지 거리
  const monday = new Date(todayDate);
  monday.setUTCDate(todayDate.getUTCDate() + mondayOffset);

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setUTCDate(monday.getUTCDate() + i);
    const dateStr = toDateStr(day);
    const dayTasks = tasks.filter((t) => t.due === dateStr);
    return {
      dow: DOW_LABELS[i],
      date: toMonthDay(day),
      completed: dayTasks.filter((t) => t.done).length,
      total: dayTasks.length,
      isToday: dateStr === today,
    };
  });
}

// ---------------------------------------------------------------------------
// US4: activityHeatmap
// ---------------------------------------------------------------------------

/** completedAt 타임스탬프에서 'YYYY-MM-DD' 날짜 부분 추출 (UTC 기준). */
function completedAtToDate(completedAt: string): string {
  return completedAt.slice(0, 10);
}

/**
 * 최근 140일(20주) 활동 히트맵.
 * 반환: number[7][20] — [dow(0=월~6=일)][week(0=가장 오래된 주)]
 * 강도: 0=없음, 1=1개, 2=2~3개, 3=4~6개, 4=7개+
 * completedAt이 있는 할 일만 집계.
 */
export function activityHeatmap(tasks: Task[], today: string): number[][] {
  const todayDate = toDate(today);

  // 140일 전 날짜 (포함)
  const startDate = new Date(todayDate);
  startDate.setUTCDate(todayDate.getUTCDate() - 139);

  // 오늘이 속한 week의 일요일 기준으로 그리드 맞추기
  // 그리드 맨 오른쪽 열이 today를 포함하는 주 (dow 기준 월요일 시작)
  const todayDow = todayDate.getUTCDay(); // 0=일~6=토
  const todayMondayOffset = todayDow === 0 ? -6 : 1 - todayDow;
  const gridEndMonday = new Date(todayDate);
  gridEndMonday.setUTCDate(todayDate.getUTCDate() + todayMondayOffset);
  // gridEndMonday는 today가 속한 주의 월요일

  // 그리드 시작 = gridEndMonday - 19주
  const gridStartMonday = new Date(gridEndMonday);
  gridStartMonday.setUTCDate(gridEndMonday.getUTCDate() - 19 * 7);

  // 날짜 → 완료 카운트 맵
  const countByDate: Map<string, number> = new Map();
  for (const task of tasks) {
    if (!task.completedAt) continue;
    const dateStr = completedAtToDate(task.completedAt);
    const taskDate = toDate(dateStr);
    if (taskDate < startDate || taskDate > todayDate) continue;
    countByDate.set(dateStr, (countByDate.get(dateStr) ?? 0) + 1);
  }

  // 강도 변환
  function intensity(count: number): number {
    if (count === 0) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 6) return 3;
    return 4;
  }

  // [7 rows][20 cols] 초기화
  const grid: number[][] = Array.from({ length: 7 }, () => Array(20).fill(0));

  for (let weekIdx = 0; weekIdx < 20; weekIdx++) {
    for (let dowIdx = 0; dowIdx < 7; dowIdx++) {
      const cellDate = new Date(gridStartMonday);
      cellDate.setUTCDate(gridStartMonday.getUTCDate() + weekIdx * 7 + dowIdx);
      if (cellDate > todayDate) continue; // 미래는 0
      const dateStr = toDateStr(cellDate);
      grid[dowIdx][weekIdx] = intensity(countByDate.get(dateStr) ?? 0);
    }
  }

  return grid;
}

// ---------------------------------------------------------------------------
// US5: currentStreak
// ---------------------------------------------------------------------------

/**
 * 오늘 포함 연속 달성 일수.
 * completedAt이 있는 할 일만 집계.
 * 오늘이 미완료이면 어제부터 역산.
 */
export function currentStreak(tasks: Task[], today: string): number {
  // completedAt 날짜 집합 수집
  const completedDates = new Set<string>();
  for (const task of tasks) {
    if (task.completedAt) {
      completedDates.add(completedAtToDate(task.completedAt));
    }
  }

  if (completedDates.size === 0) return 0;

  // today부터 역방향 탐색
  const todayDate = toDate(today);
  let streak = 0;
  let cursor = new Date(todayDate);

  // today에 완료가 없으면 어제부터 시작
  if (!completedDates.has(today)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (completedDates.has(toDateStr(cursor))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}
