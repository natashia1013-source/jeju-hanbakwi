"use client";

// 신화·전설 카드 목록에서 고른 종류(전체·본풀이·전설·민속신앙)와 그에 맞는 이야기 목록을 들고 있습니다.
// 거르는 계산은 lib/myth-stories.ts 의 순수 함수가 하고, 여기서는 "무엇을 골랐는지"만 기억합니다.
import { useMemo, useState } from "react";
import { MYTH_KINDS, storiesByKind, type MythKind, type MythStory } from "@/lib/myth-stories";

export type StoryFilter = MythKind | "전체";

export const STORY_FILTERS: StoryFilter[] = ["전체", ...MYTH_KINDS];

/** 처음에, 그리고 "더 보기"를 누를 때마다 보여 줄 카드 수(3칸 × 3줄). 이야기가 60개가 넘어 한꺼번에 보이면 너무 깁니다. */
export const STORY_PAGE_SIZE = 9;

export function useStoryFilter(stories: MythStory[]) {
  const [kind, setKindState] = useState<StoryFilter>("전체");
  const [limit, setLimit] = useState(STORY_PAGE_SIZE);
  const filtered = useMemo(() => storiesByKind(stories, kind), [stories, kind]);
  const visible = filtered.slice(0, limit);

  // 종류를 바꾸면 다시 처음 9개부터 보여 줍니다.
  const setKind = (next: StoryFilter) => {
    setKindState(next);
    setLimit(STORY_PAGE_SIZE);
  };
  const showMore = () => setLimit((n) => n + STORY_PAGE_SIZE);

  return { kind, setKind, visible, left: filtered.length - visible.length, showMore };
}
