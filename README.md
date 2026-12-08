# 제주섬 설화 이야기 — 신화와 전설이 깃든 장소를 따라 걷는 제주

## 목차

1. [소개](#1-소개)  2. [화면](#2-화면)  3. [제출물 — 영상 · 포트폴리오 · 배포 주소 · QR](#3-제출물--영상--포트폴리오--배포-주소--qr)
4. [구조 그림 · 폴더 구성 · 지키는 규칙](#4-구조-그림--폴더-구성--지키는-규칙)  5. [내가 바꾼 것](#5-내가-바꾼-것)  6. [배운 점](#6-배운-점)
7. [출처 · 쓰는 외부 서비스](#7-출처--쓰는-외부-서비스)  8. [로컬 실행 · 구글 로그인 켜기 · 주제 커스텀 위치](#8-로컬-실행--구글-로그인-켜기--주제-커스텀-위치)
9. [개인정보 동의 · 앱 스토어 배포 안내](#9-개인정보-동의--앱-스토어-배포-안내)  10. [문서](#문서)

---

## 1. 소개

제주 곳곳에 전해지는 **신화·전설·민속신앙(설화 62편, 63곳 인터랙티브 체험, 제주의 신 8명)**을 먼저 읽고, 이야기가 깃든 장소를 따라 **신화 여행 코스를 직접 짜거나 AI 가이드에게 추천받아 마이페이지에 저장·수정·설화 카드 순서별 해설**로 듣는 멀티 플랫폼 웹·앱 서비스입니다.

- **기획 배경**: 제주 설화를 읽은 뒤 관련 장소를 따로 찾아야 하는 번거로움을 줄이고, **이야기가 여행의 출발점이 되도록** 웹과 앱 전체를 재구성했습니다.
- **멀티 플랫폼**: 웹(Next.js)과 앱(Flutter)이 **하나의 서버(FastAPI)와 DB(Supabase PostgreSQL)**를 공유하며, **한국어·영어·일본어·중국어·스페인어 5개 언어**를 모두 지원합니다.
- **학습용 안내**: 화면의 여행 상품·가격·일정은 수업용 예시이며, 기반 샘플([lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi))을 확장해 제작했습니다.

## 2. 화면

| 화면 | 경로 / 탭 | 주요 내용 |
|---|---|---|
| 신화 여행 (첫 접속 화면) | 웹 `/` → `/myth` · 앱 신화 탭 | 반응형 16:9 설문대할망 인트로 히어로, 스크롤 연동 가로 레일 추천 코스(설화 주인공 일러스트 배너), 나만의 신화 여정 코스 빌더(`서막→전개→절정→여운` · 63곳 팔레트 · 오른쪽 핸드폰 일정표 미리보기), 제주의 신 8명, 설화 62편 종류별 필터, 음력 2월 영등할망 시즌 코스 |
| 홈 (지역별 설화) | 웹 `/explore` (헤더 로고 클릭) · 앱 홈/탐색 | 제주 5개 권역·섬 전체 필터, 키워드 검색, 설화 62편 상세 보기(본문·유의점·출처), **설화 찜(북마크)** |
| 탐색 (밤바다 63곳 설화 체험) | 웹 `/myth-smash` | 밤바다 전용 테마(`#050C22`), **63곳 Canvas 2D 수묵담채 인터랙티브 설화 아카이브**(대표 3곳 전용 무대·59곳 맞춤 조작·해설 1곳·민감 설화 4곳 상징 보호 연출), Web Audio 사운드, 63핀 밤바다 지도, 10곳마다 보상 배지 6종 및 63곳 완주 「제주 설화 마스터」 명예의 전당 |
| AI 가이드 | 웹 `/guide` · 앱 AI 가이드 | DB 전체 설화 62편·패키지 5종·관광지 통합 검색, 찜한 설화(위치/내용별) 원클릭 추천 질문, 일차·`서막/전개/절정/여운`·시간대 카드 일정표 생성 및 **마이페이지에 코스 저장**, 구글 로그인(무료 3회)·개인 Gemini API 키 지원 |
| 마이페이지 | 웹 `/mypage` · 앱 마이페이지 | 구글 로그인 안내(개인정보 동의 포함), **내가 찜한 설화** 위치(권역)·내용(주제)별 자동 분류 및 AI 코스 추천 연동, 저장한 신화 여행 코스 **인라인 수정** 및 **이 코스대로 설명듣기**(코스 순서별 설화 카드 해설 모달 + 음성 TTS), 획득 배지 현황 |
| 관리 모드 | 웹 `/admin/myth` | 설화 등록·검색·수정·숨김/복원, AI 설화 어시스턴트 미리보기 및 승인 적용 |
| 개인정보 처리방침 | 웹 `/privacy` · 앱 동의 창 | 개인정보 처리방침 및 수집·이용 동의서 전문 열람 |
| 다국어 전환 | 웹 헤더 · 앱 상단 | 한국어·English·日本語·中文·Español 5개 언어 전체 UI 전환 |

<p align="center">
  <img src="web/public/myth/hero.jpg" alt="제주섬 설화 이야기 첫 화면 삽화 — 설문대할망 (AI 생성 그림)" width="46%">
  <img src="web/public/myth/season-yeongdeunggut.jpg" alt="음력 2월 영등할망 계절 코스 삽화 (AI 생성 그림)" width="46%">
</p>

## 3. 제출물 — 영상 · 포트폴리오 · 배포 주소 · QR

> 저장소는 **공개(Public)** 상태입니다. 파일은 [portfolio/](portfolio/README.md) 폴더에 모아 두었습니다.

| 항목 | 주소 / 파일 | 비고 |
|---|---|---|
| 웹 (Next.js) | <https://jeju-hanbakwi-dusky.vercel.app> | 첫 접속 시 `/myth`로 이동 |
| 앱 (Flutter 웹) | <https://jeju-hanbakwi-app.vercel.app> | 웹과 같은 서버·DB 연결 |
| 서버 (FastAPI) | <https://jeju-hanbakwi-api-beta.vercel.app/docs> | 상태 확인 `/health` |
| 웹 배포 URL QR 코드 | [portfolio/qr_web.png](portfolio/qr_web.png) | 휴대폰 카메라로 스캔해 웹 바로 열기 |
| 60초 소개 영상 (MP4) | [portfolio/제주섬 설화 이야기 60초 소개 영상.mp4](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%2060%EC%B4%88%20%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81.mp4) | 57.2초 · 20.32MB · GitHub에서 `View raw`로 재생 |
| 3분 발표용 PPT (PPTX) | [portfolio/제주섬 설화 이야기 3분 발표용 PPT.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%203%EB%B6%84%20%EB%B0%9C%ED%91%9C%EC%9A%A9%20PPT.pptx) | 10장 · 10.19MB · 낮→밤 디자인 컨셉 최종본 |
| 발표용 포트폴리오 (PPTX) | [portfolio/제주섬 설화 이야기 발표용 포트폴리오.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%EB%B0%9C%ED%91%9C%EC%9A%A9%20%ED%8F%AC%ED%8A%B8%ED%8F%B4%EB%A6%AC%EC%98%A4.pptx) | 25장 · 15.71MB · 전체 아키텍처·실측·DB·API |
| 이전 버전 자료 | [기능 소개 영상](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%EA%B8%B0%EB%8A%A5%20%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81.mp4) · [이전 포트폴리오](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%ED%8F%AC%ED%8A%B8%ED%8F%B4%EB%A6%AC%EC%98%A4.pptx) | 초기 제출본 보관 |
| GitHub 저장소 | <https://github.com/natashia1013-source/jeju-hanbakwi> | 공개(Public) |

<img src="portfolio/qr_web.png" alt="제주섬 설화 이야기 웹 배포 URL QR 코드" width="180">

## 4. 구조 그림 · 폴더 구성 · 지키는 규칙

```text
[web  Next.js] ─┐                          ┌─ Supabase (PostgreSQL · Google Auth)
                ├─→ [api  FastAPI] ────────┤   (myth_stories · myth_gods · myth_packages · spots · chat_quota)
[app  Flutter] ─┘    (routers → services   └─ Google Gemini (제주신화 AI 가이드 · 코스 추천 · 관리 AI)
                      → repo.py)
       └─ 구글 로그인만 Supabase Auth 직접 사용 → 액세스 토큰을 서버에서 검증
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind CSS, TypeScript, Canvas 2D 설화 체험, Vitest) |
| `app/` | 앱 화면 (Flutter — Android · iOS · Web, 5개 국어·찜·마이페이지·AI 코스 저장) |
| `api/` | 서버 (FastAPI, 설화·관광지·AI 가이드·관리 API, pytest) |
| `supabase/` | DB 테이블 마이그레이션(`001`~`007`) 및 설화 시드 SQL |
| `portfolio/` | 포트폴리오 PPTX, 기능 소개 영상 MP4·PPTX, 웹 배포 QR 코드 |
| `docs/` | 설계·API·디자인·개인정보·스토어 배포·체크리스트·출처 문서 |

### 지키는 규칙

1. 화면(`web`, `app`)은 DB·AI·외부 API를 직접 호출하지 않고 **반드시 서버(`api`)를 거칩니다.**
2. **로그인만 예외**입니다. 화면이 Supabase로 구글 로그인을 수행하고, 받은 액세스 토큰을 서버에 보내 검증받습니다.
3. **비밀 키는 `api/.env`(운영은 Vercel 환경 변수)에만** 두고 git에 올리지 않습니다. 사용자가 입력하는 **개인 Gemini API 키**는 본인 브라우저/기기 저장소에만 보관하며 요청 시에만 전달하고 서버는 저장·로깅하지 않습니다.
4. 공공데이터(제주신화정보)는 미리 가공해 권역·줄거리·유의점·출처 구조를 맞춰 DB에 적재합니다.

## 5. 내가 바꾼 것

수업용 샘플 「제주 한 바퀴」([lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi))를 바탕으로 **「제주섬 설화 이야기」** 주제에 맞춰 데이터·디자인·인터랙션·AI·앱까지 전면 확장했습니다.

- **주제·브랜드·5개 국어 다국어**: 서비스 이름과 내비게이션을 「제주섬 설화 이야기」 중심으로 재구성(첫 접속 `/` → `/myth`, 헤더 로고 → `/explore`)하고, **웹과 Flutter 앱 모두 5개 언어(한·영·일·중·스페인어)** 전체 UI 전환을 적용했습니다.
- **설화 DB·API·관리 모드**: `003`~`007` 마이그레이션과 시드 SQL로 설화 62편(`myth_stories`), 제주의 신 8명(`myth_gods`), 신화 패키지 5개(`myth_packages`)를 DB에 적재하고, 조회 API와 설화 등록·수정·숨김·AI 어시스턴트 승인 관리 화면(`/admin/myth`)을 구현했습니다.
- **신화 여행 코스 & 나만의 여정 빌더**: 반응형 16:9 설문대할망 인트로 히어로, 스크롤 연동 가로 레일 추천 코스(설화 주인공 일러스트 배너)와 `서막→전개→절정→여운` 4막 구조의 **나만의 신화 여정 코스 빌더**(63곳 팔레트 · 오른쪽 핸드폰 일정표 실시간 미리보기)를 제작했습니다.
- **탐색 — 밤바다 63곳 Canvas 2D 설화 체험(`/myth-smash`)**: 수묵담채 화풍의 63곳 인터랙티브 설화 무대(대표 3곳 전용 무대·59곳 맞춤 조작·해설 1곳·민감 설화 4곳 상징 보호 연출), Web Audio 절차적 사운드, 63핀 밤바다 지도, 10곳마다 보상 배지 6종 및 63곳 완주 「제주 설화 마스터」 명예의 전당을 구축했습니다.
- **제주신화 AI 가이드 & 코스 저장**: 서버가 DB 전체 설화 62편·패키지·관광지를 통합 검색해 답변하며, 찜한 설화를 위치/내용별로 골라 원클릭으로 질문하고 **신화 코스 빌더와 같은 카드 일정표(`itinerary`)**를 받아 **마이페이지에 저장**할 수 있도록 구현했습니다.
- **설화 찜 · 마이페이지 · 설화 카드 해설 투어**: 설화 찜(북마크)을 위치(권역)·내용(주제 5종)별로 자동 분류하고, 마이페이지(`/mypage`)에서 저장한 코스를 **인라인 수정**하거나 **이 코스대로 설명듣기**를 눌러 코스 순서별 설화 카드 해설과 브라우저 음성(TTS)을 들을 수 있게 했습니다.
- **디자인 통일 & Flutter 앱 동기화**: 전체 화면을 하늘색(`#CFDFEA`) 톤으로 통일(탐색 `/myth-smash`만 밤바다 `#050C22` 전용 테마)하고, AI 생성 삽화 53장을 반영했으며 Flutter 앱(`app/`)에도 5개 국어·하늘색 테마·설화 찜·마이페이지·AI 코스 저장·수정·해설을 동기화했습니다.
- **개인정보 동의 · 운영 배포 · 자동 테스트**: 구글 로그인 전 개인정보 처리방침·수집·이용 필수 동의 절차(웹 `/privacy`·`/guide`·`/mypage`, 앱 동의 창)를 적용하고 Supabase + Vercel(웹·앱·서버) 3곳에 운영 배포했으며, **서버 `pytest` 48건 · 웹 `vitest` 111건 · 앱 `flutter test` 189건** 통과를 확인했습니다.

## 6. 배운 점

- **계층 분리의 효과**: 화면이 DB나 외부 AI를 직접 부르지 않고 `routers → services → repo.py` 서버 계층을 거치도록 지키니, Next.js 웹과 Flutter 앱 두 클라이언트를 같은 API로 일관되게 확장할 수 있었습니다.
- **공공데이터 가공과 출처 관리**: 공공데이터(제주신화정보)의 목록만으로는 서비스 화면을 채우기 어려워 권역·줄거리·유의점·출처 구조를 직접 설계하고, 저작권 기준에 맞춰 공개 라이선스 사진과 AI 생성 표기를 분리해 관리하는 방법을 익혔습니다.
- **운영 배포와 실측 확인**: 로컬에서 잘 되더라도 운영 환경에서는 CORS 허용 주소, Supabase RLS·마이그레이션 적용, 모바일 폭(375~390px) UI 대비까지 실제로 확인해야 안정적으로 동작한다는 점을 체감했습니다.

## 7. 출처 · 쓰는 외부 서비스

- **공공데이터**: 제주특별자치도_제주신화정보 (공공데이터포털 [15058603](https://www.data.go.kr/data/15058603/openapi.do), 이용허락범위 제한 없음) — 제목 참고, 줄거리는 학습용 요약 샘플
- **사진·삽화**:
  - 위키미디어 공용 CC0·퍼블릭 도메인 사진 ([docs/myth-stories.md](docs/myth-stories.md), [docs/photo-credits.md](docs/photo-credits.md))
  - 설화·신·장소 AI 생성 그림 53장 (화면 카드에 "AI 생성 그림" 표기, [docs/myth-illustrations.md](docs/myth-illustrations.md))
- **기반 프로젝트**: 수업용 샘플 「제주 한 바퀴」 ([lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi))
- **쓰는 외부 서비스 (모두 무료 등급)**: Supabase (PostgreSQL · Google Auth) · Vercel (웹·앱·서버 배포) · Google Gemini (제주신화 AI 가이드 · 관리 AI) · 공공데이터포털 제주신화정보

---

## 8. 로컬 실행 · 구글 로그인 켜기 · 주제 커스텀 위치

준비물: **Node.js 22 이상** · **Python 3.12 이상** · **Flutter 3.35 이상** · **Supabase 프로젝트**
폴더는 `C:\work\jeju-hanbakwi` 처럼 **영문 경로**에 두세요.

### 1단계. 저장소 받기

```powershell
git clone https://github.com/natashia1013-source/jeju-hanbakwi.git
cd jeju-hanbakwi
git checkout my-jeju
```

### 2단계. DB 준비 (최초 1회)

Supabase 대시보드 > **SQL Editor** 에 아래 순서대로 실행합니다.
1. `supabase/migrations/001_init.sql` → `002_image_credit.sql` → `003_myth.sql` → `004_myth_research.sql` → `005_chat_usage.sql` → `006_myth_story_visibility.sql` → `007_myth_ai_apply.sql`
2. 관광지 샘플 `supabase/seed_step2.sql` + 제주 설화 `supabase/apply_myth_production.sql`

### 3단계. 환경 변수 복사 및 의존성 설치 (최초 1회)

```powershell
Copy-Item api\.env.example api\.env            # Supabase · Gemini 값 채우기
Copy-Item web\.env.local.example web\.env.local
Copy-Item app\env.example.json app\env.json

cd api; python -m venv .venv; .\.venv\Scripts\pip.exe install -r requirements-dev.txt; cd ..
cd web; npm install; cd ..
cd app; flutter pub get; cd ..
```

### 4단계. 간단히 시작 · 종료하는 명령어 (Windows PowerShell)

```powershell
# 서버(8000) + 웹(3000) 한 번에 시작
.\start-local.ps1

# 서버 + 웹 + Flutter 크롬 앱까지 함께 시작
.\start-local.ps1 -WithApp

# 실행 중인 로컬 서버 · 웹(· 앱) 한 번에 종료
.\stop-local.ps1
```

- 확인 주소: 웹 `http://localhost:3000` · 서버 API 문서 `http://localhost:8000/docs`
- 로그 위치: `.local-run/api.log`, `.local-run/web.log` (git 제외)
- 개별 테스트: `cd api; .\.venv\Scripts\pytest` (48건) / `cd web; npm run lint; npx tsc --noEmit; npm test; npm run build` (111건) / `cd app; flutter analyze; flutter test` (189건)

### 구글 로그인 켜기

자세한 화면별 순서는 [docs/deploy.md](docs/deploy.md)에 있습니다.

1. Google Cloud Console의 "Google 인증 플랫폼"에서 동의 화면과 OAuth 클라이언트(웹 애플리케이션)를 만들고, 승인된 리디렉션 URI에 `https://<프로젝트>.supabase.co/auth/v1/callback`을 등록합니다.
2. Supabase > Authentication > Sign In / Providers > Google을 켜고 클라이언트 ID와 비밀을 입력합니다.
3. Supabase > Authentication > URL Configuration의 Redirect URLs에 아래 주소를 추가합니다.
   - 웹: `http://localhost:3000/guide`, `http://localhost:3000/mypage` (운영 배포 주소의 `/guide`, `/mypage` 포함)
   - 앱: `com.goldmagnet.jejuhanbakwi://login-callback`
4. `web/.env.local`과 `app/env.json`에 Supabase URL과 공개 키(`anon`)를 채웁니다.

### 내 주제로 바꾼 핵심 위치 — 세 가지만

| 바꾼 영역 | 핵심 파일 |
|---|---|
| ① 설화 데이터 · 코스 | `supabase/migrations/003~007*.sql` · `supabase/apply_myth_production.sql` · `api/services/myth.py` · `web/src/lib/myth-package-builder.ts` · `web/src/lib/myth-smash-scenes.ts` |
| ② 브랜드 · 디자인 · 5개 국어 | `web/src/lib/brand.ts` · `web/src/app/globals.css` · `web/src/lib/i18n-ui.ts` · `web/src/lib/i18n-myth.ts` · `app/lib/brand.dart` · `app/lib/theme.dart` · `app/lib/i18n.dart` |
| ③ AI 가이드 · 코스 추천 | `api/services/chat.py` (시스템 프롬프트 · 일정표 생성) · `api/services/chat_catalog.py` (DB 62편 설화·패키지 통합 검색) · `api/services/myth_ai.py` |

---

## 9. 개인정보 동의 · 앱 스토어 배포 안내

- **개인정보 처리방침 · 수집·이용 동의서**: [docs/privacy.md](docs/privacy.md) · 웹 `/privacy` (구글 로그인 전 필수 동의 확인 적용)
- **Flutter 앱 스토어 배포 튜토리얼 (Google Play · App Store)**: [docs/store-deploy.md](docs/store-deploy.md) (가입 조건 · 비용 · AAB/IPA 업로드 조건 · 단계별 빌드 절차)

## 문서

| 문서 | 내용 |
|---|---|
| [제출물 안내](portfolio/README.md) | 포트폴리오 PPT · 기능 소개 영상 · 배포 주소 · QR 코드 |
| [개인정보 처리방침 · 동의서](docs/privacy.md) | 수집 항목 · 이용 목적 · 보유 기간 · 동의 절차 |
| [앱 스토어 배포 튜토리얼](docs/store-deploy.md) | Google Play · App Store 가입 조건 · 비용 · 업로드 절차 |
| [구조와 설계](docs/architecture.md) | 층 나누기, 설계 패턴, 자료 흐름, 테스트 전략 |
| [API 명세](docs/api.md) | 서버 주소와 응답 모양 (웹·앱 공용 약속) |
| [화면·디자인 기준](docs/design.md) | 디자인 토큰, 화면 구성 |
| [배포 안내](docs/deploy.md) | Supabase + Vercel 무료 등급 배포 순서 |
| [운영과 수정](docs/operations.md) | 운영 점검, 데이터 수정, 사고 대응 |
| [체크리스트](docs/CHECKLIST.md) | 기능별 테스트 · 실행 확인 기록 |
| [일차별 브랜치 안내](docs/steps.md) | 기반 수업 브랜치(`step-1`~) 사용 방법 |
| [코드 분석 기록](docs/code-analysis-2026-11-20.md) | 점검·수정·보류 기록 |
| [신화 삽화 안내](docs/myth-illustrations.md) | 설화·신·장소 AI 생성 그림 53장 목록 및 표기 기준 |
| [신화 데이터·사진 출처](docs/myth-stories.md) | 공공데이터 활용 기준과 [사진 출처](docs/photo-credits.md) |
