"use client";

// 패턴 C · 가운데 큰 문장.
// 넓은 화면: 화면에 고정된 채 스크롤하면 낱말이 하나씩 밝아지고, 절반쯤 지나면 바탕이 흰색에서 검정으로 바뀝니다.
// 다음 구역(제주의 신들)도 검정이라 자연스럽게 이어집니다. 좁은 화면: 검정 바탕에 문장을 다 보여 줍니다.
import { useRef } from "react";
import { MYTH_CONTAINER } from "@/components/MythSection";
import { Reveal } from "@/components/Reveal";
import { useLang } from "@/hooks/useLang";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { revealedCount } from "@/lib/scroll";

export function MythStatement() {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const ref = useRef<HTMLElement>(null);
  const desktop = useIsDesktop();
  const progress = useScrollProgress(ref, "pinned");

  const lines = m.statement.split("\n").map((line) => line.split(" "));
  const total = lines.flat().length;
  const lit = desktop ? revealedCount(progress * 1.25, total) : total;
  const dark = !desktop || progress > 0.5;

  let order = 0;

  return (
    <section
      id="statement"
      ref={ref}
      // 절반쯤 지나면 흰색에서 몽환 밤 남색(night)으로. 다음 '제주의 신들'(night→midnight)로 자연스럽게 이어집니다.
      className={`scroll-mt-14 transition-colors duration-700 md:h-[180vh] ${dark ? "bg-night" : "bg-surface"}`}
    >
      <div className="py-32 md:sticky md:top-14 md:flex md:h-[calc(100vh-3.5rem)] md:items-center md:py-0">
        {/* 좁은 화면은 낱말이 밝아지는 효과가 없어서, 문장 전체가 아래에서 올라오게 합니다. */}
        <Reveal className={`${MYTH_CONTAINER} text-center`}>
          <p
            className="text-4xl font-bold leading-tight md:text-6xl"
            aria-label={m.statement.replace("\n", " ")}
          >
            {lines.map((words, li) => (
              <span key={li} className="block" aria-hidden>
                {words.map((word) => {
                  const n = order++;
                  const on = n < lit;
                  const color = dark ? (on ? "text-white" : "text-white/15") : on ? "text-ink" : "text-ink/15";
                  return (
                    <span key={n}>
                      <span className={`transition-colors duration-500 ${color}`}>{word}</span>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
