"use client";

import { useEffect, useState } from "react";
import {
  applyMythAi, errorMessage, fetchAdminMythStories, previewMythAi, saveAdminMythStory, setAdminMythStoryHidden,
  type AdminMythStory, type MythAdminFilters, type MythAiPreview, type MythStoryEdit,
} from "@/lib/api";

type Result =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: AdminMythStory[]; total: number; next_cursor: string | null };

const defaultFilters: MythAdminFilters = { q: "", kind: "", area: "", visibility: "all" };

export function useAdminMythStories(token: string) {
  const [filters, setFilters] = useState(defaultFilters);
  const [version, setVersion] = useState(0);
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  const cursor = cursors[cursors.length - 1];
  const [result, setResult] = useState<Result>({ status: "loading" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetchAdminMythStories(token, filters, cursor, controller.signal).then(
      (response) => { if (!controller.signal.aborted) setResult({ status: "ready", ...response }); },
      (err) => { if (!controller.signal.aborted) setResult({ status: "error", message: errorMessage(err) }); },
    );
    return () => controller.abort();
  }, [token, filters, cursor, version]);

  function reload() {
    setResult({ status: "loading" });
    setVersion((current) => current + 1);
  }

  function search(next: MythAdminFilters) {
    setFilters(next);
    setCursors([null]);
    reload();
  }

  function nextPage() {
    if (result.status !== "ready" || !result.next_cursor) return;
    setCursors([...cursors, result.next_cursor]);
    setResult({ status: "loading" });
  }

  function previousPage() {
    if (cursors.length === 1) return;
    setCursors(cursors.slice(0, -1));
    setResult({ status: "loading" });
  }

  async function change(action: () => Promise<AdminMythStory>, message: string) {
    setPending(true);
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      setCursors([null]);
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
    result, pending, error, notice, search, reload, page: cursors.length, nextPage, previousPage,
    save: (values: MythStoryEdit, id: string, isNew: boolean) =>
      change(() => saveAdminMythStory(token, values, id, isNew), isNew ? "설화를 등록했어요." : "수정 내용을 저장했어요."),
    toggleHidden: (story: AdminMythStory) =>
      change(() => setAdminMythStoryHidden(token, story.id, !story.hidden), story.hidden ? "설화를 다시 공개했어요." : "설화를 숨겼어요."),
  };
}

export function useMythAi(token: string, onApplied: () => void) {
  const [preview, setPreview] = useState<MythAiPreview | null>(null);
  const [pending, setPending] = useState<"preview" | "apply" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function generate(text: string) {
    if (!text.trim() || pending) return;
    setPending("preview");
    setPreview(null);
    setError("");
    setNotice("");
    try {
      setPreview(await previewMythAi(token, text.trim()));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(null);
    }
  }

  async function apply() {
    if (!preview?.ticket || pending) return;
    setPending("apply");
    setError("");
    try {
      const { applied } = await applyMythAi(token, preview);
      setPreview(null);
      setNotice(`설화 ${applied}편의 변경을 적용했어요.`);
      onApplied();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(null);
    }
  }

  return {
    preview, pending, error, notice, generate, apply,
    cancel: () => { setPreview(null); setError(""); },
  };
}
