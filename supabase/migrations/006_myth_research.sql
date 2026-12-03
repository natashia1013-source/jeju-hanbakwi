-- 006_myth_research.sql — 신화 이야기에 권역·출처·유의점 칸 더하기
-- 005_myth.sql 다음에 실행합니다. (여러 번 실행해도 안전)
-- 데이터는 seed_myth_research.sql 로 넣습니다(1차 자료 정리 문서의 장소 이야기 · 신 · 스토리 라인 패키지).
--
-- area(권역): 탐색 화면의 지역 칩. 1차 자료 정리 문서의 다섯 권역을 그대로 씁니다.
--   제주시(원도심·용담·화북) · 동부(조천·구좌·성산·표선) · 서부(애월·한림·한경) · 서귀포(중문·안덕·대정·서귀·남원) · 한라산
--   특정 장소가 없는 이야기(본풀이 등)는 null = "섬 전체".
-- sources: 이 이야기를 정리할 때 본 자료 [{ "title": "...", "url": "..." 또는 null }]. 화면에 출처로 보여 줍니다.
-- caution: 화면 카드에 짧게 붙이는 유의점(방문 예절 · 출처 논란 · 가족 여행 주의 등). 없으면 null.

alter table public.myth_stories add column if not exists area    text;
alter table public.myth_stories add column if not exists sources jsonb not null default '[]';
alter table public.myth_stories add column if not exists caution text;

-- 정해진 권역 말고 다른 글자가 들어가지 않게 막습니다(여러 번 실행해도 안전하게 지우고 다시 만듭니다).
alter table public.myth_stories drop constraint if exists myth_stories_area_check;
alter table public.myth_stories
  add constraint myth_stories_area_check check (area in ('제주시', '동부', '서부', '서귀포', '한라산'));

create index if not exists myth_stories_area_idx on public.myth_stories (area);

notify pgrst, 'reload schema';
