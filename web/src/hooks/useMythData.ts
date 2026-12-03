"use client";

// 신화 화면의 데이터(이야기·패키지·신)를 서버에서 받아 오고, 불러오는 중 · 다 받음 · 오류 상태를 들고 있습니다.
// 화면을 떠나면 받던 요청을 취소해서, 사라진 화면의 상태를 바꾸려다 생기는 문제를 막습니다.
import { useCallback, useEffect, useState } from "react";
import { fetchMythData, type MythData } from "@/lib/api";

export type MythDataState =
  | { status: "loading" }
  | { status: "ready"; data: MythData }
  | { status: "error"; message: string };

export function useMythData() {
  const [state, setState] = useState<MythDataState>({ status: "loading" });
  // 값이 바뀌면 다시 받아 옵니다("다시 시도" 버튼).
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMythData(controller.signal)
      .then((data) => setState({ status: "ready", data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: err instanceof Error ? err.message : "알 수 없는 오류가 났어요." });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
