import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSmashStoryboards, SMASH_SCENES } from "../myth-smash-scenes";
import {
  MYTH_BADGES,
  getCurrentRank,
  getEarnedBadges,
  getNewlyUnlockedBadge,
  getNextBadge,
} from "./badges";
import {
  SEED_HALL_ENTRIES,
  formatMasterTitle,
  getFavoriteRankings,
  getMythHonorificPrefix,
} from "./hall-of-fame";
import { ALL_STAGE_IDS, ALL_STAGE_LIST, PROTOTYPE_STAGE_IDS, PROTOTYPE_STAGE_META, getNextStageId, getStageMeta } from "./registry";
import { MYTH_KEYWORD_MAP } from "./myth-props";
import { STAGE_VISUAL_MAP } from "./stage-visuals";
import { createMythStageController } from "./stages";
import type { StageHudSnapshot } from "./types";

function createHarness(placeId: string) {
  let latest: StageHudSnapshot | null = null;
  const controller = createMythStageController(placeId, {
    audio: null,
    onHudChange: (snapshot) => {
      latest = snapshot;
    },
  });
  expect(controller).not.toBeNull();
  controller!.init(800, 500);
  return {
    controller: controller!,
    hud: () => latest!,
    step(seconds: number, stepSize = 0.05) {
      let elapsed = 0;
      while (elapsed < seconds) {
        const dt = Math.min(stepSize, seconds - elapsed);
        controller!.update(dt);
        elapsed += dt;
      }
    },
  };
}

