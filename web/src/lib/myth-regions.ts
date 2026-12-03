// 탐색 화면의 지역 카테고리. 1차 자료 정리 문서의 다섯 권역에 "섬 전체"를 더해 칩으로 보여 줍니다.
//
// 권역은 서버(DB 의 myth_stories.area)가 이야기마다 알려 줍니다. 그래서 화면은 표를 들고 있지 않고,
// 특정 장소가 없는 이야기(area 가 null)만 "섬 전체"로 묶습니다.
// 권역을 고치거나 더하려면 DB(006_myth_research.sql) · 서버(constants.MYTH_AREAS) · lib/myth-stories.ts 를 함께 바꿉니다.
import { MYTH_AREAS, type MythStory } from "./myth-stories";

/** 칩에 보여 줄 순서: 제주시 → 동부 → 서부 → 서귀포 → 한라산 → 섬 전체 */
export const MYTH_REGIONS = [...MYTH_AREAS, "섬 전체"] as const;

export type MythRegion = (typeof MYTH_REGIONS)[number];

/** 이야기 하나가 어느 지역 칩에 드는지 */
export function regionOf(story: Pick<MythStory, "area">): MythRegion {
  return story.area ?? "섬 전체";
}

/** 주소의 ?region= 값이 아는 지역이면 그 지역, 아니면(없음·오타·예전 칩 이름) null = 전체 */
export function parseRegion(value: string | null | undefined): MythRegion | null {
  return MYTH_REGIONS.find((r) => r === value) ?? null;
}

/** 지역으로 거릅니다. region 이 null 이면 모두 돌려줍니다. */
export function storiesByRegion<T extends Pick<MythStory, "area">>(stories: T[], region: MythRegion | null): T[] {
  return region ? stories.filter((s) => regionOf(s) === region) : stories;
}
