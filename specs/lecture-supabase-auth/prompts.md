# 수업 따라하기: Supabase Auth + DB + Vercel 배포

> 이 문서의 프롬프트를 **순서대로 복붙**하면 됩니다.
> Claude Code가 열려 있는 상태에서 진행하세요.

---

## 저번 수업을 못 따라오셨나요?

저번 수업(Todo 앱 구현)을 끝까지 완료하지 못하셨다면, 준비한 완성 코드를 내려받아 시작하세요.

Claude Code 화면 하단 입력창에 아래를 붙여넣고 Enter:

```
내 문서 폴더(~/Documents)에 ax-academy-1 폴더를 만들고,
https://github.com/jocoding-ax-partners/ax-academy-1.git 레포를 그 안에 클론한 다음,
npm 의존성을 설치하고 개발 서버를 실행해줘.
```

> Claude Code가 터미널 명령 실행 권한을 요청하면 **Allow** 클릭

브라우저에서 `http://localhost:3000` 을 열고 로그인 화면이 보이면 준비 완료!

---

## 사전 준비

### 1. Supabase 계정 및 프로젝트 생성

→ https://supabase.com (GitHub 로그인 추천)

1. **New Project** 클릭
2. 이름: `todo-app`, 비밀번호 설정, 지역: **Northeast Asia (Seoul)**
3. **Create new project** 클릭 후 약 1분 대기

### 2. Supabase MCP 설정

> **MCP란?** Claude가 Supabase와 직접 대화할 수 있게 해주는 연결 도구입니다.
> 한 번만 설정하면 Claude가 테이블 생성, 데이터 관리 등을 자동으로 처리합니다.

**2-1. Personal Access Token 발급**

Supabase 대시보드 → 우상단 프로필 아이콘 → **Access Tokens** → **Generate new token**
이름: `claude-code` 입력 후 생성 → 토큰 값 복사

**2-2. Claude Code에 MCP 설정 요청**

Claude Code 입력창에 아래를 붙여넣고 Enter (토큰 값을 실제 값으로 교체):

```
Supabase MCP를 설정해줘. 내 personal access token은 [여기에_토큰_붙여넣기]야.
프로젝트 루트에 .mcp.json 파일로 설정해줘.
```

**2-3. Claude Code 재시작**

> ⚠️ MCP 설정 후에는 **Claude Code를 완전히 종료(Cmd+Q)했다가 다시 열어야** 합니다.
> 재시작 후 입력창 위에 Supabase MCP 아이콘이 보이면 성공!

**2-4. 환경변수 파일 생성**

Supabase 대시보드 → **Settings** → **API Keys** 에서 두 값 복사:
- `Project URL`
- **Publishable key** (`sb_publishable_...`)

Claude Code 입력창에 아래를 붙여넣고 Enter:

```
.env.local 파일을 만들어줘:
NEXT_PUBLIC_SUPABASE_URL=https://[여기에_프로젝트ref_붙여넣기].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=[여기에_Publishable_key_붙여넣기]
```

> ⚠️ Project URL은 `https://` 로 시작하는 전체 주소입니다.
> 프로젝트 ref만 넣으면 안 됩니다.

### 3. Vercel 계정 만들기

→ https://vercel.com (GitHub 로그인 추천)

---

## Step 1 — 기능 명세 작성 `/speckit-specify`

> AI한테 "무엇을 만들지" 설명하는 단계입니다.
> 이 skill 하나로 AI가 spec 문서를 만들어줍니다.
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

> ⏳ 이 단계는 1~2분 걸립니다.

**완료 확인**: `specs/002-supabase-auth/plan.md` 파일이 생성되면 성공입니다.

---

## Step 3 — 태스크 목록 생성 `/speckit-tasks`

> 계획을 실제로 실행할 수 있는 작은 단위로 쪼개는 단계입니다.

```
/speckit-tasks
```

**완료 확인**: `specs/002-supabase-auth/tasks.md` 파일이 생성되면 성공입니다.

---

## Step 4 — 구현 `/speckit-implement`

> 태스크를 하나씩 실제 코드로 만드는 단계입니다.

```
/speckit-implement
```

> ⏳ 이 단계가 가장 오래 걸립니다 (30~60분).
> AI가 태스크를 하나씩 처리하는 동안 강사가 각 코드 변경 내용을 설명합니다.

**중간 체크포인트 1** — 로그인 화면에서 이메일/비밀번호 입력 후 회원가입이 되는지 확인
**중간 체크포인트 2** — 로그인 후 `/main`으로 이동하고 할 일이 보이는지 확인
**중간 체크포인트 3** — 다른 계정으로 로그인하면 할 일이 분리되는지 확인

