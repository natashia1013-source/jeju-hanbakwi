"use client";

// 지금 고른 언어와, 언어를 바꾸는 함수를 돌려줍니다.
// 고른 언어는 브라우저(localStorage)에 남겨서 새로고침하거나 다른 화면으로 가도 그대로 유지합니다.
// 서버에서 그릴 때는 저장소를 읽을 수 없어 한국어로 시작하고, 브라우저에서 저장된 언어로 바뀝니다.
import { useCallback, useSyncExternalStore } from "react";
import { getMessages, parseLang, type Lang } from "@/lib/i18n";

const KEY = "lang";
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // 다른 탭에서 바꿨을 때
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readLang(): Lang {
  try {
    return parseLang(window.localStorage.getItem(KEY));
  } catch {
    return parseLang(null); // 개인 정보 보호 모드 등으로 저장소를 못 쓰면 한국어
  }
}

export function useLang() {
  const lang = useSyncExternalStore(subscribe, readLang, () => parseLang(null));

  const setLang = useCallback((next: Lang) => {
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // 저장하지 못해도 화면은 계속 동작해야 하므로 넘어갑니다.
    }
    listeners.forEach((fn) => fn());
  }, []);

  return { lang, setLang, t: getMessages(lang) };
}
