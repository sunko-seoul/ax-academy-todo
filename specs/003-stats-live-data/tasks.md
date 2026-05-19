# Tasks: 통계 화면 실시간 데이터 연결

**Input**: Design documents from `/specs/003-stats-live-data/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/stats-selectors.md ✅

**TDD Required**: Constitution Principle I — 셀렉터 단위 테스트를 구현 전에 먼저 작성해야 함 (MANDATORY)

**Organization**: Foundational layer first (DB + types + persistence), then each user story follows TDD: test → implement → wire.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1~US5)

---

## Phase 1: Setup (없음)

프로젝트 구조·의존성 변경 없음. 바로 Foundational로 진행.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: DB 스키마 변경 + Task 타입 업데이트 + Persistence 계층 수정 — 모든 User Story의 선행 조건

**⚠️ CRITICAL**: 이 Phase가 완료되어야 User Story 구현을 시작할 수 있음

- [X] T001 Create Supabase migration file `supabase/migrations/20260519000000_add_completed_at.sql` — `ALTER TABLE todos ADD COLUMN completed_at TIMESTAMPTZ NULL;`
- [X] T002 Apply migration via Supabase MCP `apply_migration` tool (depends on T001)
- [X] T003 Add `completedAt?: string` field to `Task` interface in `src/lib/types.ts`
- [X] T004 Update `rowToTask` in `src/store/supabase-persistence.ts` to map `completed_at` → `completedAt` (depends on T003)
- [X] T005 Update `toggleDone` in `src/store/supabase-persistence.ts`: when `done=true` set `completed_at = new Date().toISOString()`, when `done=false` set `completed_at = null` (depends on T003)

**Checkpoint**: `Task` 타입에 `completedAt` 있음, DB에 `completed_at` 컬럼 있음, toggle 시 저장됨

---

## Phase 3: User Story 1 - 완료율 및 할 일 요약 (Priority: P1) 🎯 MVP

**Goal**: 통계 화면에 실제 완료율(%)과 완료한 할 일 수 표시

**Independent Test**: 10개 중 6개 완료 → 통계 화면에서 60%, 완료 6개 확인

### ⚠️ TDD: Test First (must FAIL before implementation)

- [X] T006 [US1] Write failing tests for `completionRate` and `completedCount` in `tests/unit/stats-selectors.test.ts`:
  - `completionRate([])` → `0`
  - `completionRate([done×6, undone×4])` → `60`
  - `completionRate([done×3])` → `100`
  - `completedCount([])` → `0`
  - `completedCount([done×3, undone×2])` → `3`

### Implementation

- [X] T007 [US1] Create `src/lib/stats-selectors.ts` and implement `completionRate(tasks: Task[]): number` (depends on T006)
- [X] T008 [US1] Implement `completedCount(tasks: Task[]): number` in `src/lib/stats-selectors.ts` (depends on T006)
- [X] T009 [US1] Wire `completionRate` and `completedCount` to `src/components/stats/StatsScreen.tsx`: call `useTasks()`, replace hardcoded values

**Checkpoint**: `npm test` — stats-selectors.test.ts US1 테스트 통과. 통계 화면에서 완료율·완료 수 실제 데이터 표시.

---

## Phase 4: User Story 2 - 카테고리별 진행률 (Priority: P2)

**Goal**: 5개 고정 카테고리별 완료/전체 수를 실제 데이터로 표시

**Independent Test**: "개발" 카테고리에만 3개(완료 1개) → 개발 1/3, 나머지 0/0 표시

### ⚠️ TDD: Test First (must FAIL before implementation)

- [X] T010 [US2] Add failing tests for `categoryStats` in `tests/unit/stats-selectors.test.ts`:
  - `categoryStats([])` → 5개 항목, 모두 `total=0, done=0`
  - 순서: design → dev → meeting → plan → personal
  - "dev" 카테고리 할 일 3개(완료 1개) → `dev: { total: 3, done: 1 }`

### Implementation

- [X] T011 [US2] Implement `categoryStats(tasks: Task[]): CategoryStat[]` in `src/lib/stats-selectors.ts` (depends on T010)
- [X] T012 [US2] Wire `categoryStats` to `src/components/stats/StatsScreen.tsx`: replace hardcoded category data with selector result

**Checkpoint**: `npm test` — categoryStats 테스트 통과. 통계 화면에서 카테고리별 진행률 실제 데이터 표시.

---

## Phase 5: User Story 3 - 주간 완료 차트 (Priority: P3)

**Goal**: 이번 주 월~일 요일별 완료 수 / 전체 수 막대 차트를 실제 데이터로 표시 (`due` 날짜 기준 집계)

**Independent Test**: 오늘 날짜의 할 일 3개 중 2개 완료 → 오늘 막대에 2/3 표시

### ⚠️ TDD: Test First (must FAIL before implementation)

- [X] T013 [US3] Add failing tests for `weeklyChart` in `tests/unit/stats-selectors.test.ts`:
  - `today='2026-05-19'`(화) → 월요일 = `2026-05-18`, 7개 항목 반환
  - `isToday` 플래그: `date === today`인 항목만 `true`
  - 이번 주 범위 밖 할 일 제외
  - 오늘 날짜 `due`인 할 일 3개(완료 2개) → `completed=2, total=3`

### Implementation

- [X] T014 [US3] Implement `weeklyChart(tasks: Task[], today: string): WeekDay[]` in `src/lib/stats-selectors.ts` (depends on T013)
- [X] T015 [US3] Wire `weeklyChart` to `src/components/stats/StatsScreen.tsx`: pass `TODAY_KEY` as `today`, replace hardcoded weekly data

**Checkpoint**: `npm test` — weeklyChart 테스트 통과. 통계 화면에서 주간 차트 실제 데이터 표시.

---

## Phase 6: User Story 4 - 활동 히트맵 (Priority: P4)

**Goal**: 최근 20주(140일) 날짜별 완료 수를 4단계 강도로 히트맵 표시 (`completedAt` 기준)

**Independent Test**: 오늘 3개 완료 → 히트맵 오늘 셀에 강도 2 표시 (2~3개=2)

### ⚠️ TDD: Test First (must FAIL before implementation)

- [X] T016 [US4] Add failing tests for `activityHeatmap` in `tests/unit/stats-selectors.test.ts`:
  - 반환 크기: `[7][20]` 배열
  - `completedAt` 없는 할 일은 제외
  - 강도 매핑: 0개=0, 1개=1, 2~3개=2, 4~6개=3, 7개+=4
  - 오늘 날짜 `completedAt` 3개 → 해당 셀 값 = 2
  - 140일 이전 `completedAt` → 포함 안 됨

### Implementation

- [X] T017 [US4] Implement `activityHeatmap(tasks: Task[], today: string): number[][]` in `src/lib/stats-selectors.ts` (depends on T016)
- [X] T018 [US4] Wire `activityHeatmap` to `src/components/stats/StatsScreen.tsx`: pass `TODAY_KEY`, replace hardcoded heatmap data

**Checkpoint**: `npm test` — activityHeatmap 테스트 통과. 통계 화면에서 히트맵 실제 데이터 표시.

---

## Phase 7: User Story 5 - 연속 달성(Streak) (Priority: P5)

**Goal**: 오늘 포함 연속으로 할 일을 완료한 일수 표시 (`completedAt` 날짜 기준)

**Independent Test**: 오늘 + 어제 + 그제 각각 완료 → 연속 달성 3일 표시

### ⚠️ TDD: Test First (must FAIL before implementation)

- [X] T019 [US5] Add failing tests for `currentStreak` in `tests/unit/stats-selectors.test.ts`:
  - `currentStreak([], today)` → `0`
  - today 완료 없음, 어제 완료 있음 → `1`
  - today + 어제 + 그제 완료 → `3`
  - today 완료 있음, 어제 없음 → `1`
  - `completedAt` 없는 할 일은 제외

### Implementation

- [X] T020 [US5] Implement `currentStreak(tasks: Task[], today: string): number` in `src/lib/stats-selectors.ts` (depends on T019)
- [X] T021 [US5] Wire `currentStreak` to `src/components/stats/StatsScreen.tsx`: pass `TODAY_KEY`, replace hardcoded streak

**Checkpoint**: `npm test` — currentStreak 테스트 통과. 통계 화면에서 연속 달성 실제 데이터 표시.

---

## Phase 8: Polish & 회귀 검증

**Purpose**: 샘플 데이터 정리 및 전체 테스트 회귀 확인

- [X] T022 Clean up `src/lib/stats-data.ts`: 히트맵·주간·카테고리 샘플 데이터 삭제, StatsScreen에서 해당 import 제거
- [X] T023 Run `npm test` — all unit tests pass (stats-selectors.test.ts 포함 전체)
- [X] T024 Run `npm run test:regression` — E2E 회귀 테스트 전체 통과
- [X] T025 Manual verification per `specs/003-stats-live-data/quickstart.md` step 3 scenarios

**Checkpoint**: 모든 테스트 통과, 통계 화면 실제 데이터 완전 연결 완료

---

## Dependencies & Execution Order

### Phase Dependencies

- **Foundational (Phase 2)**: 즉시 시작 가능 — 이후 모든 Phase의 선행 조건
- **Phase 3 (US1)**: Foundational 완료 후 시작
- **Phase 4 (US2)**: Foundational 완료 후 시작 (US1과 병렬 가능)
- **Phase 5 (US3)**: Foundational 완료 후 시작
- **Phase 6 (US4)**: Foundational 완료 후 시작 (completedAt DB 저장 필요)
- **Phase 7 (US5)**: Phase 6 완료 후 시작 (동일한 completedAt 의존)
- **Phase 8**: 모든 User Story Phase 완료 후

### Within Each User Story

1. 테스트 먼저 작성 → `npm test` 실행하여 **실패 확인** (Red)
2. 셀렉터 구현 → `npm test` 실행하여 **통과 확인** (Green)
3. StatsScreen 연결 → 화면에서 실제 데이터 확인

### Parallel Opportunities

- T003, T004, T005: Foundational 내에서 T003 → T004+T005 순서 (T003 완료 후 T004, T005 병렬 가능)
- Phase 3~5: Foundational 완료 후 US1, US2, US3은 서로 독립적으로 병렬 진행 가능
- Phase 6~7: US4 완료 후 US5 가능 (동일 completedAt 의존)

---

## Implementation Strategy

### MVP First (User Story 1 + 2)

1. Phase 2 (Foundational) 완료
2. Phase 3 (US1 - 완료율/완료 수) 완료 → 핵심 수치 실제 데이터 연결
3. Phase 4 (US2 - 카테고리) 완료 → **MVP 완성**: 가장 유용한 두 지표 실제화
4. STOP and VALIDATE: `npm test` 통과, 화면에서 실제 데이터 확인

### Incremental Delivery

1. Phase 2 완료 → DB + 타입 준비
2. Phase 3 → 완료율·수 실제화 (가장 기본 지표)
3. Phase 4 → 카테고리 진행률 실제화
4. Phase 5 → 주간 차트 실제화
5. Phase 6 → 히트맵 실제화
6. Phase 7 → 연속 달성 실제화
7. Phase 8 → 정리 및 회귀 검증

---

## Notes

- Constitution Principle I (TDD): 각 User Story에서 **테스트를 먼저 작성하고 실패를 확인한 후** 구현 시작
- `stats-selectors.ts`는 순수 함수만 포함 — side effect 없음
- `TODAY_KEY`는 앱 전역 상수 사용 (research.md 결정 6 참조)
- `completedAt` NULL인 기존 완료 할 일: 완료율/카테고리 계산 포함, 히트맵/streak 제외
- 모든 변경은 `003-stats-live-data` 브랜치에서 진행 (master merge 금지)
