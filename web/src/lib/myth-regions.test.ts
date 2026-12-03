import { describe, expect, it } from "vitest";
import { MYTH_REGIONS, parseRegion, regionOf, storiesByRegion } from "./myth-regions";

describe("regionOf", () => {
  it("권역이 있으면 그 권역", () => expect(regionOf({ area: "동부" })).toBe("동부"));
  it("권역이 없으면(특정 장소 없음) 섬 전체", () => expect(regionOf({ area: null })).toBe("섬 전체"));
});

describe("MYTH_REGIONS", () => {
  it("다섯 권역 다음에 섬 전체", () => expect(MYTH_REGIONS).toEqual(["제주시", "동부", "서부", "서귀포", "한라산", "섬 전체"]));
});

describe("parseRegion", () => {
  it("아는 지역은 그대로", () => expect(parseRegion("한라산")).toBe("한라산"));
  it("없거나 모르는 값(예전 칩 이름 포함)은 null(전체)", () => {
    expect(parseRegion(null)).toBeNull();
    expect(parseRegion("부산")).toBeNull();
    expect(parseRegion("산방산·안덕")).toBeNull();
  });
});

describe("storiesByRegion", () => {
  const list = [{ area: "동부" as const }, { area: "서귀포" as const }, { area: "동부" as const }, { area: null }];
  it("지역에 드는 것만 남긴다", () => expect(storiesByRegion(list, "동부")).toHaveLength(2));
  it("섬 전체는 권역이 없는 것", () => expect(storiesByRegion(list, "섬 전체")).toHaveLength(1));
  it("null 이면 모두", () => expect(storiesByRegion(list, null)).toHaveLength(4));
});
