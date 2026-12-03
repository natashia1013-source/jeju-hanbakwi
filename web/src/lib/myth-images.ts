// 신화 여행 화면의 그림 경로. 그림 파일은 web/public/myth/ 에 있습니다(프롬프트·목록은 docs/myth-image-prompts.md).
//
// 첫 화면 · 신 · 음력 2월 그림은 화면에 붙은 장식이라 여기서 경로를 정합니다.
// 패키지의 들르는 장소(장소 카드 · 휴대폰 화면)는 같은 장소의 이야기 그림을 같이 쓰도록 장소 이름 → 그림 표를 둡니다.
// 이야기 카드의 그림은 서버(DB 의 image_url)가 알려 줍니다.
// 표에 없는 장소는 null → 화면에서 "사진 자리"로 보입니다. 패키지에 새 장소를 넣으면 여기에 한 줄 더하세요.

const BASE = "/myth";

export const MYTH_HERO_IMAGE = `${BASE}/hero.jpg`;
export const MYTH_SEASON_IMAGE = `${BASE}/season-yeongdeunggut.jpg`;

/** 그림 아래·위에 적는 출처. 외부 AI 도구로 만든 그림이라 진짜 사진으로 오해하지 않게 표시합니다. */
export const AI_IMAGE_CREDIT = "AI 생성 그림";

/** 신 id(서버의 myth_gods.id) → 그림 */
export function godImage(godId: string): string {
  return `${BASE}/god-${godId}.jpg`;
}

const story = (id: string) => `${BASE}/stories/${id}.jpg`;

/** 패키지 일정의 장소 이름(서버의 days[].stops[].place) → 그림 */
const PLACE_IMAGES: Record<string, string> = {
  "한라산 영실": story("obaek-janggun"),
  "고근산·범섬": story("gogeunsan"),
  산방산: story("sanbangsan"),
  마라도: story("marado"),
  "두럭산(김녕 앞바다)": story("dureoksan"),
  성산일출봉: story("deunggyeongdol"),
  송당리: story("songdang"),
  "덕천리 본향당": story("deokcheon"),
  "김녕리 궤": story("gimnyeong-gwe"),
  김녕리: story("gimnyeong-gwe"),
  "와흘리 본향당": story("wahul"),
  토산리: story("tosan"),
  우도: story("yeongdeung"),
  "용궁올레(신천·신풍)": story("yonggung-olle"),
  "용연(용담동)": story("yongyeon"),
  용두암: story("yongduam"),
  "말머리(용담동)": story("malmeori"),
  "군산(안덕 창천)": story("gunsan"),
  "흑돼지 식사": `${BASE}/places/heukdwaeji.jpg`,
  "상귀리 황다리궤당(애월)": story("hwangdari"),
  "강정 새당": story("gangjeong"),
};

/** 장소 이름에 맞는 그림. 없으면 null(사진 자리) */
export function placeImage(place: string): string | null {
  return PLACE_IMAGES[place] ?? null;
}
