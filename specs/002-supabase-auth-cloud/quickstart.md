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

## 7. 테스트 실행

```bash
npm test
```
