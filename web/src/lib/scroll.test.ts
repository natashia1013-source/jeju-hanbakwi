import { describe, expect, it } from "vitest";
import {
  clamp01,
  currentSectionIndex,
  passProgress,
  pinnedProgress,
  revealedCount,
  stepIndex,
} from "./scroll";

describe("currentSectionIndex", () => {
  it("기준선을 지나간 마지막 구역을 고른다", () => {
    expect(currentSectionIndex([-500, 100, 900], 400)).toBe(1);
  });
  it("모두 지나갔으면 마지막 구역", () => {
    expect(currentSectionIndex([-900, -500, -100], 400)).toBe(2);
  });
  it("아직 아무 구역도 닿지 않았으면 첫 구역", () => {
    expect(currentSectionIndex([500, 900], 400)).toBe(0);
  });
  it("기준선과 딱 맞으면 지나간 것으로 본다", () => {
    expect(currentSectionIndex([0, 400], 400)).toBe(1);
  });
  it("구역이 없으면 -1", () => {
    expect(currentSectionIndex([], 400)).toBe(-1);
  });
});

describe("clamp01", () => {
  it("0 ~ 1 사이로 자른다", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.3)).toBe(0.3);
    expect(clamp01(2)).toBe(1);
  });
});

describe("pinnedProgress", () => {
  // 높이 3000 구역, 화면 1000 → 고정된 채 2000px 스크롤
  it("구역 위가 화면 위에 닿기 전에는 0", () => {
    expect(pinnedProgress(300, 3000, 1000)).toBe(0);
  });
  it("고정된 동안 0 → 1 로 늘어난다", () => {
    expect(pinnedProgress(-1000, 3000, 1000)).toBe(0.5);
  });
  it("고정이 풀린 뒤에는 1", () => {
    expect(pinnedProgress(-2500, 3000, 1000)).toBe(1);
  });
  it("구역이 화면보다 짧으면 위에 닿았는지로만 본다", () => {
    expect(pinnedProgress(10, 500, 1000)).toBe(0);
    expect(pinnedProgress(0, 500, 1000)).toBe(1);
  });
});

describe("passProgress", () => {
  it("화면 아래에 막 들어올 때 0, 위로 다 빠져나갈 때 1", () => {
    expect(passProgress(1000, 500, 1000)).toBe(0);
    expect(passProgress(-500, 500, 1000)).toBe(1);
  });
  it("가운데쯤이면 0.5", () => {
    expect(passProgress(250, 500, 1000)).toBe(0.5);
  });
});

describe("stepIndex", () => {
  it("진행도를 항목 수로 나눠 번호를 고른다", () => {
    expect(stepIndex(0, 4)).toBe(0);
    expect(stepIndex(0.3, 4)).toBe(1);
    expect(stepIndex(0.99, 4)).toBe(3);
  });
  it("진행도 1 이어도 마지막 번호를 넘지 않는다", () => {
    expect(stepIndex(1, 4)).toBe(3);
  });
  it("항목이 없으면 -1", () => {
    expect(stepIndex(0.5, 0)).toBe(-1);
  });
});

describe("revealedCount", () => {
  it("처음에도 하나는 켜 둔다", () => {
    expect(revealedCount(0, 3)).toBe(1);
  });
  it("진행할수록 하나씩 켜진다", () => {
    expect(revealedCount(0.34, 3)).toBe(2);
    expect(revealedCount(0.67, 3)).toBe(3);
  });
  it("항목 수를 넘지 않는다", () => {
    expect(revealedCount(1, 3)).toBe(3);
  });
  it("항목이 없으면 0", () => {
    expect(revealedCount(0.5, 0)).toBe(0);
  });
});
