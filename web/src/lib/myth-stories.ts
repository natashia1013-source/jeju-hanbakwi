// 제주 신화·전설 이야기의 모양과, 화면에서 거르고 찾는 순수 함수.
//
// 데이터(20건)는 서버가 DB 에서 꺼내 줍니다(GET /myth/stories, lib/api.ts 가 부름).
//   DB 데이터: supabase/seed_myth.sql · 사진: web/public/myth/stories/ · 출처: docs/myth-stories.md
// 신화 내용은 "전해진다"는 말로만 적습니다. 판본마다 이야기가 조금씩 다릅니다.

export type MythKind = "본풀이" | "전설" | "민속신앙";

/** 권역(1차 자료 정리 문서의 다섯 권역). 서버 constants.MYTH_AREAS 와 같습니다. 특정 장소가 없는 이야기는 null. */
export const MYTH_AREAS = ["제주시", "동부", "서부", "서귀포", "한라산"] as const;
export type MythArea = (typeof MYTH_AREAS)[number];

/** 이야기를 정리할 때 본 자료. 책처럼 주소가 없으면 url 이 null */
export type MythSource = { title: string; url: string | null };

export type MythImage = {
  /** web/public 안 경로(예: /myth/stories/seolmundae.jpg). 사진이 없으면 빈 글자 */
  src: string;
  alt: string;
  credit: string;
  /** CC0 · 퍼블릭 도메인 */
  license: string;
  /** 사진 원본 설명 쪽 주소. 없으면 null */
  sourceUrl: string | null;
};

export type MythStory = {
  id: string;
  title: string;
  kind: MythKind;
  /** 이야기의 주인공(신·사람) */
  hero: string;
  /** 이야기가 깃든 장소. 특정 장소가 없는 본풀이는 null */
  place: string | null;
  region: "제주시" | "서귀포시" | null;
  /** 권역(탐색 화면의 지역 칩). 특정 장소가 없으면 null = 섬 전체 */
  area: MythArea | null;
  sources: MythSource[];
  /** 카드에 짧게 붙이는 유의점(방문 예절 · 출처 논란 등). 없으면 null */
  caution: string | null;
  summary: string;
  story: string;
  keywords: string[];
  /** 공공데이터 "제주신화정보"에 실린 같은 이야기의 자료 제목. 없으면 null */
  publicTitle: string | null;
  image: MythImage;
};

export const MYTH_KINDS: MythKind[] = ["본풀이", "전설", "민속신앙"];

/** 종류(본풀이·전설·민속신앙)로 거릅니다. "전체"면 모두 돌려줍니다. */
export function storiesByKind(stories: MythStory[], kind: MythKind | "전체"): MythStory[] {
  return kind === "전체" ? stories : stories.filter((s) => s.kind === kind);
}

/** 제목·주인공·장소·낱말에 검색어가 들어 있는 이야기만 남깁니다(띄어쓰기·대소문자 무시). */
export function searchStories(stories: MythStory[], query: string): MythStory[] {
  const q = query.replace(/\s+/g, "").toLowerCase();
  if (!q) return stories;
  return stories.filter((s) =>
    [s.title, s.hero, s.place ?? "", ...s.keywords].some((t) => t.replace(/\s+/g, "").toLowerCase().includes(q)),
  );
}

/** id 로 이야기 하나를 찾습니다. 없으면 undefined. */
export function findStory(stories: MythStory[], id: string): MythStory | undefined {
  return stories.find((s) => s.id === id);
}
