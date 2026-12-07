"use client";

// 탐색 화면의 신화·전설 이야기를 서버에서 받아 오고, 불러오는 중 · 다 받음 · 오류 상태를 들고 있습니다.
// 화면을 떠나면 받던 요청을 취소해서, 사라진 화면의 상태를 바꾸려다 생기는 문제를 막습니다.
import { useCallback, useEffect, useState } from "react";
import { errorMessage, fetchMythStories, fetchMythStoryPage, type PublicMythPage } from "@/lib/api";
import type { MythKind, MythStory } from "@/lib/myth-stories";

export type MythStoriesState =
  | { status: "loading" }
  | { status: "ready"; stories: MythStory[] }
  | { status: "error"; message: string };

export function useMythStories() {
  const [state, setState] = useState<MythStoriesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0); // 바뀌면 다시 받아 옵니다("다시 시도")

  useEffect(() => {
    const controller = new AbortController();
    fetchMythStories(controller.signal)
      .then((stories) => setState({ status: "ready", stories }))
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

// 검색 조건이 바뀌면 부르는 화면이 key를 바꿔 첫 페이지부터 시작합니다.
export function useMythStoryPages(q: string, area: string | null, limit: number, kind?: MythKind, firstPage?: PublicMythPage) {
  const [request, setRequest] = useState<{ cursor: string | null } | null>(firstPage ? null : { cursor: null });
  const [page, setPage] = useState<PublicMythPage | null>(firstPage ?? null);
  const [loading, setLoading] = useState(!firstPage);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    const { cursor } = request;
    fetchMythStoryPage({ q, area, kind, limit }, cursor, controller.signal).then(
      (next) => {
        if (controller.signal.aborted) return;
        setPage((current) => {
          if (!cursor || !current) return next;
          const loaded = new Set(current.stories.map((story) => story.id));
          return { ...next, stories: [...current.stories, ...next.stories.filter((story) => !loaded.has(story.id))] };
        });
        setLoading(false);
      },
      (err: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(err));
        setLoading(false);
      },
    );
    return () => controller.abort();
  }, [q, area, limit, kind, request]);

  function load(cursor: string | null) {
    setLoading(true);
    setError("");
    setRequest({ cursor });
  }

  return {
    page, loading, error,
    retry: () => load(request?.cursor ?? null),
    showMore: () => { if (!loading && page?.nextCursor) load(page.nextCursor); },
  };
}
