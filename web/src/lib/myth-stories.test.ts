import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { findStory, searchStories, storiesByKind } from "./myth-stories";
import { TEST_STORIES } from "./myth-test-data";

describe("DB 데이터(supabase/seed_myth.sql)의 사진", () => {
  // 데이터는 서버 DB 에 있지만 사진 파일은 웹의 public 폴더에 있습니다. 둘이 어긋나지 않는지 봅니다.
  const seed = readFileSync(join(process.cwd(), "..", "supabase", "seed_myth.sql"), "utf8");
  const paths = [...seed.matchAll(/'(\/myth\/stories\/[^']+)'/g)].map((m) => m[1]);

  it("이야기 20개의 사진 경로가 모두 들어 있다", () => {
    expect(new Set(paths).size).toBe(20);
  });
  it("모든 사진 파일이 public 폴더에 있다", () => {
    for (const p of paths) {
      expect(existsSync(join(process.cwd(), "public", p)), p).toBe(true);
    }
  });
  it("저작권 걱정 없는 라이선스만 쓴다", () => {
    const licenses = [...seed.matchAll(/'(CC0|퍼블릭 도메인|CC BY[^']*)', 'https:\/\/commons/g)].map((m) => m[1]);
    expect(licenses).toHaveLength(20);
    expect(licenses.every((l) => l === "CC0" || l === "퍼블릭 도메인")).toBe(true);
  });
});

describe("storiesByKind", () => {
  it("전체면 모두, 종류를 고르면 그 종류만 돌려준다", () => {
    expect(storiesByKind(TEST_STORIES, "전체")).toHaveLength(5);
    expect(storiesByKind(TEST_STORIES, "본풀이").map((s) => s.id)).toEqual(["samseong", "chogong"]);
  });
});

describe("searchStories", () => {
  it("띄어쓰기와 상관없이 제목·주인공·장소·낱말로 찾는다", () => {
    expect(searchStories(TEST_STORIES, "설문대 할망").map((s) => s.id)).toEqual(["seolmundae", "obaek-janggun"]);
    expect(searchStories(TEST_STORIES, "해녀").map((s) => s.id)).toEqual(["yeongdeung"]);
    expect(searchStories(TEST_STORIES, "삼성혈").map((s) => s.id)).toEqual(["samseong"]);
  });
  it("빈 검색어면 모두, 없는 말이면 빈 목록, 장소가 없는 이야기가 있어도 괜찮다", () => {
    expect(searchStories(TEST_STORIES, "  ")).toHaveLength(5);
    expect(searchStories(TEST_STORIES, "없는이야기")).toEqual([]);
  });
});

describe("findStory", () => {
  it("id 로 찾고, 없으면 undefined", () => {
    expect(findStory(TEST_STORIES, "yeongdeung")?.place).toBe("칠머리당");
    expect(findStory(TEST_STORIES, "nope")).toBeUndefined();
  });
});
