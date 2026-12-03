// 제주 신화 여행 화면(/myth)의 글(문구)과, 패키지·신의 모양, 화면에서 쓰는 순수 함수.
// 패키지·신 데이터는 서버가 DB 에서 꺼내 줍니다(GET /myth/packages · /myth/gods, lib/api.ts 가 부름).
// 실제 판매 상품이 아니며 가격·일정은 예시입니다(DB 데이터: supabase/seed_myth.sql).

export type MythStop = { time: string; place: string; story: string };
export type MythDay = { day: number; title: string; stops: MythStop[] };
export type MythPackage = {
  id: string;
  title: string;
  myth: string;
  nights: number;
  price: number;
  summary: string;
  season?: string;
  days: MythDay[];
};
/** id 는 서버의 myth_gods.id 이고, 신 그림 파일 이름(god-<id>.jpg)에도 씁니다. */
export type MythGod = { id: string; name: string; role: string; story: string; places: string[] };

export const MYTH_COPY = {
  badge: "학습용 샘플 화면",
  // 첫 화면 제목. 스크롤하면 한 줄씩 나타나고, 마무리에서 같은 문장을 다시 말합니다.
  heroLines: ["일만팔천 신이 사는 섬,", "신화를 따라", "걷는 제주"],
  heroBody: "섬을 빚은 거인 여신부터 바람을 몰고 오는 바다의 여신까지.\n이야기가 시작된 자리로 찾아가는 여행을 골라 보세요.",
  heroCta: "신화 여행 둘러보기",
  packagesTitle: "어떤 신화 속으로\n들어가 볼까요?",
  statement: "일만팔천 신의 이야기,\n이제는 걸어서 만나요",
  godsTitle: "제주를 지키는 신들",
  godsBody: "제주에는 마을마다 신당이 있고, 신의 내력을 노래하는 본풀이가 전해집니다.",
  storiesTitle: "제주에 전해지는\n신화와 전설",
  storiesBody: "신의 내력을 노래하는 본풀이부터 바위와 폭포에 얽힌 전설까지. 카드를 펼쳐 이야기를 읽어 보세요.",
  storiesNotice:
    "이야기는 지역N문화 · 지방문화원 자료(『제주신화집 2』·『제주전설집 2』) · 나무위키 등을 읽고 수업용으로 짧게 요약했습니다. 판본마다 내용이 조금씩 다르고, 카드마다 출처를 적었습니다. 사진은 위키미디어 공용의 CC0 · 퍼블릭 도메인 사진이며, 아직 사진이 없는 곳은 사진 자리로 둡니다.",
  placesTitle: "신화가 깃든 자리",
  placesBody: "패키지에서 들르는 장소들입니다. 이야기가 시작된 곳을 직접 걸어 봅니다.",
  stepsTitle: "여행은 이렇게 흘러가요",
  darkTitle: "음력 2월,\n영등할망을 맞으러",
  darkBody: "바람의 여신이 머무는 보름 동안, 바닷가 마을은 굿과 함께 한 해의 풍요를 빕니다.\n이 시기에만 떠나는 여행입니다.",
  closingCta: "처음부터 다시 고르기",
  notice: "이 화면은 수업용 예시입니다. 상품·가격·일정은 실제로 판매하지 않습니다.",
};

export type MythPlace = { place: string; story: string; myth: string };

/** 모든 패키지의 들르는 장소를 처음 나온 순서대로, 겹치지 않게 모읍니다(장소 카드 줄에 씀). */
export function mythPlaces(packages: MythPackage[]): MythPlace[] {
  const seen = new Set<string>();
  const places: MythPlace[] = [];
  for (const pkg of packages) {
    for (const day of pkg.days) {
      for (const stop of day.stops) {
        if (seen.has(stop.place)) continue;
        seen.add(stop.place);
        places.push({ place: stop.place, story: stop.story, myth: pkg.myth });
      }
    }
  }
  return places;
}

export const MYTH_STEPS = [
  { title: "신화 고르기", body: "마음이 가는 이야기를 하나 고릅니다." },
  { title: "이야기 듣기", body: "출발 전, 그 신의 본풀이를 짧게 읽어 봅니다." },
  { title: "그 자리 걷기", body: "이야기가 시작된 장소를 하루에 한두 곳씩 천천히 걷습니다." },
];

/** 389000 → "389,000원" */
export function formatWon(price: number): string {
  return `${Math.round(price).toLocaleString("ko-KR")}원`;
}

/** 0 → "당일", 2 → "2박 3일" */
export function periodLabel(nights: number): string {
  return nights <= 0 ? "당일" : `${nights}박 ${nights + 1}일`;
}

/** 일정 전체에 들르는 장소 수 */
export function countStops(pkg: MythPackage): number {
  return pkg.days.reduce((sum, d) => sum + d.stops.length, 0);
}

/** 마무리 구역에 흐리게 깔리는 이름들: 장소 이름 사이사이에 신 이름을 앞에서부터 하나씩 끼웁니다. 겹치는 이름은 한 번만. */
export function nameCloud(godNames: string[], placeNames: string[]): string[] {
  const names = placeNames.flatMap((place, i) => (godNames[i] ? [godNames[i], place] : [place]));
  return [...new Set(names)];
}
