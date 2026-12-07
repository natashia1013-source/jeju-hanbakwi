"use client";

// 패턴 A · 고정 첫 화면.
// 넓은 화면: 큰 사진 카드가 화면에 고정된 채, 스크롤하면 제목이 한 줄씩 나타나고 마지막에 설명과 버튼이 나옵니다.
// 좁은 화면: 고정하지 않고 모두 처음부터 보여 줍니다.
import { useRef } from "react";
import { MythImage } from "@/components/MythImage";
import { useLang } from "@/hooks/useLang";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { MYTH_HERO_IMAGE } from "@/lib/myth-images";
import { revealedCount } from "@/lib/scroll";

export function MythHero() {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const ref = useRef<HTMLElement>(null);
  const desktop = useIsDesktop();
  const progress = useScrollProgress(ref, "pinned");
  const lines = m.heroLines;
  // 고정 구간의 앞 2/3 동안 제목이 다 나오고, 나머지는 다 나온 화면을 잠시 머물게 합니다.
  const shown = desktop ? revealedCount(progress * 1.5, lines.length) : lines.length;
  const done = shown >= lines.length;

  // 넓은 화면: 스크롤 진행에 맞춰 나타남(transition).
  // 좁은 화면: 고정하지 않으므로, 화면을 열 때 배지 → 제목 줄 → 설명이 차례로 올라옵니다(CSS animate-intro).
  const fade = (visible: boolean) =>
    `motion-safe:transition motion-safe:duration-700 ${visible ? "opacity-100" : "translate-y-6 opacity-0"}`;
  /** order: 좁은 화면에서 나오는 차례(0 = 배지) */
  const show = (visible: boolean, order: number) =>
    desktop
      ? { className: fade(visible) }
      : { className: "motion-safe:animate-intro", style: { animationDelay: `${300 + order * 120}ms` } };
  const badge = show(true, 0);
  const rest = show(done, lines.length + 1);

  return (
    <section id="intro" ref={ref} className="scroll-mt-14 md:h-[160vh]">
      <div className="py-4 md:sticky md:top-14 md:flex md:h-[calc(100vh-3.5rem)] md:items-center">
        <div className="mx-auto w-full max-w-[1680px] px-3 sm:px-6 lg:px-10">
          {/* 창 너비에 맞춰 16:9 설문대할망 일러스트가 넓게 펼쳐지도록 반응형 비율을 맞춥니다. */}
          <div className="relative flex min-h-[68vh] w-full items-end overflow-hidden rounded-card shadow-xl shadow-ink/10 motion-safe:animate-intro md:min-h-0 md:aspect-[16/9] md:max-h-[calc(100vh-5.5rem)]">
            <MythImage
              src={MYTH_HERO_IMAGE}
              alt={m.heroPhoto}
              label={m.heroPhoto}
              tone="brand"
              labelAt="top"
              lazy={false}
              className="absolute inset-0 h-full w-full object-[65%_22%] p-0"
            />
            {/* 그림 위 흰 글자가 잘 읽히도록 아래·왼쪽을 어둡게 덮습니다. */}
            <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/30 to-transparent md:bg-linear-to-tr" />
            <span className="absolute right-4 top-4 rounded-pill bg-ink/40 px-2.5 py-1 text-[11px] text-white/80">{m.aiImage}</span>
            <div className="relative max-w-3xl space-y-6 p-6 pb-14 text-white md:p-14">
              <span
                style={badge.style}
                className={`inline-block rounded-pill bg-cotton px-3 py-1 text-xs font-semibold text-ink ${badge.className}`}
              >
                {m.badge}
              </span>
              <h1 className="text-4xl font-bold leading-tight md:text-6xl" aria-label={lines.join(" ")}>
                {lines.map((line, i) => {
                  const s = show(i < shown, i + 1);
                  return (
                    <span key={line} aria-hidden style={s.style} className={`block ${s.className}`}>
                      {line}
                    </span>
                  );
                })}
              </h1>
              <div style={rest.style} className={`space-y-6 ${rest.className}`}>
                <p className="whitespace-pre-line text-white/80 md:text-lg">{m.heroBody}</p>
                <a
                  href="#packages"
                  className="inline-flex rounded-pill bg-isle px-6 py-3 font-bold text-midnight hover:bg-sea"
                >
                  {m.heroCta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
