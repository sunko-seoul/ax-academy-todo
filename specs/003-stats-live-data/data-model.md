# Data Model: 통계 화면 실시간 데이터 연결

## DB 스키마 변경

### todos 테이블 — 컬럼 추가

```sql
ALTER TABLE todos
  ADD COLUMN completed_at TIMESTAMPTZ NULL;
```

- `NULL` = 완료되지 않았거나, 완료 시점 기록 전 데이터
- `done = true` 전환 시: `completed_at = NOW()`
- `done = false` 전환 시: `completed_at = NULL`

## TypeScript 타입 변경

### `Task` 인터페이스 (`src/lib/types.ts`)

```typescript
export interface Task {
  id: string;
  title: string;
  due: string;          // 'YYYY-MM-DD', 마감일
  priority: PriorityId;
  category: CategoryId;
  starred: boolean;
  done: boolean;
  notes: string;
  subs: Subtask[];
  completedAt?: string; // ← 신규: ISO 8601, 완료 시점. 없으면 undefined
}
```

## 통계 셀렉터 입출력 타입

### `CategoryStat`

```typescript
interface CategoryStat {
  id: CategoryId;
  name: string;
  color: string;
  total: number;   // 해당 카테고리 전체 할 일 수
  done: number;    // 완료된 할 일 수
}
```

### `WeekDay`

```typescript
interface WeekDay {
  dow: string;       // '월' | '화' | ...
  date: string;      // 'M/D' 형식
  completed: number; // 완료 수
  total: number;     // 전체 수
  isToday: boolean;
}
```

### `HeatmapGrid`

```typescript
type HeatmapGrid = number[][];
// [7 rows (dow 0=월~6=일)][20 cols (weeks, 최신이 오른쪽)]
// 값: 0(없음) ~ 4(많음), 하루 완료 수를 4단계로 정규화
```

## 셀렉터 함수 시그니처

```typescript
// src/lib/stats-selectors.ts

/** 전체 할 일 대비 완료 비율 (0~100 정수) */
export function completionRate(tasks: Task[]): number

/** 완료된 할 일 총 개수 */
export function completedCount(tasks: Task[]): number

/** 카테고리별 통계 (5개 고정 카테고리 모두 포함) */
export function categoryStats(tasks: Task[]): CategoryStat[]

/** 이번 주(월~일) 요일별 차트 데이터. today: 'YYYY-MM-DD' */
export function weeklyChart(tasks: Task[], today: string): WeekDay[]

/** 최근 20주 히트맵. today: 'YYYY-MM-DD'. completedAt 있는 할 일만 집계 */
export function activityHeatmap(tasks: Task[], today: string): HeatmapGrid

/** 오늘 포함 연속 달성 일수. today: 'YYYY-MM-DD'. completedAt 있는 할 일만 집계 */
export function currentStreak(tasks: Task[], today: string): number
```
