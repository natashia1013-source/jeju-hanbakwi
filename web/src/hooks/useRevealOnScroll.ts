"use client";

// 화면에 들어올 때 나타나는 효과(Reveal, WordReveal)가 함께 쓰는 훅.
// 처음(서버가 그린 화면)에는 그대로 보이게 두고, 자바스크립트가 돈 뒤에만 아직 화면 아래에 있는 것을 숨깁니다.
// 그래서 자바스크립트가 막히거나 늦어도 글이 사라진 채로 남지 않습니다(휴대폰에서 개발 서버를 열 때 겪은 문제).
// 이미 화면 안에 있던 것은 숨기지 않고 그대로 둡니다.
import { useEffect, useRef, useState } from "react";

/** "static": 효과 없이 보임 · "hidden": 아직 화면 아래라 숨김 · "shown": 화면에 들어와 나타남 */
export type RevealState = "static" | "hidden" | "shown";

export function useRevealOnScroll<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [state, setState] = useState<RevealState>("static");

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    // 이미 화면 안(또는 위)에 있으면 효과 없이 그대로 둡니다.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const frame = requestAnimationFrame(() => setState("hidden"));
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("shown");
          observer.disconnect(); // 한 번 나타나면 다시 숨기지 않습니다.
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [threshold]);

  return { ref, state, hidden: state === "hidden" };
}
