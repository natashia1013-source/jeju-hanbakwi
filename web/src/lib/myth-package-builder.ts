"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { ChatReply } from "./chat";
import { ALL_STAGE_LIST, getStageMeta } from "./myth-game/registry";
import type { MythRegion } from "./myth-game/types";
import { godImage } from "./myth-images";
import type { MythPackage } from "./myth-packages";

export type CompanionType = "혼자" | "가족·아이와" | "연인" | "친구" | "부모님";
export type TimeSlot = "오전" | "점심" | "오후" | "노을" | "밤";
export type StoryChapter = "서막" | "전개" | "절정" | "여운";

export type BuilderStop = {
  id: string;
  placeId?: string;
  place: string;
  region: string;
  time: TimeSlot;
  chapter: StoryChapter;
  story: string;
  viewpoint: string;
  imageSrc?: string;
};

export type BuilderDay = {
  day: number;
  title: string;
  stops: BuilderStop[];
};

export type CustomMythPackage = {
  id: string;
  title: string;
  theme: string;
  heroName: string;
  heroImage: string;
  storyArc: string;
  nights: number;
  companion: CompanionType;
  days: BuilderDay[];
  savedAt?: string;
};

export type StarterTemplate = {
  id: string;
  title: string;
  myth: string;
  heroName: string;
  heroImage: string;
  storyArc: string;
  nights: number;
  summary: string;
  recommendedFor: CompanionType;
  season?: string;
  highlights: readonly string[];
  days: readonly BuilderDay[];
};

export const COMPANION_TYPES: readonly CompanionType[] = ["혼자", "가족·아이와", "연인", "친구", "부모님"];
export const TIME_SLOTS: readonly TimeSlot[] = ["오전", "점심", "오후", "노을", "밤"];
export const STORY_CHAPTERS: readonly StoryChapter[] = ["서막", "전개", "절정", "여운"];

export function getStoryImageForPlace(placeId?: string): string | undefined {
  if (!placeId) return undefined;
  const meta = getStageMeta(placeId);
  if (!meta) return undefined;
  return `/myth/stories/${meta.storyId}.jpg`;
}

export function resolveCourseHero(
  mythText: string,
  fallbackPlaceId?: string,
  preferredName?: string,
): {
  heroName: string;
  heroImage: string;
} {
  if (/설문대|오백장군/.test(mythText)) return { heroName: "설문대할망", heroImage: godImage("seolmundae") };
  if (/삼신인|삼성혈|탐라/.test(mythText)) return { heroName: "고·양·부 삼신인", heroImage: godImage("samseong") };
  if (/영등/.test(mythText)) return { heroName: "영등할망", heroImage: godImage("yeongdeung") };
  if (/금백주|송당|소천국/.test(mythText)) return { heroName: "금백주할망", heroImage: godImage("baekjuddo") };
  if (/궤눼깃|김녕/.test(mythText)) return { heroName: "궤눼깃도", heroImage: godImage("gwenegitdo") };
  if (/일뤠|토산/.test(mythText)) return { heroName: "일뤠할망", heroImage: godImage("ilrwe") };
  if (/자청비/.test(mythText)) return { heroName: "자청비", heroImage: godImage("jacheongbi") };
  if (/바람웃또|서귀본향/.test(mythText)) return { heroName: "바람웃또", heroImage: godImage("barameutto") };
  if (/산방덕|산방산/.test(mythText)) return { heroName: "산방덕이", heroImage: "/myth/stories/sanbangdeok.jpg" };
  if (/용과\s*백마|용연/.test(mythText)) return { heroName: "용과 백마", heroImage: "/myth/stories/yongyeon.jpg" };
  if (/돼지고기|제주의\s*여신/.test(mythText)) return { heroName: "제주의 여신들", heroImage: godImage("baekjuddo") };
  const baseName = (preferredName ?? mythText).split("·")[0]?.trim();
  return {
    heroName: baseName || "제주 설화 주인공",
    heroImage: getStoryImageForPlace(fallbackPlaceId) ?? godImage("seolmundae"),
  };
}

