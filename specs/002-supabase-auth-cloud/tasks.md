# Tasks: Real Authentication & Cloud Storage

**Input**: Design documents from `/specs/002-supabase-auth-cloud/`
**Prerequisites**: plan.md ✅ · spec.md ✅ · data-model.md ✅ · contracts/ ✅ · quickstart.md ✅

**Tests**: TDD 적용 (plan.md Constitution Check — Test-First PASS). 각 구현 전에 실패하는 테스트를 먼저 작성.

**Organization**: 유저 스토리별 독립 구현·테스트 가능하도록 페이즈 구성.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 다른 파일을 다루며 동시 실행 가능
- **[Story]**: 해당 유저 스토리 (US1–US5)
- 각 태스크에 정확한 파일 경로 포함

---

## Phase 1: Setup

**Purpose**: 패키지 설치 및 Supabase 클라이언트 헬퍼 생성

- [x] T001 Install @supabase/ssr and @supabase/supabase-js via `npm install @supabase/ssr @supabase/supabase-js`
- [x] T002 [P] Create browser Supabase client in `src/lib/supabase/client.ts` (createBrowserClient with env vars)
- [x] T003 [P] Create server Supabase client in `src/lib/supabase/server.ts` (createServerClient with cookie adapter for App Router)
- [x] T004 [P] Create middleware session helper in `src/lib/supabase/middleware.ts` (updateSession 함수)
- [x] T005 [P] Create migration SQL file at `supabase/migrations/20260517000000_add_todos_and_rls.sql` (todos + subtasks 테이블 + RLS — data-model.md 참조)

**Checkpoint**: 패키지 설치 확인, 파일 생성 확인

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: DB 스키마 적용 — 모든 유저 스토리 구현 전에 반드시 완료

**⚠️ CRITICAL**: todos/subtasks 테이블이 없으면 어떤 유저 스토리도 동작하지 않음

- [x] T006 Apply migration via Supabase MCP `apply_migration` — `supabase/migrations/20260517000000_add_todos_and_rls.sql` 실행 (todos + subtasks 테이블 생성 + RLS 정책 적용)
- [x] T007 Verify migration success via Supabase MCP `list_tables` — todos, subtasks 테이블 존재 확인 및 RLS 활성화 여부 확인

**Checkpoint**: Supabase 대시보드에서 todos/subtasks 테이블 및 RLS 정책 확인 → 유저 스토리 구현 시작 가능

---

## Phase 3: User Story 1 — 이메일/비밀번호 회원가입·로그인 (Priority: P1) 🎯 MVP

**Goal**: 이메일+비밀번호로 가입·로그인 후 메인 화면 진입, 오류 메시지 표시

**Independent Test**: 로그인 화면에서 이메일/비밀번호 입력 → 회원가입 → 로그인 → `/main` 이동 확인

### Tests for User Story 1 (TDD — 먼저 작성 후 FAIL 확인)

- [x] T008 [P] [US1] Update `tests/components/LoginScreen.test.tsx` — signUp/signInWithPassword 호출 모킹, 성공 시 router.push('/main') 확인, 실패 시 에러 메시지 렌더링 확인

### Implementation for User Story 1

- [x] T009 [US1] Update `src/components/login/LoginScreen.tsx` — 이메일/비밀번호 입력 상태 추가, 회원가입 버튼에 `supabase.auth.signUp()` 연결, 로그인 버튼에 `supabase.auth.signInWithPassword()` 연결, 에러 상태 표시 UI 추가
- [x] T010 [US1] Create auth callback route at `src/app/auth/callback/route.ts` — OAuth 리다이렉트 후 세션 교환 처리 (`exchangeCodeForSession`)

**Checkpoint**: 이메일 회원가입 → 로그인 → `/main` 진입 동작, 오류 메시지 표시 확인

---

## Phase 4: User Story 2 — 비로그인 접근 차단 (Priority: P2)

**Goal**: 비로그인 사용자의 `/main` 접근 시 `/`로 리다이렉트, 로그인 사용자의 `/` 접근 시 `/main`으로 리다이렉트

**Independent Test**: 로그인 없이 `/main` 접근 → `/` 리다이렉트 확인

### Implementation for User Story 2

- [x] T011 [US2] Create Next.js root middleware at `middleware.ts` — `src/lib/supabase/middleware.ts`의 updateSession 호출, 비로그인 시 `/main` → `/` 리다이렉트, 로그인 시 `/` → `/main` 리다이렉트, matcher 설정

**Checkpoint**: 비로그인 상태로 `/main` 직접 입력 → `/`로 이동; 로그인 후 `/` 접근 → `/main`으로 이동

---

## Phase 5: User Story 3 — 로그아웃 (Priority: P3)

**Goal**: SideNav 로그아웃 버튼 클릭 → 세션 종료 → 로그인 화면 이동

**Independent Test**: 로그인 후 로그아웃 버튼 클릭 → `/`로 이동 → `/main` 재접근 시 리다이렉트 확인

### Tests for User Story 3 (TDD — 먼저 작성 후 FAIL 확인)

