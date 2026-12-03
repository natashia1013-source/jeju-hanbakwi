// 테스트에서만 쓰는 작은 신화 데이터. (진짜 데이터는 서버 DB: supabase/seed_myth.sql)
// 화면 코드는 이 파일을 쓰지 않습니다.
import type { MythPackage } from "./myth-packages";
import type { MythStory } from "./myth-stories";

function story(id: string, title: string, kind: MythStory["kind"], hero: string, place: string | null, keywords: string[]): MythStory {
  return {
    id,
    title,
    kind,
    hero,
    place,
    region: place ? "제주시" : null,
    area: place ? "제주시" : null,
    sources: [],
    caution: null,
    summary: `${title} 요약`,
    story: `${title} 줄거리`,
    keywords,
    publicTitle: null,
    image: { src: `/myth/stories/${id}.jpg`, alt: "사진 설명", credit: "찍은 사람", license: "CC0", sourceUrl: null },
  };
}

export const TEST_STORIES: MythStory[] = [
  story("seolmundae", "섬을 빚은 설문대할망", "전설", "설문대할망", "제주돌문화공원", ["창조", "거인"]),
  story("obaek-janggun", "설문대할망과 오백장군", "전설", "오백장군", "한라산 영실기암", ["어머니", "바위"]),
  story("samseong", "탐라를 연 삼성신화", "본풀이", "고·양·부 삼신인", "삼성혈", ["탐라"]),
  story("yeongdeung", "바람의 여신 영등할망", "민속신앙", "영등할망", "칠머리당", ["바람", "해녀"]),
  story("chogong", "초공본풀이", "본풀이", "자지명왕아기씨", null, ["무조신"]),
];

export const TEST_PACKAGES: MythPackage[] = [
  {
    id: "seolmundae",
    title: "설문대할망 창조 신화 길",
    myth: "설문대할망",
    nights: 1,
    price: 389000,
    summary: "요약",
    days: [
      { day: 1, title: "첫날", stops: [{ time: "오후", place: "제주돌문화공원", story: "공원 이야기" }] },
      {
        day: 2,
        title: "둘째 날",
        stops: [
          { time: "오전", place: "한라산 영실", story: "영실 이야기" },
          { time: "오후", place: "산방산", story: "산방산 이야기" },
        ],
      },
    ],
  },
  {
    id: "samseong",
    title: "탐라 개국 신화 여행",
    myth: "고·양·부 삼신인",
    nights: 0,
    price: 219000,
    summary: "요약",
    season: "음력 2월 한정",
    days: [
      {
        day: 1,
        title: "첫날",
        stops: [
          { time: "오후", place: "삼성혈", story: "삼성혈 이야기" },
          { time: "저녁", place: "제주돌문화공원", story: "두 번 나온 장소" },
        ],
      },
    ],
  },
];
