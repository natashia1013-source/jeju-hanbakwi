"use client";

import { useCallback, useSyncExternalStore } from "react";
import { getStageMeta } from "./registry";

export type HallOfFameEntry = {
  id: string;
  nickname: string;
  placeId: string;
  placeName: string;
  honorificTitle: string;
  message: string;
  createdAt: string;
  likes: number;
  isMine?: boolean;
  isSample?: boolean;
};

type HallStoreState = {
  entries: HallOfFameEntry[];
  likedIds: string[];
};

const STORAGE_KEY = "jeju_myth_hall_of_fame_v1";

/** 63곳 설화별 마스터 전용 호칭 접두어 생성 */
export function getMythHonorificPrefix(placeId: string): string {
  const meta = getStageMeta(placeId);
  if (!meta) return "제주 설화의 빛을 품은";

  // 주요 신화·인물·상징별 맞춤 호칭
  switch (meta.storyId) {
    case "seolmundae":
    case "deunggyeongdol":
    case "gogeunsan":
    case "muljangori":
      return "설문대할망의 가호를 받는";
    case "yongduam":
      return "용두암 백마의 울음을 간직한";
    case "obaek-janggun":
    case "chagwido":
      return "오백장군의 숨결을 기억하는";
    case "biyangdo":
      return "비양도의 물결을 멈춘";
    case "samseonghyeol":
    case "samsaseok":
      return "삼신인의 첫 빛을 잇는";
    case "yeongdeung":
    case "suwon-yeongdeung":
      return "영등할망의 바람을 품은";
    case "cheonjiyeon":
      return "천지연 여의주의 빛을 품은";
    case "baengnokdam":
      return "백록담 흰 사슴과 걷는";
    case "sanbangsan":
    case "sanbangdeok":
      return "산방산의 안개를 읽는";
    case "jeongbang":
      return "정방폭포의 물빛을 노래하는";
    case "cheonjeyeon":
      return "천제연 선녀의 달빛을 머금은";
    case "yongyeon":
      return "용연의 단비를 부르는";
    case "songdang":
      return "송당 금백주의 들판을 걷는";
    case "yonggung-olle":
      return "남해용궁의 문턱을 넘은";
    case "marado":
      return "마라도 등불을 밝히는";
    case "susan-jinan":
      return "수산진성의 밤을 지키는";
    case "jeolbuam":
      return "용수리 두 등불을 기리는";
    case "sincheon-hyeon":
      return "신천리 색천의 바람을 기억하는";
    case "oedolgae":
      return "외돌개 수평선을 바라보는";
    case "suwolbong":
      return "수월봉 녹고물을 기억하는";
    case "gunsan":
      return "군산의 이레 새벽을 맞은";
    case "sancheondan":
      return "산천단 곰솔 숲을 지키는";
    case "ahunahopgol":
      return "아흔아홉골의 메아리를 듣는";
    default:
      break;
  }

  // 나머지 장소는 지형·분위기에 맞춘 고유 호칭
  switch (meta.backdrop) {
    case "coast":
      return `${meta.placeName}의 밤바다를 품은`;
    case "waterfall":
      return `${meta.placeName}의 물보라를 머금은`;
    case "oreum":
      return `${meta.placeName}의 오름 별빛을 안은`;
    case "shrine":
      return `${meta.placeName}의 옛길을 지키는`;
    case "pond":
      return `${meta.placeName}의 맑은 물빛을 담은`;
    default:
      return `${meta.placeName}의 이야기를 전하는`;
  }
}

/** 예: "설문대할망의 가호를 받는 한라바람" */
export function formatMasterTitle(placeId: string, nickname: string): string {
  const cleanName = nickname.trim() || "마스터";
  return `${getMythHonorificPrefix(placeId)} ${cleanName}`;
}

