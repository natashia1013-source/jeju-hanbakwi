import { describe, expect, it } from "vitest";
import { kindLabel, MYTH_PAGE } from "./i18n-myth";
import { MYTH_COPY, MYTH_STEPS } from "./myth-packages";
import { MYTH_KINDS } from "./myth-stories";

const others = (["en", "ja", "zh", "es"] as const).map((code) => [code, MYTH_PAGE[code]] as const);

describe("신화 화면 문구", () => {
  it("한국어는 myth-packages.ts 의 문구를 그대로 쓴다", () => {
    expect(MYTH_PAGE.ko.heroLines).toEqual(MYTH_COPY.heroLines);
    expect(MYTH_PAGE.ko.steps).toEqual(MYTH_STEPS);
  });
  it("모든 언어가 같은 구역 이름·단계 수·제목 줄 수를 가진다", () => {
    const sectionIds = Object.keys(MYTH_PAGE.ko.sections).sort();
    for (const [code, copy] of others) {
      expect(Object.keys(copy.sections).sort(), code).toEqual(sectionIds);
      expect(copy.steps, code).toHaveLength(MYTH_STEPS.length);
      expect(copy.heroLines, code).toHaveLength(MYTH_COPY.heroLines.length);
    }
  });
  it("다른 언어는 이야기 종류(전체 포함)를 모두 번역했다", () => {
    for (const [code, copy] of others) {
      for (const kind of ["전체", ...MYTH_KINDS]) expect(kindLabel(copy, kind), `${code} ${kind}`).not.toBe(kind);
    }
  });
  it("한국어 종류 이름은 원래 이름", () => expect(kindLabel(MYTH_PAGE.ko, "전설")).toBe("전설"));
});

describe("기간·일차·가격", () => {
  it("한국어", () => {
    expect(MYTH_PAGE.ko.period(2)).toBe("2박 3일");
    expect(MYTH_PAGE.ko.day(1)).toBe("1일차");
    expect(MYTH_PAGE.ko.price(389000)).toBe("389,000원");
  });
  it("영어·일본어·중국어", () => {
    expect(MYTH_PAGE.en.period(2)).toBe("3 days, 2 nights");
    expect(MYTH_PAGE.en.period(0)).toBe("Day trip");
    expect(MYTH_PAGE.en.period(1)).toBe("2 days, 1 night");
    expect(MYTH_PAGE.es.period(1)).toBe("2 días, 1 noche");
    expect(MYTH_PAGE.ja.period(1)).toBe("1泊2日");
    expect(MYTH_PAGE.zh.day(3)).toBe("第3天");
    expect(MYTH_PAGE.es.price(389000)).toBe("₩389,000");
  });
});