function makeStop(
  placeId: string,
  time: TimeSlot,
  chapter: StoryChapter,
  viewpoint?: string,
): BuilderStop {
  const meta = getStageMeta(placeId);
  return {
    id: `${placeId}-${time}`,
    placeId,
    place: meta?.placeName ?? placeId,
    region: meta?.region ?? "제주시",
    time,
    chapter,
    story: meta?.storyContext ?? "제주에 전해지는 설화가 깃든 자리입니다.",
    viewpoint: viewpoint ?? meta?.endingLines[0] ?? "현장 풍경 속에서 설화의 장면을 떠올려 보세요.",
    imageSrc: getStoryImageForPlace(placeId),
  };
}

/** 하나의 설화 이야기 흐름(서막→전개→절정→여운)으로 따라 걷는 추천 스토리 코스 4종 */
export const STARTER_TEMPLATES: readonly StarterTemplate[] = [
  {
    id: "tpl-seolmundae",
    title: "설문대할망, 섬을 빚은 거인의 발자취",
    myth: "설문대할망 · 오백장군",
    heroName: "설문대할망",
    heroImage: godImage("seolmundae"),
    storyArc: "흙을 빚어 오름을 세우고 → 밤 등잔을 밝히고 → 한라산에 누워 → 호수에 잠기기까지",
    nights: 2,
    summary: "제주를 만든 거인 여신의 이야기를 기승전결로 따라가며 오름·분화구·기암의 풍경을 한 편의 신화로 만나는 코스입니다.",
    recommendedFor: "가족·아이와",
    highlights: ["서막 · 흙 한 줌이 오름이 되다", "전개 · 등경돌 불빛과 영실 기암", "여운 · 고근산과 물장오리"],
    days: [
      {
        day: 1,
        title: "서막 — 흙 한 줌으로 섬을 빚다",
        stops: [
          makeStop("place:제주돌문화공원", "오전", "서막", "거인의 시선과 사람의 시선을 겹쳐 보며 오름 능선을 바라보세요."),
          makeStop("place:송당리", "오후", "전개", "제주 신들의 본향 송당 들판에서 갈라진 밭고랑의 이야기를 떠올려 보세요."),
          makeStop("place:성산일출봉", "노을", "절정", "분화구 아흔아홉 봉우리 사이 등경돌 위에 등잔을 올리던 밤을 그려 보세요."),
        ],
      },
      {
        day: 2,
        title: "전개 — 한라산 영실과 산정호수의 전설",
        stops: [
          makeStop("yeongsil", "오전", "절정", "숲 위로 늘어선 기암 열을 보며 형들과 떨어져 서쪽으로 향한 막내를 떠올려 보세요."),
          makeStop("place:물장오리", "오후", "여운", "바다보다 깊었다는 산정호수 이야기를 들으며 숲길을 천천히 걸어 보세요."),
        ],
      },
      {
        day: 3,
        title: "여운 — 한라산을 베고 누운 거인의 풍경",
        stops: [
          makeStop("place:고근산", "오전", "전개", "둘레 700m 굼부리 너머 서귀포 바다와 범섬까지 이어지는 시야를 감상하세요."),
          makeStop("place:범섬", "오후", "여운", "법환 포구에서 범섬 절벽의 해식동굴 두 개를 찾아 할망의 발자국을 기억해 보세요."),
        ],
      },
    ],
  },
  {
    id: "tpl-tamna",
    title: "탐라의 시작, 세 신인이 연 첫 길",
    myth: "고·양·부 삼신인 · 용두암",
    heroName: "고·양·부 삼신인",
    heroImage: godImage("samseong"),
    storyArc: "땅에서 솟아(삼성혈) → 활로 터를 잡고(삼사석) → 혼례를 올리고(혼인지) → 밤바다 용을 만나다",
    nights: 1,
    summary: "제주 사람의 시원이 된 삼신인의 탄생부터 혼례, 그리고 제주시 해안의 백마·용 전설까지 시간 순으로 걷는 이야기 여행입니다.",
    recommendedFor: "부모님",
    highlights: ["서막 · 모흥혈 세 구멍", "전개 · 화살이 꽂힌 삼사석", "절정 · 혼인지와 용두암 노을"],
    days: [
      {
        day: 1,
        title: "서막과 전개 — 세 신인의 탄생과 도읍 터",
        stops: [
          makeStop("samseonghyeol", "오전", "서막", "고목 숲 아래 비·눈이 고이지 않는다는 세 혈을 조용히 살펴보세요."),
          makeStop("place:삼사석", "점심", "전개", "화살이 꽂혔다는 지름 55cm 현무암 두 돌 앞에서 거처를 정하던 순간을 떠올려 보세요."),
          makeStop("place:용연(용담동)", "오후", "전개", "구름다리 아래 푸른 소에서 가뭄에 단비를 부르던 이레 기우제를 기억해 보세요."),
          makeStop("yongduam", "노을", "절정", "수면 높이에서 용머리 측면 윤곽을 바라보며 백마의 세 울음을 떠올려 보세요."),
        ],
      },
      {
        day: 2,
        title: "여운 — 바다 건너온 인연의 못",
        stops: [
          makeStop("honinji", "오전", "절정", "온평 해안에서 내륙 못까지 이어진 길 위에서 세 쌍의 혼례 이야기를 읽어 보세요."),
          makeStop("place:조천 연북정", "오후", "여운", "정자 기둥 사이로 북쪽 바다 수평선을 바라보며 소식을 기다리던 마음을 느껴 보세요."),
        ],
      },
    ],
  },
  {
    id: "tpl-yeongdeung",
    title: "영등할망과 서쪽 바다 바람길",
    myth: "영등할망 · 비양도 · 차귀도",
    heroName: "영등할망",
    heroImage: godImage("yeongdeung"),
    storyArc: "초하루 첫 바람(복덕개) → 멈춘 섬(비양도) → 무사 귀환(수원리) → 서쪽 끝 막내(차귀도)",
    nights: 1,
    season: "음력 2월 추천",
    summary: "바람의 신 영등할망이 찾아드는 한림 포구에서 시작해, 떠내려오다 멈춘 비양도와 서쪽 끝 차귀도까지 바다 설화를 따라 걷습니다.",
    recommendedFor: "연인",
    highlights: ["서막 · 영등 첫 도착지 복덕개", "절정 · 협재에서 바라본 비양도", "여운 · 수월봉과 차귀도 노을"],
    days: [
      {
        day: 1,
        title: "서막과 절정 — 한림 포구와 멈춰 선 섬",
        stops: [
          makeStop("bokdeokgae", "오전", "서막", "서쪽으로 열린 포구 입구에서 음력 2월 초하루 첫 바람을 맞이하던 장면을 그려 보세요."),
          makeStop("biyangdo-hallim", "오후", "절정", "협재 해안에서 비양봉을 바라보며 섬은 멈추고 파도만 흐르는 대비를 느껴 보세요."),
          makeStop("place:수원리(한림)", "노을", "전개", "풍파를 뚫고 살아 돌아온 어부들의 약속을 떠올리며 해 질 녘 포구를 걸어 보세요."),
        ],
      },
      {
        day: 2,
        title: "여운 — 서쪽 끝 절벽과 막내 장군",
        stops: [
          makeStop("place:고산리 수월봉", "오전", "전개", "엉알 절벽 틈에서 솟는 녹고물과 남매의 애틋한 전설을 되새겨 보세요."),
          makeStop("place:차귀도", "오후", "여운", "형들과 떨어져 서쪽 바다를 홀로 지키는 막내 오백장군 바위를 바라보세요."),
        ],
      },
    ],
  },
  {
    id: "tpl-seogwipo",
    title: "산방산과 서귀포 폭포의 전설 하루 길",
    myth: "산방덕이 · 천지연 교룡 · 서불",
    heroName: "산방덕이",
    heroImage: "/myth/stories/sanbangdeok.jpg",
    storyArc: "하늘에서 던져진 산(산방산) → 용의 층리(용머리) → 교룡의 여의주(천지연) → 동쪽 출항(정방)",
    nights: 0,
    summary: "하루 동안 안덕에서 서귀포 해안까지, 산이 날아와 앉고 용이 솟아오르던 남쪽 제주의 전설을 하나의 서사로 엮어 걷습니다.",
    recommendedFor: "친구",
    highlights: ["서막 · 백록담에서 날아온 산방산", "전개 · 세 마디 끊긴 용머리해안", "여운 · 천지연과 정방폭포"],
    days: [
      {
        day: 1,
        title: "하루 서사 — 산과 바다, 폭포에 깃든 이야기",
        stops: [
          makeStop("place:산방산", "오전", "서막", "종 모양 조면암 산을 올려다보며 한라산 백록담에서 뽑혀 날아온 이야기를 떠올려 보세요."),
          makeStop("place:용머리해안", "점심", "전개", "파도에 씻기는 해안 지층에서 고종달이 세 번 끊었다는 전설의 자국을 찾아보세요."),
          makeStop("cheonjiyeon", "오후", "절정", "폭포 아래 깊은 소를 바라보며 교룡이 승천하고 순천에게 남긴 여의주를 상상해 보세요."),
          makeStop("place:정방폭포", "노을", "여운", "바다로 곧장 떨어지는 물줄기 너머, 배를 띄워 동쪽으로 떠난 서불 일행을 그려 보세요."),
        ],
      },
    ],
  },
];

