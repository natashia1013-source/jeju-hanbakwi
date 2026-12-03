-- 005_myth.sql — 기존 신화 여행 화면의 테이블
-- Supabase 대시보드 > SQL Editor 에서 001·002 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 seed_myth.sql 로 넣습니다.
--
-- id 를 숫자 대신 글자(예: 'seolmundae')로 둔 까닭: 화면 주소(/myth 의 카드)와 사진 파일 이름이 이미 이 글자를 씁니다.
-- sort_order 는 화면에 보여 줄 순서입니다. 글자 id 로는 순서를 정할 수 없어서 따로 둡니다.

-- 1) 신화·전설 이야기 ---------------------------------------------------------
create table if not exists public.myth_stories (
  id                text primary key,
  sort_order        int  not null default 0,
  title             text not null,
  kind              text not null check (kind in ('본풀이', '전설', '민속신앙')),
  hero              text not null,                     -- 이야기의 주인공(신·사람)
  place             text,                              -- 이야기가 깃든 장소. 특정 장소가 없는 본풀이는 null
  region            text check (region in ('제주시', '서귀포시')),
  summary           text not null default '',
  story             text not null default '',
  keywords          text[] not null default '{}',
  public_title      text,                              -- 공공데이터 "제주신화정보"의 같은 이야기 제목. 없으면 null
  image_url         text,                              -- 웹의 public 폴더 안 경로(예: /myth/stories/seolmundae.jpg)
  image_alt         text not null default '',
  image_credit      text,                              -- 사진 저작자
  image_license     text,                              -- CC0 · 퍼블릭 도메인
  image_source_url  text                               -- 사진 원본 설명 쪽 주소
);

create index if not exists myth_stories_kind_idx on public.myth_stories (kind);

-- 2) 신화 여행 패키지 ---------------------------------------------------------
-- 날짜별 일정(days)은 늘 패키지와 함께 읽고 따로 찾지 않으므로 표를 나누지 않고 jsonb 한 칸에 담습니다.
create table if not exists public.myth_packages (
  id          text primary key,
  sort_order  int  not null default 0,
  title       text not null,
  myth        text not null,                           -- 따라가는 신화(신 이름)
  nights      int  not null default 0 check (nights >= 0),
  price       int  not null check (price >= 0),        -- 예시 가격(원). 실제 판매 상품이 아닙니다
  summary     text not null default '',
  season      text,                                    -- 예: '음력 2월 한정'. 늘 떠날 수 있으면 null
  days        jsonb not null default '[]'              -- [{ day, title, stops: [{ time, place, story }] }]
);

-- 3) 제주를 지키는 신들 --------------------------------------------------------
create table if not exists public.myth_gods (
  id          text primary key,
  sort_order  int  not null default 0,
  name        text not null,
  role        text not null default '',
  story       text not null default '',
  places      text[] not null default '{}'
);

-- 4) 보안 (001 과 같은 방식) -----------------------------------------------------
-- 웹·앱의 공개 키로는 읽지 못하고, 비밀 키를 가진 우리 서버만 읽습니다.
alter table public.myth_stories  enable row level security;
alter table public.myth_packages enable row level security;
alter table public.myth_gods     enable row level security;

revoke all on public.myth_stories, public.myth_packages, public.myth_gods from anon, authenticated;
grant  all on public.myth_stories, public.myth_packages, public.myth_gods to service_role;

-- 새 테이블을 PostgREST(서버가 DB 를 부르는 길목)가 바로 알아보게 합니다.
notify pgrst, 'reload schema';
