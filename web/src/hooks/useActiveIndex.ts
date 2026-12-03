"use client";

// 스크롤할 때마다 "지금 화면 가운데를 지난 구역"의 번호를 알려 주는 훅.
// 패키지 고정 스크롤과 왼쪽 진행 표시가 함께 씁니다.
import { useEffect, useState } from "react";
import { currentSectionIndex } from "@/lib/scroll";

/** getElements: 순서대로 살펴볼 요소들을 돌려주는 함수(렌더마다 바뀌지 않게 넘겨 주세요) */
export function useActiveIndex(getElements: () => (Element | null)[]): number {
  const [active, setActive] = useState(0);

  useEffect(() => {
    let frame = 0;
    // 스크롤 이벤트는 아주 자주 오므로 한 화면 그리기에 한 번만 계산합니다.
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const tops = getElements().map((el) =>
          el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY,
        );
        const i = currentSectionIndex(tops, window.innerHeight / 2);
        if (i >= 0) setActive(i);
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
  }, [getElements]);

  return active;
}
