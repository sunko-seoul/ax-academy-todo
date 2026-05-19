# Research: 통계 화면 실시간 데이터 연결

## 결정 1: 완료 시점 저장 방식

**Decision**: `todos` 테이블에 `completed_at TIMESTAMPTZ NULL` 컬럼 추가  
**Rationale**: 히트맵과 연속 달성 계산에 "언제 완료했는지" 날짜가 필요. `done=true` 전환 시 서버 타임스탬프 기록, `done=false` 전환 시 NULL로 초기화.  
**Alternatives considered**:
- `completed_date DATE` 컬럼만 저장 → 시간대 처리 어려움
- 별도 `completion_events` 테이블 → 오버엔지니어링, 단순 히트맵에 불필요

## 결정 2: 통계 계산 위치

**Decision**: 클라이언트 순수 함수 (`src/lib/stats-selectors.ts`)  
**Rationale**: TasksProvider가 이미 전체 tasks를 메모리에 보유. 추가 DB 쿼리 없이 계산 가능. 순수 함수로 테스트 용이.  
**Alternatives considered**:
- Supabase SQL 집계 쿼리 → 별도 네트워크 요청, 복잡도 증가
- Server Component에서 계산 → 실시간 갱신 어려움

## 결정 3: 주간 차트 날짜 기준

**Decision**: `due` 날짜 기준 (이번 주 월~일)으로 "오늘의 할 일" 집계  
**Rationale**: `completed_at`는 완료한 시점이지만, 주간 차트는 "어느 날에 배정된 할 일을 얼마나 완료했나"를 보여주는 게 더 직관적. `due` 날짜로 이번 주 할 일을 필터링하고, `done=true`인 것을 완료로 집계.  
**Alternatives considered**:
- `completed_at` 기준 집계 → "오늘 완료한" vs "오늘 기한인" 의미 혼동

## 결정 4: 히트맵 날짜 기준

**Decision**: `completed_at` 날짜 기준 (최근 20주 = 140일)  
**Rationale**: 히트맵은 "언제 활동했는지"를 보여야 하므로 실제 완료 시점이 맞음.  
**Alternatives considered**:
- `due` 날짜 기준 → "마감일이 언제였나"이므로 히트맵 의미 왜곡

## 결정 5: 기존 완료된 할 일 처리

**Decision**: `completed_at IS NULL`인 기존 완료 할 일은 완료율·카테고리에는 포함, 히트맵·연속달성에서는 제외  
**Rationale**: 마이그레이션 전 데이터는 완료 시점을 알 수 없음. 합산 수치에는 포함하되 날짜 기반 계산에서는 안전하게 제외.

## 결정 6: TODAY_KEY 핀

**Decision**: 기존 `TODAY_KEY` (`'2026-05-15'`) 사용 유지  
**Rationale**: 앱 전체의 "오늘" 기준이 `TODAY_KEY`로 고정되어 있음. 통계 셀렉터도 동일 기준 사용해야 일관성 유지. 단, `currentStreak`은 실제 `new Date()`를 사용해야 실시간 연속 달성이 의미 있음.  
**Alternatives considered**:
- `new Date()` 사용 → 기존 테스트·샘플 데이터와 날짜 불일치 발생
