// 스크롤 위치로 "지금 보고 있는 구역"과 "구역을 얼마나 지나왔는지"를 계산하는 순수 함수.
// 화면 없이 테스트하려고 DOM 을 읽는 부분(훅·컴포넌트)과 나눴습니다.

/** 고정 머리말 높이(px). layout 의 머리말 h-14 와 같아야 합니다. */
export const HEADER_HEIGHT = 56;

/** 0 보다 작으면 0, 1 보다 크면 1 */
export function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n));
}

/**
 * 각 구역의 화면 기준 위쪽 좌표(tops)와 기준선(line, 보통 화면 높이의 절반)을 받아
 * 기준선을 이미 지나간 구역 중 마지막 것의 번호를 돌려줍니다.
 * 아무 구역도 기준선에 닿지 않았으면 0(첫 구역), 구역이 없으면 -1.
 */
export function currentSectionIndex(tops: number[], line: number): number {
  if (tops.length === 0) return -1;
  let current = 0;
  tops.forEach((top, i) => {
    if (top <= line) current = i;
  });
  return current;
}

/**
 * 고정(sticky) 구역의 진행도.
 * 구역 위가 화면 위에 닿으면 0, 구역 아래가 화면 아래에 닿으면(고정이 풀리면) 1.
 */
export function pinnedProgress(top: number, height: number, viewport: number): number {
  const distance = height - viewport;
  if (distance <= 0) return top <= 0 ? 1 : 0;
  return clamp01(-top / distance);
}

/**
 * 화면을 지나가는 구역의 진행도.
 * 구역 위가 화면 아래로 들어오면 0, 구역 아래가 화면 위로 빠져나가면 1.
 */
export function passProgress(top: number, height: number, viewport: number): number {
  return clamp01((viewport - top) / (viewport + height));
}

/** 진행도 → 지금 보여 줄 항목 번호(0 ~ n-1). 항목이 없으면 -1 */
export function stepIndex(progress: number, n: number): number {
  if (n <= 0) return -1;
  return Math.min(n - 1, Math.floor(clamp01(progress) * n));
}

/** 진행도 → 켜진 항목 수(1 ~ n). 처음에 하나는 켜 두고, 진행도 1 이 되기 전에 모두 켜집니다. */
export function revealedCount(progress: number, n: number): number {
  if (n <= 0) return 0;
  return Math.min(n, 1 + Math.floor(clamp01(progress) * n));
}
