// 몽환 제주의 시그니처 배경 — 페이지 위는 낮, 아래로 갈수록 노을을 지나 별이 뜨는 밤바다.
// 색 값은 globals.css 의 토큰에만 있고, 여기서는 "어느 높이에 어느 토큰"인지만 정합니다(규정: docs/design.md).

/** 그라데이션 한 칸: 토큰 이름과 위에서부터의 위치(%). */
export type Stop = { token: string; at: number };

/** 위(0%)에서 아래(100%)로. 낮과 밤 사이에 twilight 구간을 넉넉히 둬서 경계가 끊기지 않게 합니다. */
export const DAY_NIGHT_STOPS: Stop[] = [
  { token: "day-sky", at: 0 },
  { token: "day-sky-2", at: 11 },
  { token: "sea", at: 22 },
  { token: "secondary", at: 33 },
  { token: "twilight", at: 46 },
  { token: "dusk-deep", at: 58 },
  { token: "night-sea", at: 70 },
  { token: "night", at: 82 },
  { token: "night-deep", at: 92 },
  { token: "midnight", at: 100 },
];

/** CSS 세로 그라데이션 문자열. 색은 var(--color-…) 로만 가리킵니다. */
export function dayNightGradient(stops: Stop[] = DAY_NIGHT_STOPS): string {
  const parts = stops.map((s) => `var(--color-${s.token}) ${s.at}%`);
  return `linear-gradient(to bottom, ${parts.join(", ")})`;
}

/** 별 하나: 배경 안에서의 위치(%), 크기(px), 깜빡임 시작 지연(초), 따뜻한 별빛인지. */
export type Star = { x: number; y: number; size: number; delay: number; warm: boolean };

/** 별이 뜨기 시작하는 높이(%). 밤 영역(아래 약 25%)에서만 반짝입니다. */
export const STAR_TOP = 75;

/**
 * 밤 영역에 뿌릴 별 목록. 같은 seed 면 늘 같은 자리에 떠서,
 * 서버에서 그린 화면과 브라우저에서 다시 그린 화면이 어긋나지 않습니다(Math.random 을 쓰지 않는 이유).
 */
export function starField(count: number, seed = 7): Star[] {
  let state = seed >>> 0 || 1;
  // 간단한 의사난수(xorshift). 0 이상 1 미만.
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  const round = (n: number) => Math.round(n * 10) / 10;
  return Array.from({ length: Math.max(0, count) }, () => ({
    x: round(next() * 100),
    y: round(STAR_TOP + next() * (100 - STAR_TOP)),
    size: next() < 0.2 ? 3 : 2,
    delay: round(next() * 3),
    warm: next() < 0.25,
  }));
}
