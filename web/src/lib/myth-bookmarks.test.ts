import { describe, expect, it } from "vitest";
import {
  bookmarkFromStage,
  buildBookmarkGuidePrompt,
  classifyMythTheme,
  groupBookmarksByRegion,
  groupBookmarksByTheme,
} from "./myth-bookmarks";
import { ALL_STAGE_META } from "./myth-game/registry";

describe("설화 북마크 및 위치·주제별 분류", () => {
  it("설화 내용에 따라 주제 카테고리를 분류한다", () => {
    expect(classifyMythTheme({ title: "섬을 빚은 설문대할망" })).toBe("창세·거인");
    expect(classifyMythTheme({ kind: "본풀이", title: "송당 본향당" })).toBe("신당·본풀이");
    expect(classifyMythTheme({ title: "떠내려오다 멈춘 섬, 비양도" })).toBe("바다·바람");
    expect(classifyMythTheme({ title: "여의주를 문 천지연폭포" })).toBe("산·오름·폭포");
  });

  it("찜한 설화를 위치(권역)별 및 관련 설화 내용별로 분류한다", () => {
    const items = [
      bookmarkFromStage(ALL_STAGE_META.yongduam),
      bookmarkFromStage(ALL_STAGE_META.yeongsil),
      bookmarkFromStage(ALL_STAGE_META["biyangdo-hallim"]),
      bookmarkFromStage(ALL_STAGE_META.samseonghyeol),
    ];

    const byRegion = groupBookmarksByRegion(items);
    expect(byRegion.map((g) => g.label)).toEqual(["제주시", "서부", "한라산"]);
    expect(byRegion[0].items).toHaveLength(2); // 용두암, 삼성혈

    const byTheme = groupBookmarksByTheme(items);
    expect(byTheme.some((g) => g.label === "창세·거인")).toBe(true);
    expect(byTheme.some((g) => g.label === "바다·바람")).toBe(true);
  });

  it("찜한 설화 목록으로 AI 가이드 코스 추천 질문을 생성한다", () => {
    const items = [
      bookmarkFromStage(ALL_STAGE_META.yongduam),
      bookmarkFromStage(ALL_STAGE_META["biyangdo-hallim"]),
    ];
    const prompt = buildBookmarkGuidePrompt(items, "바다·바람");
    expect(prompt).toContain("[바다·바람]");
    expect(prompt).toContain("용두암");
    expect(prompt).toContain("비양도(한림)");
  });
});
