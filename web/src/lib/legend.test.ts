import { describe, expect, it } from "vitest";
import {
  driveTimeText,
  filterLegendsByRegion,
  hasLocation,
  legendRegions,
  segmentLabel,
  totalLabel,
} from "./legend";
import type { LegendCard, LegendSegment, LegendTotal } from "./types";

describe("driveTimeText", () => {
  it("한 시간 미만은 분만, 넘으면 시간과 분", () => {
    expect(driveTimeText(45)).toBe("45분");
    expect(driveTimeText(60)).toBe("1시간");
    expect(driveTimeText(80)).toBe("1시간 20분");
  });
  it("0 이하는 빈 글자", () => {
    expect(driveTimeText(0)).toBe("");
    expect(driveTimeText(-5)).toBe("");
  });
});

const seg = (over: Partial<LegendSegment>): LegendSegment => ({
  from_ref: "L01",
  to_ref: "L02",
  straight_km: null,
  drive_est_min: null,
  mode: null,
  note: null,
  ...over,
});

describe("segmentLabel", () => {
  it("보통 구간은 직선거리와 차 시간을 한 줄로", () => {
    expect(segmentLabel(seg({ straight_km: 6.1, drive_est_min: 10 }))).toBe("직선 6.1km · 차 약 10분");
  });
  it("배·등반 구간은 수단을, 메모가 있으면 함께", () => {
    expect(segmentLabel(seg({ mode: "배" }))).toBe("배");
    expect(segmentLabel(seg({ mode: "배", note: "성산포항에서" }))).toBe("배 · 성산포항에서");
    expect(segmentLabel(seg({ mode: "등반" }))).toBe("등반");
  });
});

describe("totalLabel", () => {
  const base: LegendTotal = { straight_km: 0, drive_est_min: 0, note: "" };
  it("차로 이동이 있으면 합계를, 없으면(배·등반) 메모만", () => {
    expect(totalLabel({ ...base, straight_km: 20, drive_est_min: 40 })).toBe("차로 합계 약 40분 · 직선 20km");
    expect(totalLabel({ ...base, note: "섬 안은 걸어서 둘러봅니다" })).toBe("섬 안은 걸어서 둘러봅니다");
  });
});

const card = (over: Partial<LegendCard>): LegendCard =>
  ({ id: "L01", region: "제주시", lat: null, lng: null, ...over }) as LegendCard;

describe("hasLocation", () => {
  it("lat·lng 가 둘 다 있어야 지도에 그릴 수 있다 (0 도 위치)", () => {
    expect(hasLocation({ lat: 33.4, lng: 126.5 })).toBe(true);
    expect(hasLocation({ lat: 0, lng: 0 })).toBe(true);
    expect(hasLocation({ lat: null, lng: 126.5 })).toBe(false);
    expect(hasLocation({ lat: 33.4, lng: null })).toBe(false);
  });
});

describe("legendRegions / filterLegendsByRegion", () => {
  const legends = [
    card({ id: "L01", region: "제주시" }),
    card({ id: "L02", region: "서귀포시" }),
    card({ id: "L03", region: "제주시" }),
  ];
  it("지역은 처음 나온 순서대로, 중복 없이", () => {
    expect(legendRegions(legends)).toEqual(["제주시", "서귀포시"]);
  });
  it("빈 글자면 모두, 지역을 주면 그 지역만", () => {
    expect(filterLegendsByRegion(legends, "").map((l) => l.id)).toEqual(["L01", "L02", "L03"]);
    expect(filterLegendsByRegion(legends, "제주시").map((l) => l.id)).toEqual(["L01", "L03"]);
  });
});