function inferTimeSlot(rawTime: string, idx: number): TimeSlot {
  if (/오전|아침/.test(rawTime)) return "오전";
  if (/점심|낮/.test(rawTime)) return "점심";
  if (/노을|저녁/.test(rawTime)) return "노을";
  if (/밤|야간/.test(rawTime)) return "밤";
  if (/오후/.test(rawTime)) return "오후";
  return TIME_SLOTS[idx % TIME_SLOTS.length];
}

function inferChapter(dayIdx: number, totalDays: number, stopIdx: number, totalStops: number): StoryChapter {
  if (dayIdx === 0 && stopIdx === 0) return "서막";
  if (dayIdx === totalDays - 1 && stopIdx === totalStops - 1) return "여운";
  if (stopIdx === totalStops - 1) return "절정";
  return "전개";
}

/** 서버(/myth/packages)에서 내려온 MythPackage를 스토리 코스 템플릿으로 변환 */
export function fromApiPackage(pkg: MythPackage): StarterTemplate {
  const totalDays = pkg.days.length;
  const firstPlaceName = pkg.days[0]?.stops[0]?.place;
  const firstMatched = ALL_STAGE_LIST.find(
    (m) => firstPlaceName && (m.placeName === firstPlaceName || firstPlaceName.includes(m.placeName)),
  );
  const hero = resolveCourseHero(`${pkg.myth} ${pkg.title}`, firstMatched?.placeId, pkg.myth);

  return {
    id: pkg.id,
    title: pkg.title,
    myth: pkg.myth,
    heroName: hero.heroName,
    heroImage: hero.heroImage,
    storyArc: pkg.days.map((d) => d.title).join(" → "),
    nights: pkg.nights,
    summary: pkg.summary,
    recommendedFor: pkg.nights === 0 ? "친구" : pkg.nights === 1 ? "연인" : "가족·아이와",
    season: pkg.season,
    highlights: pkg.days.flatMap((d) => d.stops.slice(0, 1).map((s) => s.place)).slice(0, 3),
    days: pkg.days.map((d, dIdx) => ({
      day: d.day,
      title: d.title,
      stops: d.stops.map((s, sIdx) => {
        const matched = ALL_STAGE_LIST.find((m) => m.placeName === s.place || s.place.includes(m.placeName));
        return {
          id: `${pkg.id}-${d.day}-${sIdx}-${s.place}`,
          placeId: matched?.placeId,
          place: s.place,
          region: matched?.region ?? "제주시",
          time: inferTimeSlot(s.time, sIdx),
          chapter: inferChapter(dIdx, totalDays, sIdx, d.stops.length),
          story: s.story,
          viewpoint: matched?.endingLines[0] ?? "이야기가 시작된 자리에서 풍경을 천천히 바라보세요.",
          imageSrc: getStoryImageForPlace(matched?.placeId),
        };
      }),
    })),
  };
}

