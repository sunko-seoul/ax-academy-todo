# Contract: stats-selectors

`src/lib/stats-selectors.ts` — 통계 화면에서 사용하는 순수 함수 셀렉터 모음

## 일반 규칙

- 모든 함수는 순수 함수 (부수효과 없음, 동일 입력 → 동일 출력)
- tasks 배열이 비어 있어도 오류 없이 0 또는 빈 값 반환
- 날짜는 'YYYY-MM-DD' 문자열 (ISO 8601 날짜 부분)

---

## completionRate(tasks)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]` |
| 출력 | `number` — 0~100 정수 |
| 빈 배열 | `0` 반환 |
| 계산식 | `Math.round(done / total * 100)` |

**테스트 케이스**
- `[]` → `0`
- `[done×6, undone×4]` → `60`
- `[done×3]` (전체 완료) → `100`

---

## completedCount(tasks)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]` |
| 출력 | `number` — 완료된 할 일 수 |
| 빈 배열 | `0` 반환 |

---

## categoryStats(tasks)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]` |
| 출력 | `CategoryStat[]` — 5개 고정 카테고리 순서대로 |
| 빈 배열 | total=0, done=0 인 5개 항목 반환 |
| 순서 | design → dev → meeting → plan → personal |

---

## weeklyChart(tasks, today)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]`, `today: string` (YYYY-MM-DD) |
| 출력 | `WeekDay[]` — 길이 7 (월~일) |
| 집계 기준 | `task.due`가 이번 주(월~일)인 할 일 |
| completed | `done === true`인 수 |
| total | `due`가 해당 날짜인 전체 수 |
| isToday | `date === today` |

**테스트 케이스**
- `today='2026-05-19'`(화) → 이번 주 월요일 = 2026-05-18
- 이번 주 범위 밖 할 일은 집계에서 제외

---

## activityHeatmap(tasks, today)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]`, `today: string` |
| 출력 | `number[][]` — [7][20], 값 0~4 |
| 집계 기준 | `task.completedAt`이 있는 할 일만 |
| 범위 | today 포함 최근 140일 (20주) |
| 강도 매핑 | 0개=0, 1개=1, 2~3개=2, 4~6개=3, 7개+=4 |
| 배열 구조 | `[dow][week]`, dow 0=월~6=일, week 0=가장 오래된 주 |

---

## currentStreak(tasks, today)

| 항목 | 내용 |
|------|------|
| 입력 | `tasks: Task[]`, `today: string` |
| 출력 | `number` — 연속 달성 일수 |
| 집계 기준 | `task.completedAt`의 날짜 부분 |
| 연속 계산 | today부터 과거로 거슬러 올라가며 매일 1개 이상 완료 확인 |
| 오늘 미완료 | 어제까지 연속이면 그 일수 반환 (오늘을 포함하지 않음) |
| 빈 배열 | `0` 반환 |

**테스트 케이스**
- today 완료 없음, 어제 완료 있음 → streak = 1 (어제만)
- today + 어제 + 그제 완료 → streak = 3
- today 완료 있음, 어제 완료 없음 → streak = 1
