"use client";

// 패턴 D · 카드 줄 + 가로로 흐르는 카드.
// 넓은 화면: 구역이 화면을 지나가는 동안 장소 카드 줄이 스크롤에 맞춰 왼쪽으로 흘러갑니다.
// 좁은 화면: 흐르지 않고 손가락으로 가로로 밀어 봅니다.
// 카드는 테두리 없이 흰 카드와 모래색 바탕의 차이로만 나눕니다.
import { useMemo, useRef } from "react";
import { MYTH_CONTAINER } from "@/components/MythSection";
import { MythImage } from "@/components/MythImage";
import { Reveal } from "@/components/Reveal";
import { WordReveal } from "@/components/WordReveal";
import { useLang } from "@/hooks/useLang";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { placeImage } from "@/lib/myth-images";
import { mythPlaces, type MythPackage } from "@/lib/myth-packages";

export function MythPlaces({ packages }: { packages: MythPackage[] }) {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const places = useMemo(() => mythPlaces(packages), [packages]);
  const ref = useRef<HTMLElement>(null);
  const desktop = useIsDesktop();
  const progress = useScrollProgress(ref, "pass");

  // 카드 줄 너비(100%)가 화면보다 넓은 만큼을 진행도에 맞춰 왼쪽으로 옮깁니다.
  const shift = desktop ? { transform: `translateX(calc((100vw - 100% - 6rem) * ${progress}))` } : undefined;

  return (
    <section id="places" ref={ref} className="scroll-mt-14 overflow-hidden bg-surface py-24 md:py-40">
      <div className={`${MYTH_CONTAINER} space-y-4`}>
        <WordReveal text={m.placesTitle} className="text-3xl font-bold md:text-5xl" />
        <p className="max-w-xl text-muted md:text-lg">{m.placesBody}</p>
      </div>
      <div className="no-scrollbar mt-12 overflow-x-auto md:overflow-visible">
        <ul
          style={shift}
          className="flex w-max snap-x gap-4 px-4 will-change-transform lg:px-12 xl:pl-[max(3rem,calc((100vw-72rem)/2+3rem))]"
        >
          {places.map((p, i) => (
            <Reveal
              as="li"
              key={p.place}
              delay={Math.min(i, 3) * 100}
              className="w-64 shrink-0 snap-start overflow-hidden rounded-card border border-line bg-surface md:w-72"
            >
              <MythImage src={placeImage(p.place)} alt={p.place} label={p.place} className="h-44 w-full" />
              <div className="space-y-1 p-5">
                <p className="text-xs font-semibold text-muted">{p.myth}</p>
                <h3 className="text-lg font-bold">{p.place}</h3>
                <p className="text-sm text-muted">{p.story}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
