# 제주섬 설화 이야기 — 신화와 전설이 깃든 장소를 따라 걷는 제주

## 목차

1. [소개](#1-소개)  2. [화면](#2-화면)  3. [주소(웹·서버·영상·포트폴리오·QR)](#3-주소웹서버영상포트폴리오qr)
4. [구조 그림](#4-구조-그림)  5. [내가 바꾼 것](#5-내가-바꾼-것)  6. [배운 점](#6-배운-점)  7. [출처](#7-출처)
8. [다시 열었을 때 실행하는 튜토리얼 · 간편 시작/종료](#8-다시-열었을-때-실행하는-튜토리얼--간편-시작종료)
9. [개인정보 동의 · 앱 스토어 배포 안내](#9-개인정보-동의--앱-스토어-배포-안내)

---

## 1. 소개

제주 곳곳에 전해지는 **신화·전설·민속신앙(설화 62편, 제주의 신 8명)**을 먼저 읽고, 이야기가 깃든 장소와 테마별 여행 코스(패키지 5개)를 둘러보며 **AI 가이드(제주신화 가이드)**와 여행을 계획하는 학습용 웹·앱 서비스입니다.

- **기획 배경**: 제주 설화를 읽은 뒤 관련 장소를 따로 찾아야 하는 번거로움을 줄이고, 이야기가 여행의 출발점이 되도록 구성했습니다.
- **멀티 플랫폼**: 웹(Next.js)과 앱(Flutter)이 **하나의 서버(FastAPI)와 DB(Supabase PostgreSQL)**를 공유합니다.
- **학습용 안내**: 화면의 여행 상품·가격·일정은 수업용 예시입니다.

## 2. 화면

| 화면 | 경로 / 탭 | 주요 내용 |
|---|---|---|
| 신화 여행 (시작 화면) | 웹 `/myth` · 앱 신화 탭 | 설문대할망 첫 화면, 테마별 패키지 5개 비교, 제주의 신 8명, 설화 62편 종류별 필터, 음력 2월 영등할망 시즌 코스 |
| 지역별 설화 탐색 | 웹 `/explore` · 앱 탐색 탭 | 제주 5개 권역·섬 전체 필터, 키워드 검색, 설화·장소 상세 보기(본문·유의점·출처) |
| 홈 | 웹 `/home` · 앱 홈 탭 | 낮바다에서 밤바다로 이어지는 배경, 권역 칩, 신화 여행 진입 배너 |
| AI 가이드 | 웹 `/guide` · 앱 AI 가이드 | 제주 설화·관광지·패키지 질문, 구글 로그인 전 개인정보 동의 · 무료 3회 · 내 Gemini API 키 지원 |
| 개인정보 처리방침 | 웹 `/privacy` · 앱 동의 창 | 개인정보 처리방침 및 수집·이용 동의서 전문 열람 |
| 다국어 전환 | 웹 헤더 | 한국어·영어·일본어·중국어·스페인어 5개 언어 지원 |

<p align="center">
  <img src="web/public/myth/hero.jpg" alt="제주섬 설화 이야기 첫 화면 삽화 — 설문대할망 (AI 생성 그림)" width="46%">
  <img src="web/public/myth/season-yeongdeunggut.jpg" alt="음력 2월 영등할망 계절 코스 삽화 (AI 생성 그림)" width="46%">
</p>

## 3. 주소(웹·서버·영상·포트폴리오·QR)

> 저장소는 **공개(Public)** 상태입니다. 파일은 [portfolio/](portfolio/README.md) 폴더에 모아 두었습니다.

| 항목 | 주소 / 파일 | 비고 |
|---|---|---|
| 웹 (Next.js) | <https://jeju-hanbakwi-dusky.vercel.app> | 첫 접속 시 `/myth`로 이동 |
| 앱 (Flutter 웹) | <https://jeju-hanbakwi-app.vercel.app> | 웹과 같은 서버·DB 연결 |
| 서버 (FastAPI) | <https://jeju-hanbakwi-api-beta.vercel.app/docs> | 상태 확인 `/health` |
| 웹 배포 URL QR 코드 | [portfolio/qr_web.png](portfolio/qr_web.png) | 휴대폰 카메라로 스캔해 웹 바로 열기 |
| 포트폴리오 (PPTX) | [portfolio/제주섬 설화 이야기 포트폴리오.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%ED%8F%AC%ED%8A%B8%ED%8F%B4%EB%A6%AC%EC%98%A4.pptx) | 13장 · 2.65MB |
| 기능 소개 영상 (MP4) | [portfolio/제주섬 설화 이야기 기능 소개 영상.mp4](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%EA%B8%B0%EB%8A%A5%20%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81.mp4) | 8.82MB · GitHub에서 `View raw`로 재생 |
| 기능 소개 발표자료 (PPTX) | [portfolio/제주섬 설화 이야기 기능 소개 영상.pptx](portfolio/%EC%A0%9C%EC%A3%BC%EC%84%AC%20%EC%84%A4%ED%99%94%20%EC%9D%B4%EC%95%BC%EA%B8%B0%20%EA%B8%B0%EB%8A%A5%20%EC%86%8C%EA%B0%9C%20%EC%98%81%EC%83%81.pptx) | 10장 · 2.89MB |
| GitHub 저장소 | <https://github.com/natashia1013-source/jeju-hanbakwi> | 공개(Public) |

<img src="portfolio/qr_web.png" alt="제주섬 설화 이야기 웹 배포 URL QR 코드" width="180">

## 4. 구조 그림

```text
[web  Next.js] ─┐                          ┌─ Supabase PostgreSQL
                ├─→ [api  FastAPI] ────────┤   (myth_stories · myth_gods · myth_packages · spots · chat_quota)
[app  Flutter] ─┘    (routers → services   └─ Google Gemini (제주신화 AI 가이드)
                      → repo.py)
       └─ 구글 로그인만 Supabase Auth 직접 사용 → 토큰을 서버에서 검증
```

| 폴더 | 내용 |
|---|---|
| `web/` | 웹 화면 (Next.js, Tailwind CSS, TypeScript) |
| `app/` | 앱 화면 (Flutter — Android · iOS · Web) |
| `api/` | 서버 (FastAPI, 설화·관광지·AI 가이드 API, pytest) |
| `supabase/` | DB 테이블 마이그레이션 및 설화 시드 SQL |
| `portfolio/` | 포트폴리오 PPTX, 기능 소개 영상 MP4·PPTX, 웹 배포 QR 코드 |
| `docs/` | 설계·API·디자인·개인정보·스토어 배포·체크리스트·출처 문서 |

## 5. 내가 바꾼 것

수업용 샘플 「제주 한 바퀴」(`step-2`)를 바탕으로 **「제주섬 설화 이야기」** 주제에 맞춰 데이터·디자인·기능을 직접 확장했습니다.

- **주제·브랜드·다국어**: 서비스 이름과 문구를 「제주섬 설화 이야기」로 바꾸고, 첫 접속 경로를 신화 여행(`/myth`)으로 연결했으며 웹에 5개 언어 전환을 추가했습니다.
- **설화 DB·API 구축**: `003`·`004` 마이그레이션과 시드 SQL로 설화 62편(`myth_stories`), 제주의 신 8명(`myth_gods`), 테마별 패키지 5개(`myth_packages`)를 DB에 적재하고 `/myth/stories`·`/myth/gods`·`/myth/packages` 조회 API를 구현했습니다.
- **시각 디자인 및 삽화**: 낮바다(`#BFE3F5`)에서 밤바다(`#050C22`)로 이어지는 팔레트와 잿빛 바다 헤더를 웹·앱에 공통 적용하고, 신화·장소별 AI 생성 그림 53장을 반영했습니다.
- **Flutter 앱 이식**: 웹의 홈·지역별 설화 탐색·신화 여행 9구역과 설화 상세 화면을 Flutter 앱으로 이식했습니다.
- **제주신화 AI 가이드**: 설화·관광지·패키지를 안내하는 챗봇(`/guide`, `/agent/chat`)을 웹과 앱에 통합하고, 구글 로그인 3회 무료 한도와 개인 Gemini 키 입력을 지원했습니다.
- **개인정보 동의 · 스토어 배포 준비**: 구글 로그인 전 개인정보 처리방침·수집·이용 필수 동의 절차(웹 `/privacy`·`/guide`, 앱 동의 다이얼로그)와 Flutter 스토어 배포 설정·튜토리얼을 추가했습니다.
- **배포 및 검증**: Supabase + Vercel(웹·앱·서버)에 운영 배포하고 서버 `pytest` 23건, 웹 테스트 88건, Flutter 테스트 185건 통과를 확인했습니다.

## 6. 배운 점

- **계층 분리의 효과**: 화면이 DB나 외부 AI를 직접 부르지 않고 `routers → services → repo.py` 서버 계층을 거치도록 지키니, Next.js 웹과 Flutter 앱 두 클라이언트를 같은 API로 일관되게 확장할 수 있었습니다.
- **공공데이터 가공과 출처 관리**: 공공데이터(제주신화정보)의 목록만으로는 서비스 화면을 채우기 어려워 권역·줄거리·유의점·출처 구조를 직접 설계하고, 저작권 기준에 맞춰 공개 라이선스 사진과 AI 생성 표기를 분리해 관리하는 방법을 익혔습니다.
- **운영 배포와 실측 확인**: 로컬에서 잘 되더라도 운영 환경에서는 CORS 허용 주소, Supabase RLS·마이그레이션 적용, 모바일 폭(375~390px) UI 대비까지 실제로 확인해야 안정적으로 동작한다는 점을 체감했습니다.

## 7. 출처

- **공공데이터**: 제주특별자치도_제주신화정보 (공공데이터포털 [15058603](https://www.data.go.kr/data/15058603/openapi.do), 이용허락범위 제한 없음) — 제목 참고, 줄거리는 학습용 요약 샘플
- **사진·삽화**:
  - 위키미디어 공용 CC0·퍼블릭 도메인 사진 ([docs/myth-stories.md](docs/myth-stories.md), [docs/photo-credits.md](docs/photo-credits.md))
  - 설화·신·장소 AI 생성 그림 53장 (화면 카드에 "AI 생성 그림" 표기, [docs/myth-illustrations.md](docs/myth-illustrations.md))
- **기반 프로젝트**: 수업용 샘플 「제주 한 바퀴」 ([lsy3709/jeju-hanbakwi](https://github.com/lsy3709/jeju-hanbakwi))
- **외부 서비스 (무료 등급)**: Supabase · Vercel · Google Gemini

---

## 8. 다시 열었을 때 실행하는 튜토리얼 · 간편 시작/종료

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
- 개별 테스트: `cd api; .\.venv\Scripts\pytest` / `cd web; npm run lint; npx tsc --noEmit; npm test; npm run build` / `cd app; flutter analyze; flutter test`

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
| [신화 데이터·사진 출처](docs/myth-stories.md) | 공공데이터 활용 기준과 [사진 출처](docs/photo-credits.md) |
