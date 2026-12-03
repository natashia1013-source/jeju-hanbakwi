"use client";

// 구역을 얼마나 지나왔는지(0 ~ 1)를 스크롤할 때마다 알려 주는 훅.
// "pinned": 고정 구역 — 화면 위에 붙은 순간 0, 고정이 풀리는 순간 1
// "pass"  : 지나가는 구역 — 화면 아래로 들어올 때 0, 위로 다 빠져나갈 때 1
// 고정 머리말 아래를 화면으로 보고 계산합니다(HEADER_HEIGHT).
import { useEffect, useState, type RefObject } from "react";
import { HEADER_HEIGHT, passProgress, pinnedProgress } from "@/lib/scroll";

export function useScrollProgress(ref: RefObject<HTMLElement | null>, mode: "pinned" | "pass"): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    // 스크롤 이벤트는 아주 자주 오므로 한 화면 그리기에 한 번만 계산합니다.
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const top = rect.top - HEADER_HEIGHT;
        const viewport = window.innerHeight - HEADER_HEIGHT;
        setProgress(
          mode === "pinned"
            ? pinnedProgress(top, rect.height, viewport)
            : passProgress(top, rect.height, viewport),
        );
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, mode]);

  return progress;
}
