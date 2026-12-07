"use client";

import { useEffect, useState } from "react";
import {
  errorMessage, fetchAdminMythStories, saveAdminMythStory, setAdminMythStoryHidden,
  type AdminMythStory, type MythAdminFilters, type MythStoryEdit,
} from "@/lib/api";

type Result =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminMythStory[]; total: number };

const defaultFilters: MythAdminFilters = { q: "", kind: "", area: "", visibility: "all" };

export function useAdminMythStories(token: string) {
  const [filters, setFilters] = useState(defaultFilters);
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result>({ status: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminMythStories(token, filters, controller.signal).then(
      (response) => { if (!controller.signal.aborted) setResult({ status: "ready", ...response }); },
      (err) => { if (!controller.signal.aborted) setResult({ status: "error", message: errorMessage(err) }); },
    );
    return () => controller.abort();
  }, [token, filters, version]);

  function reload() {
    setResult({ status: "loading" });
    setVersion((current) => current + 1);
  }

  function search(next: MythAdminFilters) {
    setFilters(next);
    reload();
  }

  async function change(action: () => Promise<AdminMythStory>, message: string) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      reload();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    } finally {
      setPending(false);
    }
  }

  return {
    result, pending, error, notice, search, reload,
    save: (values: MythStoryEdit, id: string, isNew: boolean) =>
      change(() => saveAdminMythStory(token, values, id, isNew), isNew ? "설화를 등록했어요." : "수정 내용을 저장했어요."),
    toggleHidden: (story: AdminMythStory) =>
      change(() => setAdminMythStoryHidden(token, story.id, !story.hidden), story.hidden ? "설화를 다시 공개했어요." : "설화를 숨겼어요."),
  };
}
