"use client";

// 화면 왼쪽 가장자리의 세로 진행 표시(토스 첫 화면의 왼쪽 막대).
// 지금 보고 있는 구역은 길고 진하게, 나머지는 짧고 흐리게 보입니다. 누르면 그 구역으로 갑니다.
// 넓은 화면(lg, 1024px 이상)에서 보입니다. 본문은 lg 부터 양옆을 넓게 띄워 막대와 겹치지 않습니다.
// 흰 바탕과 검은 바탕을 모두 지나가므로 mix-blend-difference 로 바탕의 반대색이 되게 했습니다.
import { useCallback } from "react";
import { useActiveIndex } from "@/hooks/useActiveIndex";

export type ProgressItem = { id: string; label: string };

export function SectionProgress({ items }: { items: ProgressItem[] }) {
  const getSections = useCallback(() => items.map((it) => document.getElementById(it.id)), [items]);
  const active = useActiveIndex(getSections);

  const goTo = (id: string) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <nav
      aria-label="페이지 위치"
      className="fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 text-white mix-blend-difference lg:block"
    >
      <ol className="flex flex-col gap-3">
        {items.map((it, i) => (
          <li key={it.id}>
            <button
              type="button"
              onClick={() => goTo(it.id)}
              aria-label={it.label}
              aria-current={i === active ? "true" : undefined}
              title={it.label}
              className={`block w-1 rounded-pill transition-all duration-300 ${
                i === active ? "h-8 bg-white" : "h-3 bg-white/30 hover:bg-white/60"
              }`}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}
