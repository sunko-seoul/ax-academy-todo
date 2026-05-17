# 수업 따라하기: Supabase Auth + DB + Vercel 배포

> 이 문서의 프롬프트를 **순서대로 복붙**하면 됩니다.  
> Claude Code가 열려 있는 상태에서 진행하세요.

---

## 저번 수업을 못 따라오셨나요?

저번 수업(Todo 앱 구현)을 끝까지 완료하지 못하셨다면, 강사가 준비한 완성 코드를 내려받아 시작하세요.

### 따라하기

**1. Claude Code 실행**

바탕화면 또는 Applications에서 Claude Code를 실행하세요.

**2. 작업할 폴더 지정**

Claude Code 화면 하단 입력창에 아래를 붙여넣고 Enter:

```
내 문서 폴더(~/Documents)에 ax-academy-1 폴더를 만들고,
https://github.com/jocoding-ax-partners/ax-academy-1.git 레포를 그 안에 클론한 다음,
npm 의존성을 설치하고 개발 서버를 실행해줘.
```

> Claude Code가 터미널 명령 실행 권한을 요청하면 **Allow** 를 클릭하세요.

**3. 확인**

Claude Code가 완료되면 브라우저에서 `http://localhost:3000` 을 여세요.  
로그인 화면이 보이면 준비 완료입니다.

---

## 사전 준비

수업 시작 전 아래를 완료하세요.

### 1. Supabase 계정 만들기

→ https://supabase.com (GitHub 로그인 추천)

### 2. Vercel 계정 만들기

→ https://vercel.com (GitHub 로그인 추천)

### 3. Supabase 프로젝트 생성

1. https://supabase.com → **New Project**
2. 이름: `todo-app`, 비밀번호 설정, 지역: **Northeast Asia (Seoul)**
3. **Create new project** 클릭 후 약 1분 대기

### 4. Supabase MCP 설정

> **MCP란?** Claude가 Supabase와 직접 대화할 수 있게 해주는 연결 도구입니다.  
> 한 번만 설정하면 Claude가 테이블 생성, 데이터 관리 등을 자동으로 처리합니다.

**4-1. Personal Access Token 발급**

Supabase 대시보드 → 우상단 프로필 아이콘 → **Access Tokens** → **Generate new token**  
이름: `claude-code`, 생성 후 토큰 값 복사

**4-2. Claude Code에 MCP 설정 요청**

Claude Code 입력창에 아래를 붙여넣고 Enter (토큰 값을 실제 값으로 교체):

```
Supabase MCP를 설정해줘. 내 personal access token은 [여기에_토큰_붙여넣기]야.
프로젝트 루트에 .mcp.json 파일로 설정해줘.
```

**4-3. Claude Code 재시작**

> ⚠️ MCP 설정 후에는 **Claude Code를 완전히 종료했다가 다시 열어야** 합니다.  
> 재시작 후 입력창 위에 Supabase MCP 아이콘이 보이면 성공입니다.

### 5. 환경변수 파일 생성

> Supabase 대시보드 → **Settings** → **API Keys** 에서 두 값을 복사한 뒤 아래 프롬프트에 붙여넣으세요.
>
> - `Project URL` → URL 복사
> - **Publishable key** (`sb_publishable_...`) → Key 복사

Claude Code 입력창에 아래를 붙여넣고 Enter:

```
.env.local 파일을 만들어줘:
NEXT_PUBLIC_SUPABASE_URL=https://[여기에_프로젝트ref_붙여넣기].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[여기에_Publishable_key_붙여넣기]
```

> ⚠️ Project URL은 `https://` 로 시작하는 전체 주소입니다.  
> 프로젝트 ref(`evkwlyainrdianqmhyaa` 같은 값)만 넣으면 안 됩니다.

**완료 확인**: 프로젝트 루트에 `.env.local` 파일이 생성되면 성공입니다.

---

## Step 1 — 기능 명세 작성 `/speckit-specify`

> AI한테 "무엇을 만들지" 설명하는 단계입니다.  
> 아래 프롬프트를 Claude Code 입력창에 그대로 붙여넣으세요.

```
/speckit-specify 현재 Todo 앱에 실제 로그인 기능과 클라우드 저장소를 추가해주세요.

지금은 로그인 버튼을 누르면 그냥 메인 화면으로 넘어가고, 할 일은 이 컴퓨터에만 저장돼서 다른 기기에서 볼 수 없습니다.

추가할 기능:
- 이메일과 비밀번호로 회원가입/로그인
- Google 계정으로 소셜 로그인
- 로그인한 사람의 할 일만 보이도록 (다른 사람 것은 안 보임)
- 로그인 안 한 상태에서 메인 화면 접근 시 로그인 화면으로 이동
- 로그아웃 버튼

목표: 수업이 끝나면 친구에게 링크를 보내서 각자 자신의 할 일을 관리할 수 있어야 합니다.
```

**완료 확인**: `specs/002-supabase-auth/spec.md` 파일이 생성되면 성공입니다.

---

## Step 2 — 구현 계획 수립 `/speckit-plan`

> AI가 "어떻게 만들지" 기술적인 계획을 세우는 단계입니다.

```
/speckit-plan Supabase와 Supabase MCP를 사용해서 구현해줘.
Auth는 @supabase/ssr, DB 작업은 @supabase/supabase-js를 사용하고,
MCP로 테이블 생성과 RLS 설정까지 자동으로 처리해줘.
```

