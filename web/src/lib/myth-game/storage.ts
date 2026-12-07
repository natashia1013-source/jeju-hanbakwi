"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "jeju_myth_game_cleared_v1";
const EMPTY_LIST: readonly string[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: readonly string[] = EMPTY_LIST;

function readSnapshot(): readonly string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_LIST;
      return cachedParsed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsed = parsed.filter((item): item is string => typeof item === "string");
      return cachedParsed;
    }
  } catch {
    // ignore storage errors
  }
  cachedParsed = EMPTY_LIST;
  return cachedParsed;
}

function getServerSnapshot(): readonly string[] {
  return EMPTY_LIST;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function notify() {
  listeners.forEach((fn) => fn());
}

export function useClearedStages() {
  const clearedList = useSyncExternalStore(subscribe, readSnapshot, getServerSnapshot);

  const markCleared = useCallback((placeId: string) => {
    if (typeof window === "undefined") return;
    const current = readSnapshot();
    if (current.includes(placeId)) return;
    const next = [...current, placeId];
    const serialized = JSON.stringify(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedParsed = next;
      notify();
    } catch {
      // ignore quota/private mode errors
    }
  }, []);

  return { clearedList, markCleared };
}