---

## Step 5 — Google OAuth 설정 (수동)

> Google OAuth는 Google Cloud Console에서 직접 설정해야 합니다.
> 강사 화면을 보며 따라 하세요.

**5-1. Google Cloud Console 설정**

1. https://console.cloud.google.com → 새 프로젝트 생성
2. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
3. Application type: **Web application**
4. Authorized redirect URIs에 추가:
   ```
   https://[YOUR_PROJECT_REF].supabase.co/auth/v1/callback
   ```
5. Client ID와 Client Secret 복사

**5-2. Supabase에 Google 연결**

Supabase 대시보드 → **Authentication** → **Providers** → **Google** 활성화
→ Client ID와 Client Secret 입력 후 저장

---

## Step 6 — E2E & 회귀 테스트 `/speckit-implement`

> 실제 Supabase에 연결된 상태로 전체 사용자 흐름을 자동 검증합니다.
> 테스트가 끝나면 생성한 테스트 데이터를 자동으로 삭제합니다.

```
/speckit-implement
```

> ⏳ Playwright 설치 및 E2E 테스트 작성까지 약 10~20분 걸립니다.

**완료 확인**: `npm run test:regression` 실행 후 Vitest + Playwright 전체 통과 확인

---

## Step 7 — 커밋 `/speckit-git-commit`

> 완성된 코드를 Git에 저장합니다.

```
/speckit-git-commit
```

---

## Step 8 — Vercel 배포

> 전 세계에서 접속 가능한 URL을 만드는 단계입니다.

**8-1. GitHub에 코드 올리기**

```
/speckit-git-remote
```

**8-2. Vercel 배포**

1. https://vercel.com → **Add New Project**
2. GitHub 레포지토리 선택
3. **Environment Variables** 탭에서 두 값 입력:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Publishable key (`sb_publishable_...`)
4. **Deploy** 클릭

> ⏳ 약 2~3분 후 URL이 생성됩니다.

**8-3. Supabase에 배포 URL 등록**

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
| `relation "todos" does not exist` | 테이블 생성 MCP 명령 미실행 | Step 4 구현 중 MCP 태스크 재실행 |
| Vercel 배포 실패 | 환경변수 누락 | Vercel → Settings → Environment Variables 확인 |
| MCP 연결 오류 | Personal Access Token 오류 | Supabase 프로필 → Access Tokens → 토큰 재발급 |

---
---

# 다음 수업: 통계 화면 실시간 데이터 연결

> 지난 수업에서 만든 로그인·클라우드 저장 기능 위에,
> 통계 화면을 실제 내 할 일 데이터로 채우는 작업입니다.
> 지금은 통계 화면의 숫자가 모두 샘플(하드코딩) 데이터입니다.

---

## Step 1 — 기능 명세 작성 `/speckit-specify`

```
/speckit-specify 통계 화면을 실제 사용자 할 일 데이터와 연결 — TasksProvider에 있는 실시간 tasks를 기반으로 완료율, 완료한 할 일 수, 카테고리별 진행률, 주간 완료 차트를 계산해 표시. 현재 하드코딩된 stats-data.ts 샘플 데이터를 실제 데이터로 교체.

추가로 아래 두 가지도 포함해줘:
- 활동 히트맵: 최근 20주 날짜별 완료 수를 색상 강도로 표시
- 연속 달성(streak): 오늘 포함해 며칠 연속으로 할 일을 완료했는지 표시

히트맵과 streak 계산을 위해 할 일이 "완료된 시점"을 DB에 기록해야 합니다.
```

**완료 확인**: `specs/003-stats-live-data/spec.md` 파일이 생성되면 성공입니다.

---

## Step 2 — 구현 계획 수립 `/speckit-plan`

```
/speckit-plan
```

> ⏳ 1~2분 걸립니다.

**완료 확인**: `specs/003-stats-live-data/plan.md` 파일이 생성되면 성공입니다.

**이 단계에서 AI가 결정하는 핵심 사항:**
- DB에 `completed_at` 컬럼 추가 (완료 시점 기록)
- 통계 계산은 DB 쿼리 없이 클라이언트 순수 함수로 처리
- 주간 차트는 `due(마감일)` 기준, 히트맵·streak은 `completed_at` 기준

---

## Step 3 — 태스크 목록 생성 `/speckit-tasks`

```
/speckit-tasks
```