> ⏳ 이 단계는 1~2분 걸립니다. 기다리는 동안 강사가 Google OAuth 설정 방법을 설명합니다.

**완료 확인**: `specs/002-supabase-auth/plan.md` 파일이 생성되면 성공입니다.

---

## Step 3 — 태스크 목록 생성 `/speckit-tasks`

> 계획을 실제로 실행할 수 있는 작은 단위로 쪼개는 단계입니다.

```
/speckit-tasks
```

**완료 확인**: `specs/002-supabase-auth/tasks.md` 파일이 생성되면 성공입니다.

---

## Step 4 — Supabase DB 세팅

> Claude가 MCP를 통해 자동으로 테이블을 만들고 보안 설정을 합니다.

```
Supabase MCP를 사용해서 tasks 테이블을 만들고 RLS 설정까지 해줘.

테이블 구조:
- id: uuid (기본키, 자동 생성)
- user_id: uuid (auth.users 참조, 필수)
- title: text (필수)
- due: text (기본값 '')
- priority: text (기본값 'none')
- category: text (기본값 'personal')
- starred: boolean (기본값 false)
- done: boolean (기본값 false)
- notes: text (기본값 '')
- subs: jsonb (기본값 '[]')
- created_at: timestamptz (기본값 now())

RLS: 로그인한 사용자는 자신의 할 일만 읽기/쓰기/수정/삭제 가능
```

**완료 확인**: Claude가 "tasks 테이블 생성 완료" 메시지를 출력하면 성공입니다.

---

## Step 5 — Google OAuth 설정 (수동)

> Google OAuth는 Google Cloud Console에서 직접 설정해야 합니다.  
> 강사 화면을 보며 따라 하세요.

### 5-1. Google Cloud Console 설정

1. https://console.cloud.google.com → 새 프로젝트 생성
2. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
3. Application type: **Web application**
4. Authorized redirect URIs에 추가:
   ```
   https://[YOUR_PROJECT_REF].supabase.co/auth/v1/callback
   ```
5. Client ID와 Client Secret 복사

### 5-2. Supabase에 Google 연결

Supabase 대시보드 → **Authentication** → **Providers** → **Google** 활성화  
→ Client ID와 Client Secret 입력 후 저장

---

## Step 6 — 구현 `/speckit-implement`

> 태스크를 하나씩 실제 코드로 만드는 단계입니다.

```
/speckit-implement
```

> ⏳ 이 단계가 가장 오래 걸립니다 (30~60분).  
> AI가 태스크를 하나씩 처리하는 동안 강사가 각 코드 변경 내용을 설명합니다.

**중간 체크포인트 1** — 로그인 화면에서 이메일/비밀번호 입력 후 가입이 되는지 확인  
**중간 체크포인트 2** — 로그인 후 `/main`으로 이동하고 할 일이 보이는지 확인  
**중간 체크포인트 3** — 다른 계정으로 로그인하면 할 일이 분리되는지 확인

---

## Step 7 — 커밋 `/speckit-git-commit`

> 완성된 코드를 Git에 저장합니다.

```
/speckit-git-commit
```

---

## Step 8 — Vercel 배포

> 전 세계에서 접속 가능한 URL을 만드는 단계입니다.

### 8-1. GitHub에 코드 올리기

```
/speckit-git-remote
```

> GitHub 레포지토리가 생성되고 코드가 올라갑니다.

### 8-2. Vercel 배포

1. https://vercel.com → **Add New Project**
2. GitHub 레포지토리 선택
3. **Environment Variables** 탭에서 `.env.local`의 두 값 입력:
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Publishable key (`sb_publishable_...`)
4. **Deploy** 클릭

> ⏳ 약 2~3분 후 URL이 생성됩니다.

### 8-3. Supabase에 배포 URL 등록

Supabase 대시보드 → **Authentication** → **URL Configuration**:

- **Site URL**: `https://여러분의-앱.vercel.app`
- **Redirect URLs**: `https://여러분의-앱.vercel.app/**`

---

## 최종 확인

배포된 URL로 접속해서 아래를 확인하세요:

- [ ] 회원가입이 되는가
- [ ] 로그인 후 할 일 추가/완료 처리가 DB에 저장되는가
- [ ] 페이지를 새로고침해도 할 일이 유지되는가
- [ ] 다른 기기(폰)에서 같은 계정으로 로그인하면 같은 할 일이 보이는가
- [ ] 로그아웃 후 메인 화면에 접근하면 로그인 화면으로 이동하는가

---

## 문제 해결 (자주 나오는 오류)

| 오류 | 원인 | 해결 |
|------|------|------|
| `Invalid API key` | `.env.local` 값이 잘못됨 | Supabase Settings → API Keys → Publishable key 다시 복사 |
| 로그인 후 리다이렉트 안 됨 | Supabase Redirect URL 미설정 | Authentication → URL Configuration 확인 |
| `relation "tasks" does not exist` | 테이블 생성 MCP 명령 미실행 | Step 4 다시 실행 |
| Vercel 배포 실패 | 환경변수 누락 | Vercel → Settings → Environment Variables 확인 |
| MCP 연결 오류 | Personal Access Token 오류 | Supabase 프로필 → Access Tokens → 토큰 재발급 |