export function createPlanFromTemplate(template: StarterTemplate): CustomMythPackage {
  return {
    id: `plan-${Date.now()}`,
    title: template.title,
    theme: template.myth,
    heroName: template.heroName,
    heroImage: template.heroImage,
    storyArc: template.storyArc,
    nights: template.nights,
    companion: template.recommendedFor,
    days: template.days.map((d) => ({
      day: d.day,
      title: d.title,
      stops: d.stops.map((s) => ({ ...s })),
    })),
  };
}

export function resizePackageDays(days: readonly BuilderDay[], nights: number): BuilderDay[] {
  const targetDays = Math.max(1, Math.min(3, nights + 1));
  const next: BuilderDay[] = [];
  for (let i = 0; i < targetDays; i += 1) {
    const existing = days[i];
    next.push(
      existing
        ? { day: i + 1, title: existing.title, stops: existing.stops.map((s) => ({ ...s })) }
        : { day: i + 1, title: `${i + 1}일차 이어지는 설화 길`, stops: [] },
    );
  }
  return next;
}

export function autoFillDaysByRegion(region: MythRegion | "전체", nights: number): BuilderDay[] {
  const totalDays = Math.max(1, Math.min(3, nights + 1));
  const pool = ALL_STAGE_LIST.filter((m) => !m.archiveOnly && (region === "전체" || m.region === region));
  const picks = pool.length >= totalDays * 3 ? pool : ALL_STAGE_LIST.filter((m) => !m.archiveOnly);
  const slotOrder: readonly TimeSlot[] = ["오전", "점심", "오후", "노을"];

  const days: BuilderDay[] = [];
  let cursor = 0;
  for (let d = 1; d <= totalDays; d += 1) {
    const perDay = 3;
    const stops: BuilderStop[] = [];
    for (let s = 0; s < perDay && cursor < picks.length; s += 1) {
      const meta = picks[cursor];
      cursor += 1;
      stops.push(
        makeStop(
          meta.placeId,
          slotOrder[s % slotOrder.length],
          inferChapter(d - 1, totalDays, s, perDay),
        ),
      );
    }
    days.push({
      day: d,
      title: region === "전체" ? `${d}일차 제주 신화 이야기 길` : `${d}일차 ${region} 권역 설화 이야기`,
      stops,
    });
  }
  return days;
}

