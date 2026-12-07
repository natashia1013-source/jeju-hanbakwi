import { describe, expect, it } from "vitest";
import { connectPlaces, searchPlaces, smashScore, stageForPlace } from "./myth-smash";
import type { MythStory } from "./myth-stories";
import { SMASH_SCENES } from "./myth-smash-scenes";

function story(id: string, place: string, title: string, hero: string): MythStory {
  return {
    id, place, title, hero, kind: "전설", area: null, region: null, sources: [], caution: null,
    summary: "", story: "", keywords: [], publicTitle: null,
    image: { src: "", alt: "", credit: "", license: "", sourceUrl: null },
  };
}

describe("설화 부시기", () => {
  it("조사한 63곳의 목표와 결말을 빠짐없이 담는다", () => {
    expect(Object.keys(SMASH_SCENES)).toHaveLength(63);
    expect(Object.values(SMASH_SCENES).every((scene) => scene.every((line) => line.trim()))).toBe(true);
    expect(stageForPlace(connectPlaces([])[0])?.target).toBe("세 겹 메아리막");
  });
  const stories = [
    story("samseonghyeol", "삼성혈", "세 신인", "고·양·부 삼신인"),
    story("another", "삼성혈", "또 다른 이야기", "인물"),
    story("gogeunsan", "고근산·범섬", "할망이 걸터앉은 산", "설문대할망"),
  ];
  const places = connectPlaces(stories);

  it("한 설화의 여러 거점과 한 거점의 여러 설화를 연결한다", () => {
    expect(searchPlaces(places, stories, "삼신인").map(({ name }) => name)).toEqual(["삼성혈", "혼인지"]);
    expect(places.find(({ id }) => id === "samseonghyeol")?.storyIds).toEqual(["samseonghyeol", "another"]);
    expect(searchPlaces(places, stories, "걸터앉은").map(({ name, coordinates }) => [name, coordinates]))
      .toEqual([["고근산", undefined], ["범섬", undefined]]);
  });

  it("플레이할 수 있는 세 장소를 이름이나 별칭으로 찾는다", () => {
    expect(["용두암", "오백장군", "비양도"].map((query) => searchPlaces(places, stories, query)[0].stage))
      .toEqual(["yongduam", "obaek-janggun", "biyangdo"]);
  });

  it("가중치로 점수를 계산하고 중복 또는 알 수 없는 목표는 합산하지 않는다", () => {
    expect(smashScore([1, 3, 6], new Set([1, 1, 9]))).toBe(30);
    expect(smashScore([1, 3, 6], new Set([0, 1, 2]))).toBe(100);
    expect(smashScore([1, 3, 6], new Set())).toBe(0);
  });

  it("같은 설화의 두 장소에도 각 장소에 맞는 목표물을 고른다", () => {
    const places = connectPlaces([
      story("seopseom", "섶섬·문필봉(보목동)", "야광주와 붓 바위", "설화 속 인물"),
      story("yonggung-olle", "용궁올레(신천·신풍)", "남해용궁의 대문", "해녀 송댁"),
    ]);
    const related = places.filter((place) => place.storyIds.includes("seopseom"));
    expect(related.map((place) => [place.name, stageForPlace(place)?.form]))
      .toEqual([["섶섬", "orb"], ["문필봉", "crystal"]]);
    expect(places.filter((place) => place.storyIds.includes("yonggung-olle")).map(({ name }) => name))
      .toEqual(["용궁올레(신천·신풍)"]);
  });
});
