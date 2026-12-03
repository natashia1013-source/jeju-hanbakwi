import { describe, expect, it } from "vitest";
import { countStops, formatWon, mythPlaces, nameCloud, periodLabel } from "./myth-packages";
import { TEST_PACKAGES } from "./myth-test-data";

describe("mythPlaces", () => {
  it("모든 패키지의 장소를 처음 나온 순서대로, 겹치지 않게 모은다", () => {
    const places = mythPlaces(TEST_PACKAGES);
    expect(places.map((p) => p.place)).toEqual(["제주돌문화공원", "한라산 영실", "산방산", "삼성혈"]);
    // 두 번 나온 장소는 처음 것의 이야기를 씁니다
    expect(places[0]).toEqual({ place: "제주돌문화공원", story: "공원 이야기", myth: "설문대할망" });
  });
  it("패키지가 없으면 빈 목록(서버에서 받기 전)", () => {
    expect(mythPlaces([])).toEqual([]);
  });
});

describe("nameCloud", () => {
  it("장소 사이사이에 신 이름을 앞에서부터 끼운다", () => {
    expect(nameCloud(["설문대할망", "영등할망"], ["돌문화공원", "산방산", "우도"])).toEqual([
      "설문대할망",
      "돌문화공원",
      "영등할망",
      "산방산",
      "우도",
    ]);
  });
  it("같은 이름은 한 번만 넣고(화면 key 가 겹치지 않게), 빈 목록이면 빈 목록", () => {
    expect(nameCloud(["우도"], ["우도", "성산"])).toEqual(["우도", "성산"]);
    expect(nameCloud([], [])).toEqual([]);
  });
});

describe("formatWon", () => {
  it("세 자리마다 쉼표를 넣고 원을 붙인다", () => {
    expect(formatWon(389000)).toBe("389,000원");
    expect(formatWon(0)).toBe("0원");
  });
});

describe("periodLabel", () => {
  it("박과 일을 함께 적는다", () => {
    expect(periodLabel(1)).toBe("1박 2일");
    expect(periodLabel(2)).toBe("2박 3일");
  });
  it("0박은 당일로 적는다", () => {
    expect(periodLabel(0)).toBe("당일");
  });
});

describe("countStops", () => {
  it("일정 전체에 들르는 장소 수를 센다", () => {
    expect(countStops(TEST_PACKAGES[0])).toBe(3);
    expect(countStops(TEST_PACKAGES[1])).toBe(2);
  });
});