- [x] T012 [US3] Update `tests/components/SideNav.test.tsx` — 로그아웃 버튼 존재 확인, 클릭 시 signOut 호출 및 router.push('/') 확인

### Implementation for User Story 3

- [x] T013 [US3] Create logout server action at `src/app/actions/auth.ts` — `supabase.auth.signOut()` 호출 후 `/`로 redirect
- [x] T014 [US3] Update `src/components/shared/SideNav.tsx` — 로그아웃 버튼 추가, logout server action 연결

**Checkpoint**: 로그인 → 로그아웃 버튼 클릭 → 로그인 화면 이동 → 메인 화면 접근 시 차단 확인

---

## Phase 6: User Story 4 — Google 소셜 로그인 (Priority: P4)

**Goal**: "Google로 로그인" 버튼 클릭 → Google 인증 → 메인 화면 진입

**Independent Test**: Google 로그인 버튼 클릭 → Google OAuth 화면 이동 → 인증 후 `/main` 진입 확인

### Implementation for User Story 4

- [x] T015 [US4] Update `src/components/login/LoginScreen.tsx` — "Google로 로그인" 버튼에 `supabase.auth.signInWithOAuth({ provider: 'google', redirectTo: '/auth/callback' })` 연결 (T010의 callback route 재사용)

**Checkpoint**: Google 버튼 클릭 → Google 인증 화면 이동 → 인증 완료 → `/main` 진입 확인  
*(사전 조건: Supabase 대시보드 Authentication → Providers → Google 활성화 필요)*

---

## Phase 7: User Story 5 — 할 일 클라우드 저장 및 기기 간 동기화 (Priority: P5)

**Goal**: 할 일 CRUD가 Supabase에 저장되어 다른 기기에서도 동일하게 표시

**Independent Test**: 할 일 추가 → 페이지 새로고침 → 할 일 유지 확인; 다른 계정 로그인 시 본인 할 일만 표시

### Tests for User Story 5 (TDD — 먼저 작성 후 FAIL 확인)

- [x] T016 [US5] Create `tests/unit/supabase-persistence.test.ts` — loadTasksFromSupabase / insertTask / updateTask / deleteTask / insertSubtask / updateSubtask / deleteSubtask 각각 Supabase 클라이언트 모킹 후 호출 검증 (contracts/supabase-persistence.ts 계약 기준)

### Implementation for User Story 5

- [x] T017 [US5] Create `src/lib/store/supabase-persistence.ts` — contracts/supabase-persistence.ts 계약 구현: loadTasksFromSupabase (todos + subtasks JOIN), insertTask, updateTask, deleteTask, insertSubtask, updateSubtask, deleteSubtask
- [x] T018 [US5] Update `src/context/TasksProvider.tsx` — mount 시 loadTasksFromSupabase 호출로 초기 데이터 로드, 각 액션 핸들러를 localStorage → Supabase CRUD 함수로 교체 (data-model.md 데이터 흐름 참조)

**Checkpoint**: 할 일 추가/수정/삭제 → 새로고침 후 유지 확인; 다른 계정 로그인 시 본인 할 일만 표시 확인

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 오류 처리, 로딩 상태, 정리

- [x] T019 [P] Add loading state to `src/components/login/LoginScreen.tsx` — 인증 진행 중 버튼 비활성화 및 로딩 인디케이터 표시 (T009에서 구현 완료)
- [x] T020 [P] Add loading state to `src/context/TasksProvider.tsx` — 할 일 목록 로드 중 스켈레톤 또는 로딩 표시
- [x] T021 Remove localStorage import from `src/context/TasksProvider.tsx` — `src/lib/store/persistence.ts` 의존성 제거 (사용하지 않는 import 정리)
- [x] T022 Run quickstart.md validation — 개발 서버 실행 후 전체 시나리오 수동 확인 (회원가입 → 로그인 → 할 일 CRUD → 로그아웃 → 비로그인 접근 차단)

---

## Phase 9: E2E & Regression Test Setup

**Purpose**: Playwright 설치 및 테스트 전용 Supabase 프로젝트 연결 설정

> 테스트는 실제 Supabase 테스트 프로젝트에 연결 — 프로덕션 데이터와 완전히 분리

