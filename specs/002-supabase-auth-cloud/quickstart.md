# Quickstart: 로컬 개발 환경 설정

**Feature**: 002-supabase-auth-cloud

---

## 1. 패키지 설치

```bash
npm install @supabase/ssr @supabase/supabase-js
```

---

## 2. Supabase 프로젝트 확인

Supabase MCP로 프로젝트 URL과 anon key 확인:
```
# MCP: get_project_url, get_publishable_keys
```

---

## 3. 환경 변수 설정

`.env.local` 파일 생성 (`.gitignore`에 포함):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

---

## 4. 데이터베이스 마이그레이션 실행

Supabase MCP `apply_migration`으로 실행:
- 파일: `supabase/migrations/20260517000000_add_todos_and_rls.sql`
- todos 테이블 + subtasks 테이블 + RLS 정책 생성

---

## 5. Google OAuth 설정 (선택)

1. [Google Cloud Console](https://console.cloud.google.com) → OAuth 2.0 자격증명 생성
2. Authorized redirect URIs: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Supabase 대시보드 → Authentication → Providers → Google 활성화

---

## 6. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` → 로그인 화면 확인  
비로그인 상태에서 `/main` 접근 시 `/`로 리다이렉트 확인

---

## 7. 유닛 테스트 실행

```bash
npm test
```

---

## 8. E2E 테스트 실행

`.env.test` 파일 확인 (없으면 `.env.local`과 동일한 값으로 생성):

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-key>
```

개발 서버를 실행한 상태에서:

```bash
npm run test:e2e
```

> Playwright가 Chromium을 열고 실제 Supabase에 연결해 E2E 시나리오를 실행합니다.
> 각 테스트는 종료 후 생성한 데이터를 자동 삭제합니다.

---

## 9. 회귀 테스트 실행 (유닛 + E2E 전체)

```bash
npm run test:regression
```

> Vitest 유닛 테스트 → Playwright E2E 테스트 순서로 전체 실행합니다.
> 모든 테스트가 통과하면 배포 준비 완료입니다.
