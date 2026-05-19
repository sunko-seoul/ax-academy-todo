// TDD: Tests for src/lib/stats-selectors.ts
// All tests must FAIL before implementation (Red phase).
// Run: npm test -- stats-selectors

import { describe, it, expect } from 'vitest';
import {
  completionRate,
  completedCount,
  categoryStats,
  weeklyChart,
  activityHeatmap,
  currentStreak,
} from '@/lib/stats-selectors';
import type { Task } from '@/lib/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Test task',
    due: '2026-05-19',
    priority: 'none',
    category: 'dev',
    starred: false,
    done: false,
    notes: '',
    subs: [],
    ...overrides,
  };
}

function done(overrides: Partial<Task> = {}): Task {
  return makeTask({ done: true, ...overrides });
}

function undone(overrides: Partial<Task> = {}): Task {
  return makeTask({ done: false, ...overrides });
}

// ---------------------------------------------------------------------------
// US1: completionRate
// ---------------------------------------------------------------------------

describe('completionRate', () => {
  it('빈 배열이면 0을 반환', () => {
    expect(completionRate([])).toBe(0);
  });

  it('6개 완료 / 10개 전체 → 60', () => {
    const tasks = [
      ...Array(6).fill(null).map(() => done()),
      ...Array(4).fill(null).map(() => undone()),
    ];
    expect(completionRate(tasks)).toBe(60);
  });

  it('전체 완료 → 100', () => {
    const tasks = Array(3).fill(null).map(() => done());
    expect(completionRate(tasks)).toBe(100);
  });

  it('전체 미완료 → 0', () => {
    const tasks = Array(5).fill(null).map(() => undone());
    expect(completionRate(tasks)).toBe(0);
  });

  it('반올림: 1/3 → 33', () => {
    const tasks = [done(), undone(), undone()];
    expect(completionRate(tasks)).toBe(33);
  });
});

// ---------------------------------------------------------------------------
// US1: completedCount
// ---------------------------------------------------------------------------

