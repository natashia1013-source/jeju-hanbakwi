import { describe, expect, it } from "vitest";
import { DAY_NIGHT_STOPS, STAR_TOP, dayNightGradient, starField } from "./dayNight";

describe("낮→밤 그라데이션", () => {
  it("맨 위는 낮 하늘, 맨 아래는 자정, 위치는 위에서 아래로만 커진다", () => {
    expect(DAY_NIGHT_STOPS[0]).toEqual({ token: "day-sky", at: 0 });
    expect(DAY_NIGHT_STOPS.at(-1)).toEqual({ token: "midnight", at: 100 });
    const ats = DAY_NIGHT_STOPS.map((s) => s.at);
    expect(ats).toEqual([...ats].sort((a, b) => a - b));
    expect(new Set(ats).size).toBe(ats.length);
  });

  it("낮과 밤 사이에 노을 틸(twilight) 이음 구간이 있다", () => {
    const twilight = DAY_NIGHT_STOPS.find((s) => s.token === "twilight");
    expect(twilight?.at).toBe(46);
  });

  it("색 값을 직접 쓰지 않고 토큰(var)만 가리킨다", () => {
    const css = dayNightGradient();
    expect(css.startsWith("linear-gradient(to bottom, var(--color-day-sky) 0%")).toBe(true);
    expect(css).toContain("var(--color-twilight) 46%");
    expect(css.endsWith("var(--color-midnight) 100%)")).toBe(true);
    expect(css).not.toMatch(/#[0-9a-f]{3,6}/i);
  });
});

describe("별 뿌리기", () => {
  it("요청한 개수만큼, 모두 밤 영역(아래 25%) 안에 뜬다", () => {
    const stars = starField(40);
    expect(stars).toHaveLength(40);
    for (const s of stars) {
      expect(s.y).toBeGreaterThanOrEqual(STAR_TOP);
      expect(s.y).toBeLessThanOrEqual(100);
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.x).toBeLessThanOrEqual(100);
      expect([2, 3]).toContain(s.size);
    }
  });

  it("같은 seed 면 같은 자리(서버·브라우저 화면이 어긋나지 않음), 다른 seed 면 다른 자리", () => {
    expect(starField(10, 3)).toEqual(starField(10, 3));
    expect(starField(10, 3)).not.toEqual(starField(10, 4));
  });

  it("따뜻한 별빛과 찬 별빛이 섞여 있다", () => {
    const stars = starField(40);
    expect(stars.some((s) => s.warm)).toBe(true);
    expect(stars.some((s) => !s.warm)).toBe(true);
  });

  it("0개나 음수면 빈 목록", () => {
    expect(starField(0)).toEqual([]);
    expect(starField(-3)).toEqual([]);
  });
});
