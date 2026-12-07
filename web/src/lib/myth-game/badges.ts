export type MythBadge = {
  id: string;
  threshold: number;
  title: string;
  subtitle: string;
  isMaster?: boolean;
};

export const TOTAL_MYTH_COUNT = 63;

/** 10곳마다 보상 배지 제공 + 63곳 완주 시 '제주 설화 마스터' 등급 */
export const MYTH_BADGES: readonly MythBadge[] = [
  { id: "badge-10", threshold: 10, title: "밤바다 첫 등불", subtitle: "10곳 수집 보상" },
  { id: "badge-20", threshold: 20, title: "바람길 나그네", subtitle: "20곳 수집 보상" },
  { id: "badge-30", threshold: 30, title: "오름 별빛지기", subtitle: "30곳 수집 보상" },
  { id: "badge-40", threshold: 40, title: "신당 옛길 기록자", subtitle: "40곳 수집 보상" },
  { id: "badge-50", threshold: 50, title: "탐라 물결 수호자", subtitle: "50곳 수집 보상" },
  { id: "badge-60", threshold: 60, title: "일만팔천 신의 벗", subtitle: "60곳 수집 보상" },
  {
    id: "badge-master",
    threshold: TOTAL_MYTH_COUNT,
    title: "제주 설화 마스터",
    subtitle: "63곳 완전 수집 · 최고 등급",
    isMaster: true,
  },
];

export function getEarnedBadges(clearedCount: number): MythBadge[] {
  return MYTH_BADGES.filter((badge) => clearedCount >= badge.threshold);
}

export function getNextBadge(clearedCount: number): { badge: MythBadge; remaining: number } | null {
  const next = MYTH_BADGES.find((badge) => clearedCount < badge.threshold);
  if (!next) return null;
  return { badge: next, remaining: next.threshold - clearedCount };
}

export function getCurrentRank(clearedCount: number): {
  title: string;
  isMaster: boolean;
} {
  if (clearedCount >= TOTAL_MYTH_COUNT) {
    return { title: "제주 설화 마스터", isMaster: true };
  }
  const earned = getEarnedBadges(clearedCount);
  if (earned.length > 0) {
    return { title: earned[earned.length - 1].title, isMaster: false };
  }
  return { title: "밤바다 여행자", isMaster: false };
}

export function getNewlyUnlockedBadge(prevCount: number, nextCount: number): MythBadge | null {
  if (nextCount <= prevCount) return null;
  const unlocked = MYTH_BADGES.filter(
    (badge) => badge.threshold > prevCount && badge.threshold <= nextCount,
  );
  return unlocked.length ? unlocked[unlocked.length - 1] : null;
}