describe('completedCount', () => {
  it('빈 배열이면 0을 반환', () => {
    expect(completedCount([])).toBe(0);
  });

  it('완료된 것만 셈', () => {
    const tasks = [done(), done(), undone(), done(), undone()];
    expect(completedCount(tasks)).toBe(3);
  });

  it('전체 미완료 → 0', () => {
    expect(completedCount([undone(), undone()])).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// US2: categoryStats
// ---------------------------------------------------------------------------

describe('categoryStats', () => {
  it('빈 배열 → 5개 항목, 모두 total=0 done=0', () => {
    const result = categoryStats([]);
    expect(result).toHaveLength(5);
    result.forEach((s) => {
      expect(s.total).toBe(0);
      expect(s.done).toBe(0);
    });
  });

  it('순서: design → dev → meeting → plan → personal', () => {
    const result = categoryStats([]);
    expect(result.map((s) => s.id)).toEqual(['design', 'dev', 'meeting', 'plan', 'personal']);
  });

  it('dev 카테고리: 3개 중 1개 완료', () => {
    const tasks = [
      done({ category: 'dev' }),
      undone({ category: 'dev' }),
      undone({ category: 'dev' }),
    ];
    const result = categoryStats(tasks);
    const devStat = result.find((s) => s.id === 'dev')!;
    expect(devStat.total).toBe(3);
    expect(devStat.done).toBe(1);
  });

  it('다른 카테고리는 영향받지 않음', () => {
    const tasks = [done({ category: 'design' }), undone({ category: 'design' })];
    const result = categoryStats(tasks);
    const devStat = result.find((s) => s.id === 'dev')!;
    expect(devStat.total).toBe(0);
    expect(devStat.done).toBe(0);
  });

  it('각 항목에 name, color가 있음', () => {
    const result = categoryStats([]);
    result.forEach((s) => {
      expect(s.name).toBeTruthy();
      expect(s.color).toBeTruthy();
    });
  });
});

// ---------------------------------------------------------------------------
// US3: weeklyChart
// ---------------------------------------------------------------------------

describe('weeklyChart', () => {
  // 2026-05-19 = 화요일
  const TODAY = '2026-05-19';

  it('길이 7을 반환 (월~일)', () => {
    const result = weeklyChart([], TODAY);
    expect(result).toHaveLength(7);
  });

  it('이번 주 월요일 = 2026-05-18 (화요일 기준)', () => {
    const result = weeklyChart([], TODAY);
    // 첫 번째 항목이 월요일
    expect(result[0].dow).toBe('월');
  });

  it('isToday: today와 일치하는 날만 true', () => {
    const result = weeklyChart([], TODAY);
    const todayItem = result.find((d) => d.isToday);
    expect(todayItem).toBeDefined();
    expect(todayItem!.dow).toBe('화');
  });

  it('오늘 due인 할 일 3개 중 2개 완료 → completed=2, total=3', () => {
    const tasks = [
      done({ due: TODAY }),
      done({ due: TODAY }),
      undone({ due: TODAY }),
    ];
    const result = weeklyChart(tasks, TODAY);
    const todayItem = result.find((d) => d.isToday)!;
    expect(todayItem.completed).toBe(2);
    expect(todayItem.total).toBe(3);
  });

  it('이번 주 범위 밖 할 일은 집계에서 제외', () => {
    const tasks = [
      done({ due: '2026-05-11' }), // 지난주
      done({ due: '2026-05-25' }), // 다음주
    ];
    const result = weeklyChart(tasks, TODAY);
    const totalCompleted = result.reduce((sum, d) => sum + d.completed, 0);
    expect(totalCompleted).toBe(0);
  });

  it('모든 날의 completed, total이 0 이상의 숫자', () => {
    const result = weeklyChart([], TODAY);
    result.forEach((d) => {
      expect(d.completed).toBeGreaterThanOrEqual(0);
      expect(d.total).toBeGreaterThanOrEqual(0);
    });
  });
});

// ---------------------------------------------------------------------------
// US4: activityHeatmap
// ---------------------------------------------------------------------------

describe('activityHeatmap', () => {
  const TODAY = '2026-05-19';

  it('[7][20] 배열 반환', () => {
    const result = activityHeatmap([], TODAY);
    expect(result).toHaveLength(7);
    result.forEach((row) => expect(row).toHaveLength(20));
  });

  it('completedAt 없는 할 일은 집계 제외', () => {
    const tasks = [done(), done(), done()]; // completedAt 없음
    const result = activityHeatmap(tasks, TODAY);
    const allZero = result.every((row) => row.every((v) => v === 0));
    expect(allZero).toBe(true);
  });

  it('강도 매핑: 0=0, 1=1, 2~3=2, 4~6=3, 7+=4', () => {
    // 오늘(화요일, week=19, dow=1)에 3개 완료 → 강도 2
    const tasks = Array(3).fill(null).map(() =>
      done({ completedAt: `${TODAY}T10:00:00.000Z` })
    );
    const result = activityHeatmap(tasks, TODAY);
    // 오늘 셀 값 = 2 (2~3개)
    const todayValue = result[1][19]; // dow=1(화), week=19(오른쪽 끝)
    expect(todayValue).toBe(2);
  });

  it('강도 4: 7개 이상', () => {
    const tasks = Array(7).fill(null).map(() =>
      done({ completedAt: `${TODAY}T10:00:00.000Z` })
    );
    const result = activityHeatmap(tasks, TODAY);
    expect(result[1][19]).toBe(4);
  });

  it('140일 이전 completedAt → 포함 안 됨', () => {
    const oldDate = '2025-12-01'; // 140일 이전
    const tasks = [done({ completedAt: `${oldDate}T10:00:00.000Z` })];
    const result = activityHeatmap(tasks, TODAY);
    const allZero = result.every((row) => row.every((v) => v === 0));
    expect(allZero).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// US5: currentStreak
// ---------------------------------------------------------------------------

describe('currentStreak', () => {
  const TODAY = '2026-05-19';

  it('빈 배열 → 0', () => {
    expect(currentStreak([], TODAY)).toBe(0);
  });

  it('completedAt 없는 할 일만 있으면 → 0', () => {
    const tasks = [done(), done()];
    expect(currentStreak(tasks, TODAY)).toBe(0);
  });

  it('today 완료 없음, 어제 완료 있음 → 1', () => {
    const yesterday = '2026-05-18';
    const tasks = [done({ completedAt: `${yesterday}T10:00:00.000Z` })];
    expect(currentStreak(tasks, TODAY)).toBe(1);
  });

  it('today + 어제 + 그제 완료 → 3', () => {
    const tasks = [
      done({ completedAt: `${TODAY}T10:00:00.000Z` }),
      done({ completedAt: '2026-05-18T10:00:00.000Z' }),
      done({ completedAt: '2026-05-17T10:00:00.000Z' }),
    ];
    expect(currentStreak(tasks, TODAY)).toBe(3);
  });

  it('today 완료 있음, 어제 완료 없음 → 1', () => {
    const tasks = [done({ completedAt: `${TODAY}T10:00:00.000Z` })];
    expect(currentStreak(tasks, TODAY)).toBe(1);
  });

  it('중간에 끊기면 연속 중단', () => {
    // today, 3일 전만 완료 (어제, 그제 없음)
    const tasks = [
      done({ completedAt: `${TODAY}T10:00:00.000Z` }),
      done({ completedAt: '2026-05-16T10:00:00.000Z' }),
    ];
    expect(currentStreak(tasks, TODAY)).toBe(1);
  });

  it('같은 날 여러 완료 → 1일로 계산', () => {
    const tasks = [
      done({ completedAt: `${TODAY}T09:00:00.000Z` }),
      done({ completedAt: `${TODAY}T14:00:00.000Z` }),
      done({ completedAt: `${TODAY}T20:00:00.000Z` }),
    ];
    expect(currentStreak(tasks, TODAY)).toBe(1);
  });
});