export function formatItineraryText(plan: CustomMythPackage): string {
  const period = plan.nights <= 0 ? "당일" : `${plan.nights}박 ${plan.nights + 1}일`;
  const lines: string[] = [
    `[${plan.title}] (${period} · ${plan.companion})`,
    `이야기 흐름: ${plan.storyArc}`,
    "",
  ];
  for (const d of plan.days) {
    lines.push(`■ ${d.day}일차 — ${d.title}`);
    if (d.stops.length === 0) {
      lines.push("  - 자유 산책과 여운 나누기");
    } else {
      for (const s of d.stops) {
        lines.push(`  - [${s.chapter} · ${s.time}] ${s.place} (${s.region})`);
        lines.push(`    이야기: ${s.story}`);
      }
    }
  }
  return lines.join("\n");
}

// ---------- SSR-safe localStorage 저장된 코스 관리 ----------
const STORAGE_KEY = "jeju_myth_saved_packages_v1";
const EMPTY_SAVED: readonly CustomMythPackage[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: readonly CustomMythPackage[] = EMPTY_SAVED;

function readSaved(): readonly CustomMythPackage[] {
  if (typeof window === "undefined") return EMPTY_SAVED;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_SAVED;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsed = parsed as CustomMythPackage[];
      return cachedParsed;
    }
  } catch {
    // ignore invalid storage
  }
  cachedParsed = EMPTY_SAVED;
  return cachedParsed;
}

