"use client";

import { MYTH_KINDS, type MythKind } from "@/lib/myth-stories";

export type StoryFilter = MythKind | "전체";

export const STORY_FILTERS: StoryFilter[] = ["전체", ...MYTH_KINDS];

/** 처음에, 그리고 "더 보기"를 누를 때마다 보여 줄 카드 수(3칸 × 3줄). 이야기가 60개가 넘어 한꺼번에 보이면 너무 깁니다. */
export const STORIES_PAGE_SIZE = 9;