**완료 확인**: `specs/003-stats-live-data/tasks.md` 파일이 생성되면 성공입니다.

---

## Step 4 — 구현 `/speckit-implement`

> TDD 원칙에 따라 테스트를 먼저 작성하고 구현합니다.
> AI가 순서대로 처리합니다:
> 1. DB 마이그레이션 (`completed_at` 컬럼 추가)
> 2. 타입 업데이트 (`Task.completedAt`)
> 3. 완료 토글 시 `completed_at` 저장
> 4. 통계 셀렉터 **테스트 먼저 작성** → 실패 확인 (Red)
> 5. 통계 셀렉터 구현 → 테스트 통과 (Green)
> 6. 통계 화면에 실제 데이터 연결

```
/speckit-implement
```

> ⏳ 20~40분 걸립니다.

**중간 체크포인트 1** — `npm test` 실행 후 `stats-selectors.test.ts` 포함 전체 통과 확인
**중간 체크포인트 2** — 개발 서버에서 통계 화면 열었을 때 "50%" 같은 실제 수치가 보이는지 확인

---

## Step 5 — E2E & 회귀 테스트 `/speckit-implement`

> 브라우저를 자동으로 조작해 전체 사용자 흐름을 검증합니다.
> "회원가입 → 할 일 추가 → 일부 완료 → 통계 화면에서 수치 확인"을 자동으로 실행합니다.

```
/speckit-implement E2E & 회귀 테스트
```

> ⏳ 10~20분 걸립니다.

**완료 확인**: 아래 명령 실행 후 Vitest + Playwright 전체 통과

```bash
npm run test:regression
```

**통과해야 할 항목:**

| 검증 항목 | 기대 결과 |
|---------|---------|
| 완료율 | 할 일 6개 중 3개 완료 → 50% 표시 |
| 완료한 할 일 수 | 3개 표시 |
| 연속 달성 | 오늘 완료 처리 후 1일 이상 표시 |
| 카테고리별 진행률 | 5개 카테고리 행 표시, 완료한 카테고리만 수치 있음 |
| 주간 차트 | 7개 요일 막대, 할 일 배정된 날짜에 수치 표시 |
| 활동 히트맵 | 140개 셀(7×20), 오늘 완료 후 해당 셀 점등 |

---

## Step 6 — 수동 검증

> 자동 테스트로 잡기 어려운 시각적 확인을 직접 눈으로 해봅니다.

개발 서버(`npm run dev`)를 켜고 브라우저에서 확인:

- [ ] 로그인 → 할 일 여러 개 추가 (다양한 카테고리로)
- [ ] 일부 할 일을 완료 처리
- [ ] 통계 화면 이동 → **완료율**, **완료 개수** 숫자가 실제 데이터와 일치하는가
- [ ] 카테고리별 진행률 막대가 실제 완료 수와 맞는가
- [ ] 주간 차트에서 오늘 요일 막대에 완료 수가 반영되는가
- [ ] 히트맵에서 오늘 셀에 활동 색상이 표시되는가
- [ ] 연속 달성 수치가 1일 이상 표시되는가

---

## Step 7 — 커밋 `/speckit-git-commit`

```
/speckit-git-commit
```

---

## 최종 확인

```bash
npm run test:regression
```

모든 테스트 통과 후 배포된 URL에서 아래를 확인하세요:

- [ ] 통계 화면의 완료율이 실제 내 할 일 기준으로 표시되는가
- [ ] 할 일을 완료 처리하면 통계 수치가 즉시 바뀌는가
- [ ] 히트맵에서 오늘 날짜 셀에 활동이 표시되는가
- [ ] 연속 달성이 매일 완료 시 누적되는가

---

## 문제 해결 (통계 화면 관련)

| 오류 | 원인 | 해결 |
|------|------|------|
| 통계 화면 수치가 0으로 고정 | `useTasks()` 연결 누락 | `StatsScreen.tsx`가 `useTasks()` 호출하는지 확인 |
| 히트맵·streak이 항상 0 | `completed_at` 컬럼 미생성 | Supabase MCP로 마이그레이션 재실행 |
| 완료 처리해도 `completedAt` 없음 | `toggleDone`에 저장 코드 누락 | `supabase-persistence.ts`의 `updateTask` 호출 확인 |
| streak이 오늘 완료했는데 0 | `TODAY_KEY` 고정값 사용 | streak/heatmap에 `new Date()` 실제 오늘 날짜 사용 확인 |
| E2E 테스트 timeout | 개발 서버 미실행 | `npm run dev` 먼저 실행 후 재시도 |
