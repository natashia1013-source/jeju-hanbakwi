"use client";

// 넓은 화면(768px 이상, Tailwind 의 md)인지 알려 줍니다.
// 고정 구역은 넓은 화면에서만 쓰고, 좁은 화면에서는 내용을 차례대로 쌓아 모두 보여 주기 때문입니다.
// 서버에서 그릴 때는 화면 크기를 모르므로 false(좁은 화면, 모두 보임)로 시작합니다.
import { useSyncExternalStore } from "react";

const QUERY = "(min-width: 768px)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
