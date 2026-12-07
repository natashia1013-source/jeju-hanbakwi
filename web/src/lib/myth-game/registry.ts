import { CATALOG_PART_1 } from "./catalog-north";
import { CATALOG_PART_2 } from "./catalog-south";
import type { MythRegion, MythStageMeta } from "./types";

export const ALL_STAGE_LIST: readonly MythStageMeta[] = [...CATALOG_PART_1, ...CATALOG_PART_2];

export const ALL_STAGE_IDS: readonly string[] = ALL_STAGE_LIST.map((item) => item.placeId);

export const ALL_STAGE_META: Record<string, MythStageMeta> = Object.fromEntries(
  ALL_STAGE_LIST.map((item) => [item.placeId, item]),
);

export const PROTOTYPE_STAGE_IDS = ["yongduam", "yeongsil", "biyangdo-hallim"] as const;

export const PROTOTYPE_STAGE_META: Record<string, MythStageMeta> = {
  yongduam: ALL_STAGE_META.yongduam,
  yeongsil: ALL_STAGE_META.yeongsil,
  "biyangdo-hallim": ALL_STAGE_META["biyangdo-hallim"],
};

export const STAGE_REGIONS: readonly (MythRegion | "전체")[] = [
  "전체",
  "제주시",
  "동부",
  "서부",
  "서귀포",
  "한라산",
];

export function getStageMeta(placeId: string): MythStageMeta | undefined {
  return ALL_STAGE_META[placeId];
}

export function getNextStageId(currentId: string, clearedSet?: ReadonlySet<string>): string {
  const index = ALL_STAGE_IDS.indexOf(currentId);
  if (index === -1) return ALL_STAGE_IDS[0];
  // 미탐험 설화가 있으면 가장 가까운 다음 미탐험 설화를 우선 추천
  if (clearedSet && clearedSet.size < ALL_STAGE_IDS.length) {
    for (let offset = 1; offset <= ALL_STAGE_IDS.length; offset += 1) {
      const candidate = ALL_STAGE_IDS[(index + offset) % ALL_STAGE_IDS.length];
      if (!clearedSet.has(candidate)) return candidate;
    }
  }
  return ALL_STAGE_IDS[(index + 1) % ALL_STAGE_IDS.length];
}