- [x] T023 Install Playwright via `npm init playwright@latest` — TypeScript 선택, `tests/e2e/` 디렉터리 지정
- [x] T024 [P] Create `.env.test` file — 테스트 전용 Supabase 프로젝트의 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` 설정 (`.gitignore`에 추가)
- [x] T025 Configure `playwright.config.ts` — `baseURL: 'http://localhost:3000'`, `testDir: 'tests/e2e'`, `.env.test` 로드, `webServer` 설정으로 테스트 전 `next dev` 자동 실행
- [x] T026 Create E2E test helper at `tests/e2e/helpers/auth.ts` — 테스트용 계정 생성(`signUpTestUser`), 로그인(`signInTestUser`), 정리(`deleteTestUser`) 함수 (Supabase Admin API 사용)

**Checkpoint**: `npx playwright test --list` 실행 시 오류 없이 테스트 목록 출력 확인 ✅

---

## Phase 10: E2E Tests (User Story별 시나리오)

**Purpose**: 실제 Supabase 연결 상태에서 전체 사용자 흐름 검증

- [x] T027 [P] [US1] Create `tests/e2e/auth-email.spec.ts` — 회원가입 성공 후 `/main` 이동, 로그인 성공 후 `/main` 이동, 잘못된 비밀번호 시 에러 메시지 표시 검증
- [x] T028 [P] [US2] Create `tests/e2e/route-guard.spec.ts` — 비로그인 상태에서 `/main` 접근 시 `/`로 리다이렉트, 로그인 상태에서 `/` 접근 시 `/main`으로 리다이렉트 검증
- [x] T029 [P] [US3] Create `tests/e2e/logout.spec.ts` — 로그인 후 로그아웃 버튼 클릭 → `/` 이동 → `/main` 재접근 시 리다이렉트 검증
- [x] T030 [P] [US5] Create `tests/e2e/todo-crud.spec.ts` — 로그인 후 할 일 추가 → 새로고침 후 유지 확인, 완료 처리 → 새로고침 후 상태 유지, 삭제 → 새로고침 후 사라짐 확인, 계정 A 할 일이 계정 B에게 안 보임 확인 (데이터 격리)

> Google OAuth(US4)는 Google 인증 화면을 자동화할 수 없어 E2E 제외 — 수동 테스트로 대체

**Checkpoint**: `npx playwright test` 실행 시 전체 통과 확인 ✅ (15/15)

---

## Phase 11: Regression Suite

**Purpose**: 코드 변경 시 기존 기능이 깨지지 않는지 자동 검증

- [x] T031 Add regression script to `package.json` — `"test:e2e": "playwright test"`, `"test:regression": "npm test && npm run test:e2e"` 스크립트 추가
- [x] T032 Create `tests/e2e/regression.spec.ts` — Phase 10의 핵심 시나리오를 순서대로 실행하는 회귀 테스트 스위트 (회원가입 → 로그인 → 할 일 CRUD → 로그아웃 → 라우트 보호 전체 흐름)
- [x] T033 Document regression test run in `specs/002-supabase-auth-cloud/quickstart.md` — `npm run test:regression` 실행 방법 및 `.env.test` 설정 안내 추가

**Checkpoint**: `npm run test:regression` 실행 시 Vitest 유닛 테스트 + Playwright E2E 전체 통과 확인 ✅ (유닛 134개 + E2E 15개)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: 즉시 시작 가능 — T002~T005 병렬 실행 가능
- **Phase 2 (Foundational)**: Phase 1 완료 후 — **모든 유저 스토리를 블로킹**
- **Phase 3 (US1)**: Phase 2 완료 후 시작 — US1 완료 후 US2~US5 순차 또는 병렬
- **Phase 4 (US2)**: Phase 2 완료 후 시작 — US1과 독립적이나 middleware.ts가 auth를 사용하므로 US1 후 권장
- **Phase 5 (US3)**: US1 완료 후 (signOut 흐름이 로그인 후 동작)
- **Phase 6 (US4)**: US1 완료 후 (callback route T010 재사용)
- **Phase 7 (US5)**: Phase 2 완료 후 시작 가능 (auth와 독립적이나 실제 테스트는 US1 필요)
- **Phase 8 (Polish)**: 모든 유저 스토리 완료 후
- **Phase 9 (E2E Setup)**: Phase 8 완료 후 — 별도 Supabase 테스트 프로젝트 필요
- **Phase 10 (E2E Tests)**: Phase 9 완료 후 — T027~T030 병렬 실행 가능
- **Phase 11 (Regression)**: Phase 10 완료 후

### Parallel Opportunities

- T002, T003, T004, T005 — 모두 서로 다른 파일, 동시 실행 가능
- T008 (US1 테스트 작성), T012 (US3 테스트 작성), T016 (US5 테스트 작성) — 병렬 가능
- T019, T020 — 서로 다른 파일, 동시 실행 가능
- T027, T028, T029, T030 — 각기 다른 spec 파일, 동시 실행 가능

---

## Implementation Strategy

### MVP First (US1 + US2 + US5)

1. Phase 1 완료 (Setup)
2. Phase 2 완료 (DB 마이그레이션) — CRITICAL
3. Phase 3 완료 (US1: 이메일 로그인)
4. Phase 4 완료 (US2: 라우트 보호)
5. Phase 7 완료 (US5: 클라우드 저장)
6. **STOP & VALIDATE**: 회원가입 → 로그인 → 할 일 추가 → 새로고침 → 유지 확인

### Full Delivery

7. Phase 5 (US3: 로그아웃)
8. Phase 6 (US4: Google 로그인)
9. Phase 8 (Polish)

---

## Notes

- [P] 태스크 = 서로 다른 파일, 의존성 없음, 동시 실행 가능
- [Story] 레이블로 태스크 → 유저 스토리 추적 가능
- TDD 필수: 각 테스트 작성 → FAIL 확인 → 구현 → PASS 확인
- 각 Phase Checkpoint에서 독립적으로 기능 검증 후 다음 Phase 진행
- `.env.local`에 NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY 설정 필요 (quickstart.md 참조)
