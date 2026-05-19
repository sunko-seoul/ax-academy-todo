# Implementation Plan: 통계 화면 실시간 데이터 연결

**Branch**: `003-stats-live-data` | **Date**: 2026-05-19 | **Spec**: [spec.md](spec.md)

## Summary

통계 화면의 하드코딩된 샘플 데이터를 실제 사용자 할 일 데이터로 교체한다. DB에 `completed_at` 컬럼을 추가해 완료 시점을 기록하고, 순수 함수 셀렉터로 완료율·카테고리 진행률·주간 차트·히트맵·연속 달성을 계산한다. StatsScreen은 TasksProvider의 실시간 tasks 배열을 받아 이 셀렉터들을 호출한다.

## Technical Context

**Language/Version**: TypeScript 5.7 (strict)  
**Primary Dependencies**: Next.js 15 App Router, @supabase/ssr 0.10, Vitest, React Testing Library  
**Storage**: Supabase PostgreSQL — `todos` 테이블에 `completed_at TIMESTAMPTZ` 컬럼 추가  
**Testing**: Vitest (pure logic) + React Testing Library (컴포넌트)  
**Target Platform**: Web (Desktop Chrome 우선)  
**Project Type**: Web App  
**Performance Goals**: 통계 화면 로드 1초 이내  
**Constraints**: 추가 네트워크 요청 없음 — TasksProvider 기존 tasks 배열만 사용  
**Scale/Scope**: 단일 사용자, 수백 개 할 일 기준

## Constitution Check

| Principle | Gate | Status | Notes |
|-----------|------|--------|-------|
| I. Test-First | stats 셀렉터 단위 테스트를 구현 전에 작성 | ✅ PASS | `tests/unit/stats-selectors.test.ts` 먼저 작성 |
| II. Design Fidelity | 기존 UI 레이아웃·토큰 유지, 데이터만 교체 | ✅ PASS | StatsScreen JSX 구조 보존 |
| III. Simplicity & YAGNI | TasksProvider tasks 배열 재사용, 별도 fetch 없음 | ✅ PASS | 순수 함수 셀렉터로 계산 |
| IV. Component Modularity | 셀렉터 분리 → StatsScreen에서 호출 | ✅ PASS | `src/lib/stats-selectors.ts` 독립 모듈 |
| V. Accessibility | 기존 접근성 속성 유지 | ✅ PASS | 변경 없음 |

## Complexity Tracking

| Item | Complexity | Justification |
|------|-----------|---------------|
| `completed_at` DB 마이그레이션 | 낮음 | 컬럼 추가 + nullable, 기존 행 영향 없음 |
| `toggleDone` 완료 시점 저장 | 낮음 | `updateTask` 호출 시 `completed_at` 포함 |
| stats-selectors 순수 함수 | 중간 | 주간 차트·히트맵에 날짜 계산 포함 |
| StatsScreen 데이터 교체 | 낮음 | import 교체 + useTasks() 연결 |

## Architecture

```
TasksProvider (tasks: Task[])
    ↓
src/lib/stats-selectors.ts    ← 순수 함수, 테스트 가능
    ├── completionRate(tasks)
    ├── completedCount(tasks)
    ├── categoryStats(tasks)
    ├── weeklyChart(tasks, today)
    ├── activityHeatmap(tasks, today)
    └── currentStreak(tasks, today)
    ↓
StatsScreen (useTasks() → 셀렉터 호출 → 렌더링)

DB: todos 테이블
    ├── done: boolean (기존)
    └── completed_at: TIMESTAMPTZ (신규, nullable)
```

## File Structure

```
specs/003-stats-live-data/
  spec.md
  plan.md                        ← this file
  research.md
  data-model.md
  contracts/
    stats-selectors.md

src/
  lib/
    types.ts                     ← Task에 completedAt?: string 추가
    stats-selectors.ts           ← 신규: 순수 통계 함수
    stats-data.ts                ← 히트맵 샘플 데이터만 유지 (나머지 삭제)
  store/
    supabase-persistence.ts      ← toggleDone 시 completed_at 저장
  components/stats/
    StatsScreen.tsx              ← useTasks() 연결, 셀렉터 호출

supabase/migrations/
  20260519000000_add_completed_at.sql   ← 신규

tests/unit/
  stats-selectors.test.ts        ← 신규 (구현 전에 먼저 작성)
```

## Phase 0: Research

→ `research.md` 참조

## Phase 1: Design

→ `data-model.md`, `contracts/stats-selectors.md` 참조

## Implementation Order

1. **마이그레이션** — `completed_at` 컬럼 추가 (Supabase)
2. **타입** — `Task` 인터페이스에 `completedAt?` 추가
3. **Persistence** — `toggleDone` 시 `completed_at` 저장/삭제, `rowToTask` 에 completedAt 매핑
4. **셀렉터 테스트** — `stats-selectors.test.ts` 작성 (TDD: Red)
5. **셀렉터 구현** — `stats-selectors.ts` 작성 (TDD: Green)
6. **StatsScreen 연결** — hardcoded import 제거, useTasks() + 셀렉터 연결
7. **stats-data.ts 정리** — 히트맵 관련 코드만 남기거나 전체 삭제
