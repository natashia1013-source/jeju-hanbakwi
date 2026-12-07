import type { MythStory } from "./myth-stories";
import { MOTIFS, type Motif } from "./myth-smash-motifs";
import { SMASH_SCENES, type SmashStoryboard } from "./myth-smash-scenes";
import { SMASH_MISSIONS, type MissionStep } from "./myth-smash-missions";

export const STAGES = {
  yongduam: { name: "용 비늘 해안", tools: ["잔물결", "큰 파도"], tip: "파도를 보내세요. 큰 파도는 가까운 결정과 기둥까지 휩쓸어요.", weights: [1, 2, 1, 3, 2, 1] },
  "obaek-janggun": { name: "메아리 절벽", tools: ["바위 밀기", "메아리"], tip: "돌기둥을 밀면 옆 기둥과 부딪쳐 연쇄로 무너져요. 메아리는 더 멀리 이어져요.", weights: [1, 2, 2, 3, 2, 1] },
  biyangdo: { name: "바람이 놓친 섬", tools: ["옆바람", "큰 돌풍"], tip: "떠 있는 암반을 바람으로 밀어 마주 보는 암반에 부딪치게 하세요.", weights: [1, 3, 2, 2, 3, 1] },
} as const;

export type StageId = keyof typeof STAGES;
export type SmashStage = {
  name: string; tip: string; tools: readonly string[]; weights: readonly number[];
  terrain: Motif[1]; target: string; form?: Motif[2]; color?: string;
  scene?: (typeof SMASH_SCENES)[string];
  landmark?: StageId;
  mission?: readonly MissionStep[];
  storyboard?: SmashStoryboard;
};
export type SmashPlace = {
  id: string; name: string; storyIds: string[]; aliases?: string[];
  coordinates?: readonly [number, number]; stage?: StageId;
  note?: string; source?: { title: string; url: string };
};

// 용두암·비양도·삼성혈·혼인지는 OpenStreetMap, 영실은 명승 공개 좌표, 천지연폭포는 관광지 API 기준.
export const FEATURED_PLACES: SmashPlace[] = [
  { id: "yongduam", name: "용두암", storyIds: ["yongduam"], stage: "yongduam", aliases: ["용머리 바위", "용"], coordinates: [126.511988, 33.5160353], source: { title: "비짓제주 · 용두암", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500469" } },
  { id: "yeongsil", name: "한라산 영실", storyIds: ["obaek-janggun"], stage: "obaek-janggun", aliases: ["한라산 영실기암", "영실기암", "오백장군", "오백나한", "설문대할망"], coordinates: [126.480556, 33.340833], source: { title: "한국민속대백과사전 · 설문대할망", url: "https://folkency.nfm.go.kr/kr/topic/detail/5362" } },
  { id: "biyangdo-hallim", name: "비양도(한림)", storyIds: ["biyangdo"], stage: "biyangdo", aliases: ["비양봉", "한림 비양도", "해녀"], coordinates: [126.2274918, 33.4083089], source: { title: "비짓제주 · 비양도", url: "https://www.visitjeju.net/kr/detail/view?contentsid=CONT_000000000500267" } },
  { id: "samseonghyeol", name: "삼성혈", storyIds: ["samseonghyeol"], aliases: ["삼신인", "고을나", "양을나", "부을나"], coordinates: [126.5288519, 33.5043441] },
  { id: "honinji", name: "혼인지", storyIds: ["samseonghyeol"], aliases: ["삼신인", "세 공주", "벽랑국"], coordinates: [126.8942725, 33.4154993], note: "삼신인과 바다 건너온 세 공주가 혼례를 올렸다고 전해지는 연못입니다." },
  { id: "cheonjiyeon", name: "천지연폭포", storyIds: ["cheonjiyeon"], coordinates: [126.5544, 33.2469] },
  { id: "bokdeokgae", name: "귀덕 복덕개", storyIds: ["yeongdeung"], note: "영등할망이 제주에 들어온다고 전해지는 포구입니다." },
];

const SPLIT_PLACES: Record<string, string[]> = {
  seopseom: ["섶섬", "문필봉"],
  gogeunsan: ["고근산", "범섬"],
  gangjeong: ["강정 꿩 날아간 당", "새당"],
  yubanseok: ["유반석", "무반석"],
};

export function stageForPlace(place: SmashPlace): SmashStage | null {
  const scene = SMASH_SCENES[place.id];
  const mission = SMASH_MISSIONS[place.id];
  if (place.stage) {
    const terrain = { yongduam: "coast", "obaek-janggun": "cliff", biyangdo: "wind" } as const;
    const target = { yongduam: "용 비늘 결정과 현무암 기둥", "obaek-janggun": "오백장군을 닮은 돌기둥", biyangdo: "떠내려온 섬의 공중 암반" };
    return { ...STAGES[place.stage], terrain: terrain[place.stage], target: scene?.[0] ?? target[place.stage], scene, mission, landmark: place.stage };
  }
  const motif = MOTIFS[place.name] ?? MOTIFS[place.id] ?? place.storyIds.map((id) => MOTIFS[id]).find(Boolean);
  if (!motif) return null;
  const [target, terrain, form, color] = motif;
  const presets = { coast: STAGES.yongduam, cliff: STAGES["obaek-janggun"], wind: STAGES.biyangdo };
  const tips = {
    coast: "파도로 목표물을 깨세요. 큰 파도는 가까운 목표물까지 번져요.",
    cliff: "목표물을 밀면 이웃한 목표물과 부딪쳐 차례로 무너져요.",
    wind: "공중에 떠 있는 목표물을 바람으로 밀어 맞은편 목표물에 부딪치게 하세요.",
  };
  return { ...presets[terrain], name: place.name, tip: tips[terrain], target: scene?.[0] ?? target, terrain, form, color, scene, mission };
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s·ㆍ()]/g, "");
}

export function connectPlaces(stories: MythStory[]): SmashPlace[] {
  const places = FEATURED_PLACES.map((place) => ({ ...place, storyIds: [...place.storyIds] }));
  const byName = new Map(places.map((place) => [normalize(place.name), place]));
  for (const story of stories) {
    if (!story.place) continue;
    for (const rawName of SPLIT_PLACES[story.id] ?? [story.place]) {
      const name = rawName.trim();
      if (!name) continue;
      const existing = byName.get(normalize(name)) ?? places.find((place) =>
        place.storyIds.includes(story.id) && place.aliases?.some((alias) => normalize(alias) === normalize(name)));
      if (existing) {
        if (!existing.storyIds.includes(story.id)) existing.storyIds.push(story.id);
      } else {
        const place = { id: `place:${name}`, name, storyIds: [story.id] };
        byName.set(normalize(name), place);
        places.push(place);
      }
    }
  }
  return places;
}

export function searchPlaces(places: SmashPlace[], stories: MythStory[], query: string) {
  const terms = query.trim().split(/\s+/).filter(Boolean).map(normalize);
  const byId = new Map(stories.map((story) => [story.id, story]));
  return places.filter((place) => {
    const fields = [place.name, ...(place.aliases ?? [])];
    for (const id of place.storyIds) {
      const story = byId.get(id);
      if (story) fields.push(story.title, story.hero, ...story.keywords);
    }
    return terms.every((term) => fields.some((field) => normalize(field).includes(term)));
  });
}

export function smashScore(weights: readonly number[], destroyed: ReadonlySet<number>) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const earned = weights.reduce((sum, weight, index) => sum + (destroyed.has(index) ? weight : 0), 0);
  return total ? 100 * earned / total : 0;
}

