# Research: Real Authentication & Cloud Storage

**Feature**: 002-supabase-auth-cloud  
**Date**: 2026-05-17

---

## 1. @supabase/ssr vs @supabase/auth-helpers-nextjs

**Decision**: `@supabase/ssr` 사용  
**Rationale**: `@supabase/auth-helpers-nextjs`는 deprecated됨. `@supabase/ssr`이 공식 후속 패키지이며 Next.js App Router의 Server Components, Route Handlers, Middleware 모두를 쿠키 기반 세션으로 지원.  
**Alternatives considered**: `@supabase/auth-helpers-nextjs` — deprecated로 미사용

---

## 2. Supabase 클라이언트 인스턴스 분리

**Decision**: 3개의 클라이언트 파일 분리
- `src/lib/supabase/client.ts` — `createBrowserClient()` (Client Components)
- `src/lib/supabase/server.ts` — `createServerClient()` with `cookies()` (Server Components, Route Handlers)
- `src/lib/supabase/middleware.ts` — `createServerClient()` with request/response cookies (Middleware)

**Rationale**: Next.js App Router는 브라우저/서버/미들웨어 환경에서 쿠키 API가 다르다. 각 환경에 맞는 클라이언트를 분리하지 않으면 세션 갱신이 실패한다.

---

## 3. 라우트 보호 전략

**Decision**: Next.js `middleware.ts` (루트)에서 세션 체크 후 리다이렉트  
**Rationale**: 미들웨어는 Edge에서 실행되어 서버/클라이언트 컴포넌트 렌더 전에 리다이렉트 처리가 가능하다. 클라이언트 사이드 가드만 쓰면 로그인 화면이 잠깐 노출되는 flash 현상이 발생한다.

**Protected routes**: `/main`, `/calendar`, `/stats` → 비로그인 시 `/` 리다이렉트  
**Auth route**: `/` → 로그인 상태면 `/main` 리다이렉트

---

## 4. Google OAuth 설정

**Decision**: Supabase 대시보드에서 Google OAuth Provider 활성화, Supabase가 callback URL 자동 처리  
**Rationale**: `@supabase/ssr`의 `signInWithOAuth({ provider: 'google' })`를 호출하면 Supabase가 Google OAuth flow를 중계. callback은 `/auth/callback` Route Handler에서 `exchangeCodeForSession()`으로 처리.  
**Required**: Google Cloud Console에서 OAuth 2.0 자격증명 생성, Supabase 대시보드에 등록

**Callback Route Handler**: `src/app/auth/callback/route.ts`

---

## 5. Supabase CRUD 패턴 — TasksProvider 교체

**Decision**: `TasksProvider`의 localStorage 기반 `loadTasks`/`saveTasks`를 Supabase 비동기 호출로 교체  
**Rationale**: 기존 `useReducer` 구조는 유지하고, hydration 시 Supabase에서 데이터를 로드하도록 교체. 낙관적 업데이트(optimistic update)는 이번 스코프 밖 — 단순하게 서버 응답 후 상태 갱신.

**Pattern**:
```
mount → Supabase SELECT 호출 → dispatch('hydrate', rows)
add/update/delete → Supabase INSERT/UPDATE/DELETE → dispatch 반영
```

---

## 6. subtasks 처리 방식

**Decision**: `subtasks` 별도 테이블 (todos와 1:N 관계)  
**Rationale**: Task 타입이 `subs: Subtask[]`를 갖고 있어 JOIN으로 함께 로드. JSONB 컬럼에 담는 것도 가능하지만 RLS를 todos 단에서만 걸면 subtasks도 자연스럽게 보호되므로 별도 테이블이 더 정규화된 구조.

---

## 7. 기존 localStorage 데이터 마이그레이션

**Decision**: 마이그레이션 없음 — spec Assumptions 명시  
**Rationale**: 로그인 후 빈 슬레이트에서 시작. 기존 sample-data는 로그인 전 상태에서는 표시하지 않음 (로그인 화면만 표시). 로그인 후에는 Supabase의 실제 데이터만 사용.

---

## 8. 테스트 전략

**Decision**: Supabase 클라이언트는 `vi.mock`으로 모킹  
**Rationale**: 실제 Supabase 연결 없이 유닛 테스트 가능. `@supabase/supabase-js`의 체이닝 API (`from().select().eq()`)는 jest/vitest mock으로 흉내낼 수 있음.

**Test coverage 추가 대상**:
- `supabase-persistence.ts` — CRUD 함수별 유닛 테스트
- `LoginScreen` — 실제 auth 함수 호출 모킹, 에러 케이스
- `SideNav` — 로그아웃 버튼 렌더링 및 클릭
- `middleware.ts` — 보호 라우트 리다이렉트 로직 (Next.js 미들웨어 테스트는 통합 테스트로)

---

## 9. 환경 변수

**Required**:
```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

`NEXT_PUBLIC_` prefix 필수 — 브라우저 클라이언트에서도 접근.

---

## 10. Supabase MCP 활용

**Decision**: MCP `apply_migration`으로 테이블 생성 + RLS 설정 자동화  
**Rationale**: 수동 SQL 실행 없이 재현 가능한 마이그레이션 파일로 관리 가능.

**Migration 파일**: `supabase/migrations/20260517000000_add_todos_and_rls.sql`
