# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/myth/stories` | - | 신화·전설 이야기 목록 (내 주제) |
| GET | `/myth/stories/{id}` | - | 이야기 하나 (없으면 404) |
| GET | `/admin/myth/stories` | 관리자 | 설화 목록·검색 |
| POST | `/admin/myth/stories` | 관리자 | 새 설화 등록 |
| PUT | `/admin/myth/stories/{id}` | 관리자 | 설화 내용 수정 |
| PATCH | `/admin/myth/stories/{id}/visibility` | 관리자 | 설화 숨김 또는 복원 |
| POST | `/admin/myth-ai/preview` | 관리자 | Gemini 설화 변경안 작성 |
| POST | `/admin/myth-ai/apply` | 관리자 | 확인한 변경안을 한 번에 저장 |
| GET | `/myth/packages` | - | 신화 여행 패키지 (예시 상품) |
| GET | `/myth/gods` | - | 제주를 지키는 신들 |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `page` | `1` | 쪽 번호(1부터) |
| `size` | `20` | 한 쪽 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20 }
```

### 신화 여행 (내 주제) — `/myth/...`

이야기·신은 1차 자료 정리(지역N문화 · 지방문화원 자료 · 나무위키를 읽고 직접 요약)를 바탕으로 합니다. 패키지는 그 문서의 스토리 라인 5개로 만든 **예시 상품**이라 가격·일정(시간대·동선)은 실제로 판매하거나 검토한 것이 아닙니다. 목록은 모두 화면에 보여 줄 순서로 옵니다.

#### MythStory (신화 이야기)

```json
{
  "id": "seolmundae",
  "title": "섬을 빚은 설문대할망",
  "kind": "전설",
  "hero": "설문대할망",
  "place": "제주돌문화공원",
  "region": "제주시",
  "area": "동부",
  "summary": "한 줄 요약",
  "story": "줄거리",
  "keywords": ["창조", "거인", "오름"],
  "public_title": "설문대할망",
  "image_url": "/myth/stories/seolmundae.jpg",
  "image_alt": "사진에 보이는 것",
  "image_credit": "Bernard Gagnon",
  "image_license": "CC0",
  "image_source_url": "https://commons.wikimedia.org/wiki/File:...",
  "sources": [ { "title": "나무위키 「설문대할망」", "url": "https://namu.wiki/w/..." }, { "title": "『제주신화집 2』(제주문화원, 2011)", "url": null } ],
  "caution": "출처 논란: 다른 여신 이야기가 붙었다는 주장이 있어요"
}
```

- `id` 는 숫자가 아니라 글자입니다(웹 주소·사진 파일 이름과 같음).
- `kind`: 본풀이 · 전설 · 민속신앙
- `place`, `region` 은 `null` 일 수 있습니다(특정 장소가 없는 본풀이). `region`: 제주시 · 서귀포시
- `area`(권역, 탐색 화면의 지역 칩): 제주시(원도심·용담·화북) · 동부(조천·구좌·성산·표선) · 서부(애월·한림·한경) · 서귀포(중문·안덕·대정·서귀·남원) · 한라산. 특정 장소가 없으면 `null`(화면에서는 "섬 전체").
- `sources`: 이야기를 정리할 때 본 자료 목록. `url` 이 없으면(책) `null`. 빈 목록일 수 있습니다.
- `caution`: 카드에 짧게 붙이는 유의점(본향당 방문 예절 · 출처 논란 · 가족 여행 주의 등). 없으면 `null`.
- `public_title` 은 공공데이터 "제주신화정보"에 실린 같은 이야기의 제목. 없으면 `null`.
- `image_url` 은 웹의 `public` 폴더 안 경로(`/myth/...`)나 http(s) 주소입니다. 앱은 상대 경로에 웹 주소를 앞에 붙입니다. `image_credit`·`image_license` 는 사진 아래에 보여 줍니다.

#### GET /myth/stories

관리자가 숨긴 설화는 공개 목록과 상세 조회에서 빠집니다. 상세 주소는 404를 반환합니다.

공개 탐색 화면은 `limit`(1~50)을 보내 커서 페이지를 요청합니다. 응답은 `{ items, total, next_cursor }`이며, 다음 요청에 같은 검색 조건과 함께 `next_cursor`를 `cursor`로 보냅니다. 마지막 페이지는 `next_cursor: null`을 반환합니다. 정렬은 `sort_order`, `id` 오름차순입니다. `cursor`만 지정하면 페이지 크기는 20입니다. 기존 전체 목록 호출은 `limit`과 `cursor`를 생략합니다. 탐색의 `area=섬 전체`는 권역이 없는 설화만 조회합니다. 신화 화면에서 `include_kind_counts=true`를 보내면 `kind_counts`에 공개 설화의 종류별 전체 개수를 받습니다.

쿼리(모두 선택): `kind`(본풀이 · 전설 · 민속신앙, 다른 값이면 `422`), `area`(위 다섯 권역, 다른 값이면 `422`), `q`(제목·주인공·장소·낱말에서 찾기, 띄어쓰기 무시, 50자까지)

```json
{ "items": [ MythStory, ... ], "total": 62 }
```

#### 관리자 설화 API

- AI 미리보기는 `{"instruction":"…"}`을 받아 `{summary, changes, ticket}`을 반환합니다. 미리보기에서 DB를 변경하지 않습니다. 적용에는 그대로 받은 `changes`와 `ticket`이 필요하며, 동일 관리자만 15분 안에 적용할 수 있습니다. 충돌은 409를 반환합니다.
- 새 설화는 검토할 수 있도록 숨김 상태로 등록됩니다. 중복 정리는 유지할 설화에 키워드와 출처를 합치고 중복 항목을 숨깁니다. 제목·종류별 정렬은 기존 표시 순서를 갱신합니다.
- 운영에서는 `007_myth_ai_apply.sql`을 적용하고 FastAPI의 Vercel 환경변수 `GEMINI_API_KEY`를 설정합니다. 기본 모델 ID는 `gemini-2.5-flash`입니다. Google은 이 ID의 요청을 `gemini-3.5-flash-lite`로 연결합니다. `GEMINI_MYTH_AI_MODEL`로 모델을 지정할 수 있습니다. Flutter의 공개 API 계약은 같습니다.

- 모든 요청에 구글 로그인 액세스 토큰을 `Authorization: Bearer <token>`으로 보냅니다. 서버의 `MYTH_ADMIN_USER_IDS`에 등록한 Supabase 사용자 UUID만 허용합니다. 로그인 오류는 401, 권한 부족은 403입니다.
- 운영 설정은 Supabase의 Authentication → Users에서 관리자 UUID를 찾아 서버 환경변수에 쉼표로 구분해 넣고, 로그인 리디렉션 허용 주소에 웹의 `/admin/myth`를 추가합니다.
- 목록과 검색은 `{ items, total, next_cursor }`를 반환합니다. `limit`으로 페이지 크기를 지정합니다(기본 20, 1~50). 첫 요청에는 `cursor`를 생략하고 다음 요청에는 같은 검색 조건과 함께 직전 응답의 `next_cursor`를 보냅니다. 마지막 페이지의 `next_cursor`는 `null`입니다. `total`은 현재 검색 조건에 맞는 전체 개수입니다.
- `kind`, `area`, `q`(최대 50자), `visibility=all|visible|hidden`(기본 `all`)을 함께 사용할 수 있습니다. 검색은 제목·인물·장소·키워드·식별자·요약·본문에 적용합니다. 정렬은 `sort_order`, `id` 오름차순입니다. 잘못된 커서는 422를 반환합니다.
- 관리자 항목은 공개 설화 필드에 `sort_order`(작을수록 먼저 표시)와 `hidden`을 더합니다. POST는 `id`와 설화 내용을 받아 공개 상태로 등록하고 201을 반환합니다. 식별자는 영문 소문자·숫자·하이픈으로 지정하며 중복은 409입니다.
- PUT은 항목의 편집 내용을 받아 저장합니다. `id`와 공개 상태는 별도로 관리합니다. PATCH에 `{"hidden": true}` 또는 `{"hidden": false}`를 보내 공개 상태를 바꿉니다. 두 주소 모두 저장된 관리자 항목을 반환하며, 없는 식별자는 404입니다.
- 운영 DB에 `006_myth_story_visibility.sql`을 적용한 뒤 서버를 배포합니다. 기존 설화는 공개 상태로 시작합니다. 패키지·신 소개·게임 장면과 AI 가이드의 검색 자료는 별도 콘텐츠입니다.

#### GET /myth/packages

```json
[
  {
    "id": "yeongdeung",
    "title": "바람의 여신 영등할망",
    "myth": "영등할망",
    "nights": 2,
    "price": 359000,
    "summary": "한 줄 소개",
    "season": "음력 2월 한정",
    "days": [
      { "day": 1, "title": "여신이 들어오는 포구", "stops": [ { "time": "오후", "place": "귀덕 복덕개", "story": "짧은 이야기" } ] }
    ]
  }
]
```

- `nights` 가 `0` 이면 당일. `season` 은 늘 떠날 수 있으면 `null`.
- 패키지 5개 = 1차 자료 정리의 스토리 라인 5개: 설문대할망의 섬 만들기 · 송당 신들의 가계도 · 바다의 여신들(음력 2월 한정) · 용과 백마 · 돼지고기 금기와 제주 음식.

#### GET /myth/gods

```json
[ { "id": "seolmundae", "name": "설문대할망", "role": "섬을 빚은 거인 여신", "story": "짧은 이야기", "places": ["제주돌문화공원", "한라산 영실"] } ]
```

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)

## 제주신화 가이드 챗봇

- `POST /agent/chat`은 구글 로그인에서 받은 `Authorization: Bearer` 토큰을 확인합니다. `messages`에 사용자·AI 발화(`role`, `text`)를 교대로 최대 9개, 발화당 2,000자까지 보내며 마지막은 사용자 질문입니다.
- 서버 키로 계정당 3회까지 질문할 수 있으며, 15초에 한 번 요청할 수 있습니다. 한도 소진 시 402이며 이후 요청에 본인 Gemini 키를 `X-Gemini-Key` 헤더로 보낼 수 있습니다. 키는 요청에만 사용합니다.
- 응답은 `{answer, cards, itinerary}`입니다. 카드는 `{kind, id, title, summary, url}`이고 일정은 `{day, spots}` 목록입니다.
- `GET /agent/chat/packages/{package_id}`는 공개 학습용 패키지 카드와 `theme`, `itinerary`를 돌려줍니다. 판매 가격은 제공하지 않으며, 등록되지 않은 ID는 404입니다.
