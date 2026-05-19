# Quickstart: 통계 화면 실시간 데이터 연결

**Feature**: 003-stats-live-data

---

## 1. DB 마이그레이션 실행

Supabase MCP `apply_migration`으로 실행:
- 파일: `supabase/migrations/20260519000000_add_completed_at.sql`
- `todos` 테이블에 `completed_at TIMESTAMPTZ NULL` 컬럼 추가

---

## 2. 개발 서버 실행

```bash
npm run dev
```

---

## 3. 수동 검증 시나리오

1. 로그인 → 할 일 추가 (여러 카테고리)
2. 일부 할 일을 완료 처리
3. 통계 화면 이동 → 완료율, 완료 개수 확인
4. 카테고리별 진행률 막대가 실제 데이터와 일치하는지 확인
5. 주간 차트에서 오늘 요일 막대에 완료 수가 반영되는지 확인
6. 히트맵에서 오늘 셀에 활동이 표시되는지 확인
7. 연속 달성이 오늘 완료 처리 시 1 이상으로 표시되는지 확인

---

## 4. 단위 테스트 실행

```bash
npm test
```

stats-selectors.test.ts 포함 전체 통과 확인

---

## 5. 회귀 테스트 실행

```bash
npm run test:regression
```