describe("제주 설화 게임 63곳 전체 확장 검증", () => {
  it("63곳 장소 ID가 조사 문서(SMASH_SCENES) 및 장면 지시서와 1:1 일치한다", () => {
    const markdown = readFileSync(new URL("../../../public/myth-smash-storyboards.md", import.meta.url), "utf8");
    const storyboards = parseSmashStoryboards(markdown);

    expect(ALL_STAGE_LIST).toHaveLength(63);
    expect([...ALL_STAGE_IDS].sort()).toEqual(Object.keys(SMASH_SCENES).sort());
    expect([...ALL_STAGE_IDS].sort()).toEqual(Object.keys(storyboards).sort());
    expect([...ALL_STAGE_IDS].sort()).toEqual(Object.keys(STAGE_VISUAL_MAP).sort());
    expect([...ALL_STAGE_IDS].sort()).toEqual(Object.keys(MYTH_KEYWORD_MAP).sort());
    expect(new Set(Object.values(STAGE_VISUAL_MAP)).size).toBeGreaterThanOrEqual(45);
    for (const id of ALL_STAGE_IDS) {
      expect(MYTH_KEYWORD_MAP[id].keywords).toHaveLength(3);
      expect(MYTH_KEYWORD_MAP[id].keywords.every((kw) => kw.trim().length > 0)).toBe(true);
    }
  });

  it("63곳 모두 스토리 배경·판본 분리·출처·윤리 고지·제주 좌표를 갖춘다", () => {
    for (const meta of ALL_STAGE_LIST) {
      expect(meta.storyContext.trim().length).toBeGreaterThan(10);
      expect(meta.creativeObject.trim().length).toBeGreaterThan(0);
      expect(meta.creativePrompt.trim().length).toBeGreaterThan(0);
      expect(meta.endingLines.length).toBeGreaterThanOrEqual(2);
      expect(meta.variantNote.trim().length).toBeGreaterThan(0);
      expect(meta.ethicsNote.trim().length).toBeGreaterThan(0);
      expect(meta.sources.length).toBeGreaterThan(0);
      const [lng, lat] = meta.coordinates;
      expect(lng).toBeGreaterThanOrEqual(126.1);
      expect(lng).toBeLessThanOrEqual(127.0);
      expect(lat).toBeGreaterThanOrEqual(33.1);
      expect(lat).toBeLessThanOrEqual(33.6);
    }

    // 대표 3곳 판본 혼합 방지
    expect(PROTOTYPE_STAGE_IDS).toEqual(["yongduam", "yeongsil", "biyangdo-hallim"]);
    expect(PROTOTYPE_STAGE_META.yongduam.endingLines.join(" ")).not.toMatch(/옥구슬|화살/);
    expect(PROTOTYPE_STAGE_META.yeongsil.endingLines.join(" ")).not.toMatch(/설문대할망/);
    expect(PROTOTYPE_STAGE_META["biyangdo-hallim"].endingLines.join(" ")).not.toMatch(/중국|날아온/);

    // 미확인 설화 해설 전용 & 민감 설화 4곳 보호 연출 확인
    expect(getStageMeta("place:강정 꿩 날아간 당")?.archiveOnly).toBe(true);
    expect(getStageMeta("place:강정 꿩 날아간 당")?.mechanic).toBe("archive");
    for (const sensitiveId of [
      "place:신천리",
      "place:수산리 수산진성",
      "place:용수리 절부암",
      "place:마라도",
    ]) {
      expect(getStageMeta(sensitiveId)?.sensitiveProtected).toBe(true);
    }
  });

  it("용두암: 세 울음 박자에 맞춰 3겹 메아리막을 터뜨리면 채록 결말에 도달한다", () => {
    const h = createHarness("yongduam");
    expect(h.hud().phase).toBe("playing");

    h.step(1.25);
    h.controller.onKeyDown("Space");
    expect(h.hud().progress).toBeCloseTo(1 / 3, 2);

    h.step(1.9);
    h.controller.onKeyDown("Space");
    expect(h.hud().progress).toBeCloseTo(2 / 3, 2);

    h.step(1.9);
    h.controller.onKeyDown("Space");
    expect(h.hud().phase).toBe("transition");

    h.step(2.5);
    expect(h.hud().phase).toBe("cinematic");
    expect(h.hud().completed).toBe(true);
  });

  it("한라산 영실: 막내 발자국을 서쪽으로 끌어 분리하면 채록 결말에 도달한다", () => {
    const h = createHarness("yeongsil");
    h.controller.onPointerDown(512, 330);
    h.controller.onPointerMove(320, 315);
    h.controller.onPointerMove(120, 300);
    expect(h.hud().phase).toBe("transition");

    h.step(3.8);
    expect(h.hud().phase).toBe("cinematic");
    expect(h.hud().completed).toBe(true);
  });

  it("비양도(한림): 떠내려오는 섬을 가리키고 외치면 채록 결말에 도달한다", () => {
    const h = createHarness("biyangdo-hallim");
    h.controller.onKeyDown("Space");
    expect(h.hud().progress).toBeGreaterThanOrEqual(0.55);

    h.controller.onKeyDown("Space");
    expect(h.hud().phase).toBe("transition");

    h.step(2.6);
    expect(h.hud().phase).toBe("cinematic");
    expect(h.hud().completed).toBe(true);
  });

  it("나머지 60곳(5대 메커닉 + 강정 해설 전용) 모두 끝까지 완료된다", () => {
    for (const meta of ALL_STAGE_LIST) {
      if (meta.placeId === "yongduam" || meta.placeId === "yeongsil" || meta.placeId === "biyangdo-hallim") {
        continue;
      }
      const h = createHarness(meta.placeId);
      for (let i = 0; i < 6; i += 1) {
        h.controller.onKeyDown("Space");
        h.step(0.15);
      }
      h.step(2.0);
      expect(h.hud().phase, `${meta.placeId} (${meta.mechanic})`).toBe("cinematic");
      expect(h.hud().completed, `${meta.placeId}`).toBe(true);
    }
  });

  it("다음 무대 추천은 미탐험 장소를 우선 선택한다", () => {
    const cleared = new Set<string>(["yongduam", "yeongsil"]);
    expect(getNextStageId("yongduam", cleared)).toBe("biyangdo-hallim");
  });

  it("10곳마다 보상 배지를 제공하고 63곳 완주 시 제주 설화 마스터 등급을 부여한다", () => {
    expect(MYTH_BADGES.map((b) => b.threshold)).toEqual([10, 20, 30, 40, 50, 60, 63]);
    expect(getEarnedBadges(9)).toHaveLength(0);
    expect(getEarnedBadges(10)).toHaveLength(1);
    expect(getEarnedBadges(30)).toHaveLength(3);
    expect(getEarnedBadges(60)).toHaveLength(6);
    expect(getEarnedBadges(63)).toHaveLength(7);

    expect(getNewlyUnlockedBadge(9, 10)?.title).toBe("밤바다 첫 등불");
    expect(getNewlyUnlockedBadge(10, 11)).toBeNull();
    expect(getNewlyUnlockedBadge(62, 63)?.title).toBe("제주 설화 마스터");

    expect(getCurrentRank(0)).toEqual({ title: "밤바다 여행자", isMaster: false });
    expect(getCurrentRank(25)).toEqual({ title: "바람길 나그네", isMaster: false });
    expect(getCurrentRank(63)).toEqual({ title: "제주 설화 마스터", isMaster: true });

    expect(getNextBadge(12)).toEqual({ badge: MYTH_BADGES[1], remaining: 8 });
    expect(getNextBadge(63)).toBeNull();
  });

  it("명예의 전당: 선택한 설화에 따라 마스터 전용 호칭을 생성하고 인기 설화를 집계한다", () => {
    expect(formatMasterTitle("place:제주돌문화공원", "한라바람")).toBe(
      "설문대할망의 가호를 받는 한라바람",
    );
    expect(formatMasterTitle("place:성산일출봉", "탐라별")).toBe(
      "설문대할망의 가호를 받는 탐라별",
    );
    expect(formatMasterTitle("yongduam", "용담")).toBe("용두암 백마의 울음을 간직한 용담");
    expect(formatMasterTitle("biyangdo-hallim", "협재")).toBe("비양도의 물결을 멈춘 협재");

    for (const meta of ALL_STAGE_LIST) {
      const prefix = getMythHonorificPrefix(meta.placeId);
      expect(prefix.trim().length).toBeGreaterThan(4);
      expect(formatMasterTitle(meta.placeId, "제주")).toContain("제주");
    }

    const rankings = getFavoriteRankings([
      ...SEED_HALL_ENTRIES,
      { ...SEED_HALL_ENTRIES[0], id: "extra-1", nickname: "추가마스터" },
    ]);
    expect(rankings[0].placeId).toBe("place:제주돌문화공원");
    expect(rankings[0].count).toBe(2);
  });
});
