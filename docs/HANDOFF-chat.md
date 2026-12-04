# 이어받기 — 제주신화 가이드 챗봇 (웹 → 앱)

> 다른 AI가 이 작업을 이어받기 위한 인수인계 문서. 그대로 읽고 "바로 할 다음 일"부터 진행.

## 전체 로드맵 (기업 과제)
1. **웹에서 Gemini API로 챗봇 만들기** — ✅ **구현·커밋 완료.** 배포·구글 로그인 확인만 남음.
2. **1)이 되면 앱(Flutter)에도 같은 기능 추가** — ⏳ **아직 안 함.**
3. **로그인·사용량 제한·무분별한 API 호출 막기** — 초기 **무료 3회**, 이후 **사용자 본인 API 키 입력**.
   - 웹: ✅ 이미 구현됨(무료 3회·15초 간격 제한·본인 키 경로·로그인 게이트).
   - 앱: ⏳ 2)를 하면서 같이 이식해야 함.

## 목표
Gemini API로 "제주신화 가이드" 챗봇. 신화·등장인물·관광지·학습용 패키지를 **서버 검색 도구**로 조회해 답변 + 결과 카드 + 자유 일정 생성. 구글 로그인 사용자별 무료 3회, 소진 후 본인 Gemini 키 사용.

## 현재 상태 (2026-12-03 커밋 기준)
- 웹 챗봇 **구현 + 커밋 완료.** 커밋 `96235d8`, 24개 파일.
- **브랜치:** `natashia1013-source/chat-guide-handoff-notes` — **로컬에만 있고 아직 푸시 안 함.**
- **작업 위치(중요):** 챗봇 코드는 메인 체크아웃이 아니라 **git worktree** 에 있음
  - 작업 worktree: `C:\Users\user\orca\workspaces\jeju-hanbakwi\stingaree` (챗봇 코드·브랜치 여기)
  - 메인 worktree: `C:\work\jeju\jeju-hanbakwi` (브랜치 `my-jeju`, 챗봇 코드 없음, 같은 `.git` 공유)
  - 작업은 orca 폴더에서 한다.

## 자동 검사 — 전부 통과 (재확인함)
- 서버 `pytest` 211건 / 웹 `vitest` 143건 / `eslint` / `tsc --noEmit` / `next build` 모두 통과.
- 서버 테스트는 **Python 3.13** 에 pytest 설치됨 → `cd api && py -3.13 -m pytest -q`. (전역 Python 3.15엔 pytest 없음.) 웹은 `cd web && npm test`.

## 로컬 실측 — 서버 파이프라인 실제 동작 확인함
로컬 Docker DB(이미 떠 있음: `docker compose -f dev/docker-compose.yml ps`)에 데이터 존재 — 관광지 68·설화 62·패키지 5.
실제 Gemini(`gemini-3.1-flash-lite`)로 `/agent/chat` 호출 성공:
- 단일 질문(설문대할망) → 답변 + 신화 카드(출처 URL) + 관광지 일정(`/spots/...`) — 약 18.6초(초기 503 재시도 포함)
- 후속 질문 → 앞 맥락 이어 학습용 패키지 2개 비교, 가격 "미등록·학습용" 표시, 패키지 상세 링크 — 약 6.4초
- 인증(`local-dev-token`)·무료 3회 소진 시 402 확인.

### 로컬에서 챗봇 서버 돌리는 법 (중요 함정 포함)
- **8000·3000 포트엔 이미 "챗봇 코드 없는 옛 서버"가 떠 있음** → 새 서버는 8001 등 다른 포트로 띄울 것.
- API 기동(orca 폴더의 api 디렉터리에서):
  ```
  SUPABASE_URL=http://localhost:54321 SUPABASE_SERVICE_ROLE_KEY=local.dev.key ALLOWED_ORIGINS=http://localhost:3000 py -3.13 -m uvicorn main:app --port 8001
  ```
- `api/.env` 에는 `GEMINI_API_KEY` 만 있음(Supabase 설정 없음) → 로컬 DB 주소는 위처럼 환경변수로 넘긴다. **`.env` 파일은 건드리지 말 것.**
- **로컬 인증 스텁:** `dev/nginx.conf` 가 `Authorization: Bearer local-dev-token` 이면 가짜 사용자(`00000000-...-0001`)를 돌려줌. curl/httpx 테스트는 이 토큰 사용.
- 무료 3회 소진돼 402 나오면 `X-Gemini-Key` 헤더에 유효한 Gemini 키를 넣어 본인 키 경로로 테스트.

## 남은 일 (우선순위 순)

### A. 웹 배포 + 구글 로그인 (로드맵 1 마무리)
1. **브랜치 푸시** — `chat-guide-handoff-notes` 아직 원격에 없음. (배포는 지금까지 `my-jeju` 기반 → 합치는 방식 결정 필요)
2. **운영 Supabase에 `supabase/migrations/005_chat_usage.sql` 적용** — `chat_usage` 테이블 + `reserve_chat_request` 함수. **안 하면 운영에서 챗봇이 막힘.** (운영 DB 변경 → 사용자 확인 후 진행)
3. **운영 서버 환경변수** — Vercel API 프로젝트에 `GEMINI_API_KEY`(새 키 권장), `GEMINI_CHAT_MODEL=gemini-3.1-flash-lite`. 긴 키는 Vercel 대시보드로, 반영은 redeploy. (상세: 메모리 "배포 API Vercel 특이사항")
4. **Vercel 배포**(웹·서버) 후 동작 확인.
5. **구글 로그인은 사용자(사장님)가 직접** — AI가 대신 로그인/비밀번호 입력 금지. 배포본에서 사용자가 로그인하면 그때 **브라우저 대화 화면**까지 함께 확인. (로컬에선 `/guide` 가 로그인 게이트라 대화 UI를 못 띄움 — 아래 참고)