function getServerSaved(): readonly CustomMythPackage[] {
  return EMPTY_SAVED;
}

function writeSaved(next: readonly CustomMythPackage[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    listeners.forEach((fn) => fn());
  } catch {
    // ignore storage errors
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

export function createCustomPackageFromChatReply(question: string, reply: ChatReply): CustomMythPackage {
  const sourceDays =
    reply.itinerary.length > 0
      ? reply.itinerary
      : reply.cards.length > 0
        ? [{ day: 1, spots: reply.cards }]
        : [];

  const firstPlaceTitle =
    sourceDays[0]?.spots[0]?.title ??
    reply.cards[0]?.title ??
    question.trim().slice(0, 24);
  const hero = resolveCourseHero(firstPlaceTitle);

  const days: BuilderDay[] = sourceDays.map((chatDay, dayIdx) => {
    const stops: BuilderStop[] = chatDay.spots.map((spot, stopIdx) => {
      const matchedMeta = ALL_STAGE_LIST.find(
        (m) => spot.title.includes(m.placeName) || m.placeName.includes(spot.title),
      );
      return {
        id: `ai-${chatDay.day}-${stopIdx}-${spot.id}`,
        placeId: matchedMeta?.placeId,
        place: spot.title,
        region: matchedMeta?.region ?? "제주",
        time: TIME_SLOTS[stopIdx % TIME_SLOTS.length],
        chapter: inferChapter(dayIdx, sourceDays.length, stopIdx, chatDay.spots.length),
        story: spot.summary || matchedMeta?.storyContext || "AI 가이드가 추천한 제주 설화 여행 장소입니다.",
        viewpoint: matchedMeta?.endingLines[0] ?? "현장에서 설화 이야기를 떠올리며 걸어 보세요.",
        imageSrc: matchedMeta ? getStoryImageForPlace(matchedMeta.placeId) : undefined,
      };
    });
    const spotSummary = stops
      .map((s) => s.place.split(" · ")[0])
      .slice(0, 3)
      .join(" → ");
    return {
      day: chatDay.day,
      title: spotSummary || `${chatDay.day}일차 AI 추천 코스`,
      stops,
    };
  });

  const leadNames = days
    .flatMap((d) => d.stops.map((s) => s.place.split(" · ")[0]))
    .slice(0, 2)
    .join(" · ");
  const cleanTitle = leadNames
    ? `AI 추천 · ${leadNames} 코스`
    : `AI 추천 · ${question.trim().slice(0, 24) || "제주 신화 코스"}`;

  return {
    id: `ai-plan-${Date.now()}`,
    title: cleanTitle,
    theme: "AI 가이드 추천",
    heroName: hero.heroName,
    heroImage: hero.heroImage,
    storyArc: reply.answer.trim().slice(0, 220),
    nights: Math.max(0, days.length - 1),
    companion: "가족·아이와",
    days,
  };
}

export function useSavedMythPackages() {
  const saved = useSyncExternalStore(subscribe, readSaved, getServerSaved);

  const savePlan = useCallback((plan: CustomMythPackage) => {
    const current = readSaved();
    const record: CustomMythPackage = {
      ...plan,
      id: `saved-${Date.now()}`,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    writeSaved([record, ...current].slice(0, 10));
    return record;
  }, []);

  const updatePlan = useCallback((updated: CustomMythPackage) => {
    const current = readSaved();
    const exists = current.some((item) => item.id === updated.id);
    const next = exists
      ? current.map((item) => (item.id === updated.id ? updated : item))
      : [updated, ...current].slice(0, 10);
    writeSaved(next);
    return updated;
  }, []);

  const removePlan = useCallback((id: string) => {
    writeSaved(readSaved().filter((item) => item.id !== id));
  }, []);

  return { saved, savePlan, updatePlan, removePlan };
}
