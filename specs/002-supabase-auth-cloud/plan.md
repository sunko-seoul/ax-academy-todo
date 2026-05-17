# Implementation Plan: Real Authentication & Cloud Storage

**Branch**: `002-supabase-auth-cloud` | **Date**: 2026-05-17 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `specs/002-supabase-auth-cloud/spec.md`

## Summary

현재 localStorage 기반의 가짜 로그인을 실제 Supabase Auth로 교체하고, 할 일 데이터를 Supabase PostgreSQL에 저장한다. `@supabase/ssr`로 Next.js App Router 서버 컴포넌트/미들웨어 인증을 처리하고, `@supabase/supabase-js`로 클라이언트 CRUD를 수행한다. Supabase MCP로 테이블 생성과 RLS 설정을 자동화한다.

## Technical Context

**Language/Version**: TypeScript 5.7 (strict mode)  
**Framework**: Next.js 15 App Router  
**Auth Library**: `@supabase/ssr` (서버 컴포넌트 + 미들웨어 쿠키 기반 세션)  
**DB Client**: `@supabase/supabase-js` (클라이언트 사이드 CRUD)  
**Storage**: Supabase PostgreSQL (todos + subtasks 테이블, RLS 적용)  
**Testing**: Vitest + React Testing Library (구성 변경 없음)  
**Target Platform**: Vercel (Next.js SSR + Edge Middleware)  
**Performance Goals**: 할 일 목록 1초 이내 표시 (SC-002), 기기 간 5초 이내 동기화 (SC-003)  
**Constraints**: 오프라인 지원 없음 (spec Assumptions 참고)  
**Scale/Scope**: 소규모 (수업 수료 후 친구 공유 수준, 수십~수백 명)

## Constitution Check

*GATE: 아래 위반 사항은 Complexity Tracking에 정당화되어야 한다.*

| 원칙 | 상태 | 비고 |
|------|------|------|
| I. Test-First | ✅ PASS | TDD 유지 — 모든 코드 변경은 실패하는 테스트부터 |
| II. Design Fidelity | ✅ PASS | 로그인 화면 UI 변경 없음; 로그아웃 버튼만 추가 |
| III. Simplicity & YAGNI | ⚠️ VIOLATION | localStorage → Supabase 교체 (Complexity Tracking 참고) |
| IV. Component Modularity | ✅ PASS | 신규 파일은 별도 모듈로 분리 |
| V. Accessibility | ✅ PASS | 기존 접근성 속성 유지; 신규 폼 요소에도 label 추가 |

## Complexity Tracking

| 위반 | 필요 이유 | 더 단순한 대안을 선택하지 않은 이유 |
|------|-----------|-------------------------------------|
| Principle III: No backend — Supabase 추가 | 스펙 목표 자체가 "다른 기기에서 친구와 각자 자신의 할 일을 관리"이므로 localStorage 단독으로는 구조적으로 불가능 | 클라이언트 측 저장소(localStorage, IndexedDB)는 기기 간 동기화 불가. Firebase 등 다른 BaaS는 추가 학습 비용이 높고, 프로젝트가 이미 Supabase MCP를 설치해 사용 중임 |
| Principle III: 비밀번호/토큰 관리 복잡성 | Supabase Auth가 토큰 갱신, 쿠키 세션을 자동 처리 — 직접 구현보다 단순 | 직접 JWT 구현은 보안 위험이 더 크고 코드량도 많음 |

## Project Structure

### Documentation (this feature)

```text
specs/002-supabase-auth-cloud/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code Changes

```text
# 신규 파일
src/lib/supabase/
├── client.ts            # 브라우저용 Supabase 클라이언트
├── server.ts            # 서버 컴포넌트용 Supabase 클라이언트 (쿠키 기반)
└── middleware.ts         # 미들웨어용 세션 갱신 헬퍼

middleware.ts             # Next.js 루트 미들웨어 (라우트 보호)

src/lib/store/
└── supabase-persistence.ts  # Supabase CRUD (localStorage persistence.ts 대체)

# 수정 파일
src/context/TasksProvider.tsx      # localStorage → Supabase CRUD로 교체
src/components/login/LoginScreen.tsx  # 실제 Supabase Auth 호출로 교체
src/components/shared/SideNav.tsx     # 로그아웃 버튼 추가

# 테스트 신규/수정
tests/unit/supabase-persistence.test.ts  # 신규 — CRUD 유닛 테스트
tests/components/LoginScreen.test.tsx     # 수정 — 실제 auth 호출 모킹
tests/components/SideNav.test.tsx         # 수정 — 로그아웃 버튼 동작

# 환경 변수 (.env.local)
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## Phase 0: Research

*research.md 참조*

---

## Phase 1: Design & Contracts

*data-model.md, contracts/ 참조*
