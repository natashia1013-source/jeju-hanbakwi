// 신화 여행 화면의 구역 틀. 바탕색은 화면 끝까지 채우고, 글은 가운데 폭(MYTH_CONTAINER) 안에 둡니다.
// 토스처럼 구역마다 바탕색(흰색 · 모래색 · 현무암 검정)을 번갈아 써서 구역을 나눕니다.

/** 글이 놓이는 가운데 폭. 넓은 화면에서는 왼쪽 진행 표시와 겹치지 않게 양옆을 더 띄웁니다. */
export const MYTH_CONTAINER = "mx-auto w-full max-w-6xl px-4 lg:px-12";

export const MYTH_TONES = {
  surface: "bg-surface text-ink",
  sand: "bg-sand text-ink",
  ink: "bg-ink text-white",
} as const;

export type MythTone = keyof typeof MYTH_TONES;

/** 고정 없이 지나가는 보통 구역 */
export function MythSection({
  id,
  tone = "surface",
  className = "",
  children,
}: {
  id: string;
  tone?: MythTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-14 py-24 md:py-40 ${MYTH_TONES[tone]} ${className}`}>
      <div className={MYTH_CONTAINER}>{children}</div>
    </section>
  );
}