export const SEED_HALL_ENTRIES: readonly HallOfFameEntry[] = [
  {
    id: "seed-seolmundae",
    nickname: "오름산책자",
    placeId: "place:제주돌문화공원",
    placeName: "제주돌문화공원",
    honorificTitle: formatMasterTitle("place:제주돌문화공원", "오름산책자"),
    message: "거인의 흙 한 줌이 오름으로 변하는 시점 전환이 제주 풍경을 새롭게 보게 해 줬어요.",
    createdAt: "2026-12-06",
    likes: 14,
    isSample: true,
  },
  {
    id: "seed-yongduam",
    nickname: "밤바다등불",
    placeId: "yongduam",
    placeName: "용두암",
    honorificTitle: formatMasterTitle("yongduam", "밤바다등불"),
    message: "백마의 세 울음 뒤에 비바람이 걷히고 수면 위 용머리 윤곽만 남는 결말이 오래 남습니다.",
    createdAt: "2026-12-06",
    likes: 11,
    isSample: true,
  },
  {
    id: "seed-biyangdo",
    nickname: "협재물결",
    placeId: "biyangdo-hallim",
    placeName: "비양도(한림)",
    honorificTitle: formatMasterTitle("biyangdo-hallim", "협재물결"),
    message: "외침 한 번에 섬만 멈추고 파도와 거품은 계속 흘러가는 대비 연출이 정말 인상 깊었어요.",
    createdAt: "2026-12-07",
    likes: 9,
    isSample: true,
  },
];

const DEFAULT_STATE: HallStoreState = {
  entries: [...SEED_HALL_ENTRIES],
  likedIds: [],
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedState: HallStoreState = DEFAULT_STATE;

function readState(): HallStoreState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = DEFAULT_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<HallStoreState>;
    if (Array.isArray(parsed.entries) && Array.isArray(parsed.likedIds)) {
      cachedState = {
        entries: parsed.entries,
        likedIds: parsed.likedIds.filter((id): id is string => typeof id === "string"),
      };
      return cachedState;
    }
  } catch {
    // ignore invalid storage
  }
  cachedState = DEFAULT_STATE;
  return cachedState;
}

function getServerState(): HallStoreState {
  return DEFAULT_STATE;
}

function writeState(next: HallStoreState) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedState = next;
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

export function getFavoriteRankings(
  entries: readonly HallOfFameEntry[],
): Array<{ placeId: string; placeName: string; count: number }> {
  const counts = new Map<string, { placeId: string; placeName: string; count: number }>();
  for (const entry of entries) {
    const prev = counts.get(entry.placeId);
    if (prev) prev.count += 1;
    else counts.set(entry.placeId, { placeId: entry.placeId, placeName: entry.placeName, count: 1 });
  }
  return [...counts.values()].sort((a, b) => b.count - a.count).slice(0, 3);
}

export function useHallOfFame() {
  const state = useSyncExternalStore(subscribe, readState, getServerState);
  const myEntry = state.entries.find((entry) => entry.isMine) ?? null;

  const saveMasterEntry = useCallback(
    (payload: { nickname: string; placeId: string; message: string }) => {
      const nickname = payload.nickname.trim().slice(0, 16);
      const message = payload.message.trim().slice(0, 120);
      const meta = getStageMeta(payload.placeId);
      if (!nickname || !message || !meta) return null;

      const current = readState();
      const existingMine = current.entries.find((e) => e.isMine);
      const entry: HallOfFameEntry = {
        id: existingMine?.id ?? `master-${Date.now()}`,
        nickname,
        placeId: meta.placeId,
        placeName: meta.placeName,
        honorificTitle: formatMasterTitle(meta.placeId, nickname),
        message,
        createdAt: new Date().toISOString().slice(0, 10),
        likes: existingMine?.likes ?? 1,
        isMine: true,
      };

      const others = current.entries.filter((e) => !e.isMine);
      writeState({
        entries: [entry, ...others],
        likedIds: current.likedIds,
      });
      return entry;
    },
    [],
  );

  const toggleLike = useCallback((entryId: string) => {
    const current = readState();
    const alreadyLiked = current.likedIds.includes(entryId);
    const likedIds = alreadyLiked
      ? current.likedIds.filter((id) => id !== entryId)
      : [...current.likedIds, entryId];
    const entries = current.entries.map((entry) =>
      entry.id === entryId
        ? { ...entry, likes: Math.max(0, entry.likes + (alreadyLiked ? -1 : 1)) }
        : entry,
    );
    writeState({ entries, likedIds });
  }, []);

  return {
    entries: state.entries,
    likedIds: state.likedIds,
    myEntry,
    saveMasterEntry,
    toggleLike,
  };
}