### B. 앱(Flutter)에 챗봇 이식 (로드맵 2 + 앱쪽 3)
- 웹 구조를 앱 계층에 맞춰 옮긴다: `screens/`(화면) → `controllers/`(상태) → `api/api_client.dart`(서버).
- 서버는 그대로 재사용(`/agent/chat`, `/agent/chat/packages/{id}`). 앱은 서버 주소만 부른다.
- 포함할 것(웹과 동일): 대화 화면, 추천 질문, 결과 카드(신화·관광지·패키지), 자유 일정, 패키지 상세, **무료 3회 제한 안내·본인 Gemini 키 입력**(설정 화면), 로딩·결과 없음·오류 상태.
- 앱 로그인은 기존 구글 로그인(`app/lib/auth/auth_service.dart`) 토큰을 `Authorization: Bearer` 로 보낸다.
- 테스트: `flutter analyze` 0건, `flutter test` 통과. 컨트롤러·순수 함수(`format.dart`)로 로직을 빼서 화면 없이 테스트.
- 기존 앱 신화/설화 화면 이식 패턴(커밋 `fddc62d`, `654ec88`, `8682034`)을 참고.

### C. 사용량 제한/키 정책 (로드맵 3) — 이미 된 부분 + 확인
- 서버 `reserve_chat_request`(005 마이그레이션)가 무료 3회·15초 간격을 **서버에서** 검증(화면 값 안 믿음). 본인 키(`X-Gemini-Key`)는 무료 한도와 무관하게 그 요청에만 사용.
- 앱에도 같은 UX(한도 안내 → 본인 키 입력)를 B에서 붙이면 됨. 서버 로직은 추가 작업 없음.

## 보안·주의
- 이전에 채팅으로 키가 공유된 적 있음 → 그 키는 폐기하고 **새 Gemini 키**를 `api/.env`(로컬)·Vercel(운영)에 직접 넣기. 키를 채팅·코드·커밋·테스트에 쓰지 말 것.
- `.env`, `.env.local`, `env.json` 은 git 에 올리지 않음. 새 변수는 `*.example` 에 이름만 추가.
- 비밀 키는 `api/.env` 에만. `NEXT_PUBLIC_` 변수에 비밀 값 금지.

## 프로젝트 규칙(요약, 상세 `AGENTS.md`)
- 화면(web/app)은 데이터를 반드시 `api/`(FastAPI) 주소로만 얻는다. 화면에서 Supabase·Gemini 직접 호출 금지.
- 서버 층: `routers/`(받아 넘기기) → `services/`(일) → `repo.py`(DB). 로그인 필요한 주소는 `Depends(get_current_user/get_active_user)` 로 확인한 `user.id` 만 사용.
- 일정엔 DB에 있는 관광지만. AI가 지어낸 장소·가격은 버린다.
- 기능 하나씩. 서버 기능과 화면은 따로. 기능마다 단위 테스트 → 로컬 실행 → 화면 확인 후에만 커밋/푸시.
- 커밋 메시지 한국어 한 줄 `feat: 무엇 (확인한 것)`. `docs/CHECKLIST.md` 갱신. 확인 못 한 것은 ✅ 로 적지 않음(⏳ + 이유).
- 서버 변경 후 `pytest`, 웹 변경 후 `lint`/`tsc`/`test`/`build`, 앱 변경 후 `flutter analyze`/`flutter test` 통과 확인.

## 핵심 파일
- 서버: `api/routers/chat.py`, `api/services/chat.py`(Gemini 호출·도구 왕복·JSON 조립), `api/services/chat_catalog.py`(검색 도구·패키지), `api/chat_schemas.py`, `api/data/chat_catalog.json`, `api/repo.py`(`reserve_chat_request`), `supabase/migrations/005_chat_usage.sql`, `docs/api.md`
- 웹: `web/src/app/guide/layout.tsx`(대화 화면·로그인 게이트), `web/src/app/guide/packages/[id]/page.tsx`, `web/src/hooks/useChat.ts`, `web/src/components/ChatResults.tsx`, `web/src/lib/chat.ts`, `web/src/lib/api.ts`, `web/src/lib/brand.ts`, `web/src/components/Header.tsx`
- 앱(이식 대상): `app/lib/screens/`, `app/lib/controllers/`, `app/lib/api/api_client.dart`, `app/lib/brand.dart`, `app/lib/auth/auth_service.dart`

## 바로 할 다음 일
사용자와 먼저 **A(웹 배포 + 구글 로그인)** 를 마무리한다. 순서: 브랜치 푸시 → 운영 Supabase 005 적용(확인 후) → 서버 env → Vercel 배포 → 사용자가 직접 구글 로그인으로 브라우저 대화 확인. 그다음 **B(앱 이식)** 로 넘어간다. 운영 DB·배포를 건드리기 전에는 반드시 사용자 확인을 받는다.
