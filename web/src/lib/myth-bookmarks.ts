"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { MythStageMeta } from "./myth-game/types";
import type { MythStory } from "./myth-stories";

export type MythThemeCategory =
  | "창세·거인"
  | "신당·본풀이"
  | "바다·바람"
  | "산·오름·폭포"
  | "마을·인물 전설";

export type MythBookmark = {
  /** 이야기 ID 또는 장소 ID (중복 방지 키) */
  id: string;
  storyId?: string;
  placeId?: string;
  title: string;
  place: string;
  /** 위치 권역: 제주시 · 동부 · 서부 · 서귀포 · 한라산 · 섬 전체 */
  region: string;
  /** 관련 설화 내용별 분류 */
  themeCategory: MythThemeCategory;
  hero: string;
  summary: string;
  imageSrc?: string;
  savedAt: string;
};

export const MYTH_THEME_CATEGORIES: readonly MythThemeCategory[] = [
  "창세·거인",
  "신당·본풀이",
  "바다·바람",
  "산·오름·폭포",
  "마을·인물 전설",
];

export const MYTH_REGION_ORDER: readonly string[] = [
  "제주시",
  "동부",
  "서부",
  "서귀포",
  "한라산",
  "섬 전체",
];

/** 설화 내용·주인공·종류에 따라 관련 설화 주제 분류를 결정합니다. */
export function classifyMythTheme(input: {
  kind?: string;
  title?: string;
  hero?: string;
  summary?: string;
  place?: string | null;
}): MythThemeCategory {
  const text = `${input.title ?? ""} ${input.hero ?? ""} ${input.summary ?? ""} ${input.place ?? ""}`;
  if (/설문대|삼신인|삼성혈|혼인지|삼사석|오백장군|천지왕|창세|개국/.test(text)) {
    return "창세·거인";
  }
  if (input.kind === "본풀이" || /본향당|당굿|할망당|불돗당|조로궤당|새당|산천단|본풀이|좌정/.test(text)) {
    return "신당·본풀이";
  }
  if (/영등|바다|비양도|우도|마라도|차귀도|용두암|용궁|포구|외돌개|절부암|두럭산|섶섬|파도|해녀|표류/.test(text)) {
    return "바다·바람";
  }
  if (/폭포|한라산|산방산|백록담|물장오리|아흔아홉|오름|고근산|군산|수월봉|당산봉|용연/.test(text)) {
    return "산·오름·폭포";
  }
  return "마을·인물 전설";
}

export function bookmarkKeyForStory(story: Pick<MythStory, "id">): string {
  return `story:${story.id}`;
}

export function bookmarkKeyForStage(meta: Pick<MythStageMeta, "placeId" | "storyId">): string {
  return `story:${meta.storyId}`;
}

export function bookmarkFromStory(story: MythStory): MythBookmark {
  return {
    id: bookmarkKeyForStory(story),
    storyId: story.id,
    title: story.title,
    place: story.place ?? "제주 섬 전체",
    region: story.area ?? "섬 전체",
    themeCategory: classifyMythTheme(story),
    hero: story.hero,
    summary: story.summary,
    imageSrc: story.image.src || `/myth/stories/${story.id}.jpg`,
    savedAt: new Date().toISOString().slice(0, 10),
  };
}

export function bookmarkFromStage(meta: MythStageMeta): MythBookmark {
  return {
    id: bookmarkKeyForStage(meta),
    storyId: meta.storyId,
    placeId: meta.placeId,
    title: `${meta.placeName} · ${meta.endingTitle}`,
    place: meta.placeName,
    region: meta.region,
    themeCategory: classifyMythTheme({
      title: meta.endingTitle,
      place: meta.placeName,
      summary: meta.storyContext,
    }),
    hero: meta.placeName,
    summary: meta.storyContext,
    imageSrc: `/myth/stories/${meta.storyId}.jpg`,
    savedAt: new Date().toISOString().slice(0, 10),
  };
}

export function groupBookmarksByRegion(
  bookmarks: readonly MythBookmark[],
): Array<{ label: string; items: MythBookmark[] }> {
  const map = new Map<string, MythBookmark[]>();
  for (const item of bookmarks) {
    const key = item.region || "섬 전체";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  const ordered: Array<{ label: string; items: MythBookmark[] }> = [];
  for (const reg of MYTH_REGION_ORDER) {
    const items = map.get(reg);
    if (items?.length) {
      ordered.push({ label: reg, items });
      map.delete(reg);
    }
  }
  for (const [label, items] of map.entries()) {
    ordered.push({ label, items });
  }
  return ordered;
}

export function groupBookmarksByTheme(
  bookmarks: readonly MythBookmark[],
): Array<{ label: MythThemeCategory; items: MythBookmark[] }> {
  return MYTH_THEME_CATEGORIES.map((category) => ({
    label: category,
    items: bookmarks.filter((b) => b.themeCategory === category),
  })).filter((group) => group.items.length > 0);
}

/** 찜한 설화 목록으로 AI 가이드에 바로 보낼 코스 추천 질문 문구를 만듭니다. */
export function buildBookmarkGuidePrompt(
  bookmarks: readonly MythBookmark[],
  groupLabel?: string,
): string {
  if (bookmarks.length === 0) {
    return "제주 설화를 따라 걷는 1박 2일 추천 여행 코스를 짜 줘.";
  }
  const listText = bookmarks
    .slice(0, 8)
    .map((b) => `${b.place}(${b.title})`)
    .join(", ");
  const scope = groupLabel ? ` [${groupLabel}] 분류의` : "";
  return `내가 찜한${scope} 제주 설화(${listText})를 중심으로, 이야기가 자연스럽게 이어지는 제주 여행 코스를 일정별로 추천해 줘.`;
}

// ---------- SSR-safe localStorage 북마크 저장소 ----------
const STORAGE_KEY = "jeju_myth_bookmarks_v1";
const EMPTY_BOOKMARKS: readonly MythBookmark[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: readonly MythBookmark[] = EMPTY_BOOKMARKS;

function readBookmarks(): readonly MythBookmark[] {
  if (typeof window === "undefined") return EMPTY_BOOKMARKS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_BOOKMARKS;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsed = parsed as MythBookmark[];
      return cachedParsed;
    }
  } catch {
    // ignore storage errors
  }
  cachedParsed = EMPTY_BOOKMARKS;
  return cachedParsed;
}

function getServerBookmarks(): readonly MythBookmark[] {
  return EMPTY_BOOKMARKS;
}

function writeBookmarks(next: readonly MythBookmark[]) {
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

export function useMythBookmarks() {
  const bookmarks = useSyncExternalStore(subscribe, readBookmarks, getServerBookmarks);

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some((item) => item.id === id),
    [bookmarks],
  );

  const toggleBookmark = useCallback((item: MythBookmark) => {
    const current = readBookmarks();
    const exists = current.some((b) => b.id === item.id);
    if (exists) {
      writeBookmarks(current.filter((b) => b.id !== item.id));
      return false;
    }
    writeBookmarks([item, ...current]);
    return true;
  }, []);

  const removeBookmark = useCallback((id: string) => {
    const current = readBookmarks();
    writeBookmarks(current.filter((b) => b.id !== id));
  }, []);

  return { bookmarks, isBookmarked, toggleBookmark, removeBookmark };
}
