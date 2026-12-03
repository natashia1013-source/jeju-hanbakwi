import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { godImage, MYTH_HERO_IMAGE, MYTH_SEASON_IMAGE, placeImage } from "./myth-images";

// 화면 주소(/myth/...) → 실제 파일(web/public/myth/...)
const fileOf = (url: string) => join(__dirname, "..", "..", "public", url);

// 서버 seed(seed_myth_research.sql)의 패키지 5개가 들르는 장소 전부
const PACKAGE_STOPS = [
  "한라산 영실", "고근산·범섬", "산방산", "마라도", "두럭산(김녕 앞바다)", "성산일출봉",
  "송당리", "덕천리 본향당", "김녕리 궤", "와흘리 본향당", "토산리",
  "우도", "김녕리", "용궁올레(신천·신풍)",
  "용연(용담동)", "용두암", "말머리(용담동)", "군산(안덕 창천)",
  "흑돼지 식사", "상귀리 황다리궤당(애월)", "강정 새당",
];
const GOD_IDS = ["seolmundae", "baekjuddo", "gwenegitdo", "jacheongbi", "yeongdeung", "ilrwe", "barameutto", "samseong"];

describe("placeImage", () => {
  it("패키지가 들르는 장소는 모두 그림이 있고, 그 파일이 실제로 있다", () => {
    for (const place of PACKAGE_STOPS) {
      const url = placeImage(place);
      expect(url, place).not.toBeNull();
      expect(existsSync(fileOf(url!)), `${place} → ${url}`).toBe(true);
    }
  });
  it("모르는 장소는 null(사진 자리)", () => expect(placeImage("없는 장소")).toBeNull());
});

describe("고정 그림 파일", () => {
  it("첫 화면 · 음력 2월 · 신 8명 그림 파일이 있다", () => {
    for (const url of [MYTH_HERO_IMAGE, MYTH_SEASON_IMAGE, ...GOD_IDS.map(godImage)]) {
      expect(existsSync(fileOf(url)), url).toBe(true);
    }
  });
});
