"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Bookmark, Wand2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ChatCards, ChatItinerary } from "@/components/ChatResults";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, inputClass } from "@/components/ui";
import { useChat } from "@/hooks/useChat";
import { CHAT } from "@/lib/brand";
import {
  buildBookmarkGuidePrompt,
  groupBookmarksByRegion,
  groupBookmarksByTheme,
  useMythBookmarks,
} from "@/lib/myth-bookmarks";
import {
  PRIVACY_CONSENT_SUMMARY,
  canProceedWithConsent,
  saveConsentRecord,
} from "@/lib/privacy";

function BookmarkPromptCard({
  onSelectPrompt,
  isLoggedIn,
}: {
  onSelectPrompt?: (prompt: string) => void;
  isLoggedIn: boolean;
}) {
  const { bookmarks } = useMythBookmarks();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "theme" ? "theme" : "region";
  const initialGroup = searchParams.get("group") ?? "전체";
  const [mode, setMode] = useState<"region" | "theme">(initialMode);
  const [selectedGroup, setSelectedGroup] = useState<string>(initialGroup);
  const [copied, setCopied] = useState(false);

  const groups = useMemo(
    () => (mode === "region" ? groupBookmarksByRegion(bookmarks) : groupBookmarksByTheme(bookmarks)),
    [bookmarks, mode],
  );

  const activeBookmarks = useMemo(() => {
    if (selectedGroup === "전체") return bookmarks;
    const found = groups.find((g) => g.label === selectedGroup);
    return found ? found.items : bookmarks;
  }, [bookmarks, groups, selectedGroup]);

  const activeGroupLabel = selectedGroup === "전체" ? undefined : selectedGroup;
  const promptText = useMemo(
    () => buildBookmarkGuidePrompt(activeBookmarks, activeGroupLabel),
    [activeBookmarks, activeGroupLabel],
  );

  if (bookmarks.length === 0) {
    return (
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4 text-sm`}>
        <p className="flex items-center gap-2 text-muted">
          <Bookmark size={16} className="shrink-0 text-secondary" aria-hidden="true" />
          설화를 북마크로 찜해 두면 AI 가이드에서 찜한 설화 기반 맞춤 코스를 바로 추천받을 수 있어요.
        </p>
        <Link href="/mypage" className="text-xs font-bold text-secondary underline">
          마이페이지 보기
        </Link>
      </div>
    );
  }

  return (
    <section aria-label="찜한 설화로 코스 추천받기" className={`${card} space-y-3 p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bookmark size={16} className="text-secondary" aria-hidden="true" />
          <h2 className="text-sm font-bold text-ink">
            찜한 설화로 코스 추천받기 ({bookmarks.length}편)
          </h2>
        </div>
        <div className="flex gap-1 text-xs">
          <button
            type="button"
            aria-pressed={mode === "region"}
            onClick={() => {
              setMode("region");
              setSelectedGroup("전체");
            }}
            className="rounded-pill border border-line px-2.5 py-1 font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            위치별
          </button>
          <button
            type="button"
            aria-pressed={mode === "theme"}
            onClick={() => {
              setMode("theme");
              setSelectedGroup("전체");
            }}
            className="rounded-pill border border-line px-2.5 py-1 font-semibold aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            내용별
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          aria-pressed={selectedGroup === "전체"}
          onClick={() => setSelectedGroup("전체")}
          className="rounded-pill border border-line bg-island-sky/35 px-3 py-1 text-xs font-semibold text-ink aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white"
        >
          전체 ({bookmarks.length})
        </button>
        {groups.map((g) => (
          <button
            key={g.label}
            type="button"
            aria-pressed={selectedGroup === g.label}
            onClick={() => setSelectedGroup(g.label)}
            className="rounded-pill border border-line bg-island-sky/35 px-3 py-1 text-xs font-semibold text-ink aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white"
          >
            {g.label} ({g.items.length})
          </button>
        ))}
      </div>

      <p className="rounded-2xl bg-island-sky/35 px-3.5 py-2.5 text-xs leading-relaxed text-ocean-ink">
        {promptText}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/mypage" className="text-xs font-semibold text-muted underline hover:text-ink">
          마이페이지에서 찜 목록 정리
        </Link>
        {isLoggedIn && onSelectPrompt ? (
          <button
            type="button"
            onClick={() => onSelectPrompt(promptText)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark"
          >
            <Wand2 size={13} aria-hidden="true" />
            이 찜한 설화로 질문 채우기
          </button>
        ) : (
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(promptText);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
              } catch {
                // ignore clipboard failure
              }
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-line px-3.5 text-xs font-bold text-ink hover:bg-island-sky/40"
          >
            <Wand2 size={13} aria-hidden="true" />
            {copied ? "질문 복사됨 (로그인 후 붙여넣기)" : "추천 질문 복사"}
          </button>
        )}
      </div>
    </section>
  );
}

function Conversation({ token }: { token: string }) {
  const { turns, pending, error, needsKey, send } = useChat(token);
  const { bookmarks } = useMythBookmarks();
  const searchParams = useSearchParams();
  const fromBookmarks = searchParams.get("from") === "bookmarks";
  const initialDraft = useMemo(() => {
    if (!fromBookmarks || bookmarks.length === 0) return "";
    const mode = searchParams.get("mode") === "theme" ? "theme" : "region";
    const group = searchParams.get("group");
    if (group) {
      const grouped = mode === "region" ? groupBookmarksByRegion(bookmarks) : groupBookmarksByTheme(bookmarks);
      const found = grouped.find((g) => g.label === group);
      if (found) return buildBookmarkGuidePrompt(found.items, group);
    }
    return buildBookmarkGuidePrompt(bookmarks);
  }, [fromBookmarks, bookmarks, searchParams]);
  const [draft, setDraft] = useState(initialDraft);
  const [key, setKey] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await send(draft, key)) setDraft("");
  }

  return (
    <div className="space-y-4">
      <BookmarkPromptCard isLoggedIn onSelectPrompt={(prompt) => setDraft(prompt)} />
      {turns.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {CHAT.prompts.map((prompt) => (
            <button key={prompt} className={btnOutline} type="button" disabled={!!pending}
              onClick={() => setDraft(prompt)}>{prompt}</button>
          ))}
        </div>
      )}
      <div role="log" aria-label={CHAT.history} className="space-y-4">
        {turns.map(({ question, reply }, index) => (
          <div key={index} className="space-y-2">
            <div className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-card bg-day-sky p-4 text-ocean-ink">
              <p className="text-xs font-semibold">{CHAT.you}</p>{question}
            </div>
            <div className={`${card} space-y-3 p-4`}>
              <p className="text-xs font-semibold text-primary">{CHAT.name}</p>
              <p className="whitespace-pre-wrap break-words">{reply.answer}</p>
              <ChatCards cards={reply.cards} />
              {!!reply.itinerary.length && <section><h2 className="mb-2 font-bold">{CHAT.freePlan}</h2>
                <ChatItinerary days={reply.itinerary} /></section>}
            </div>
          </div>
        ))}
        {pending && <Loading text={CHAT.waiting} />}
      </div>
      {error && <p role="alert" className={`${card} border-primary p-3 text-sm`}>{error}</p>}
      <form onSubmit={submit} className={`${card} grid gap-3 p-4`}>
        {needsKey && (
          <label className="grid gap-1 text-sm">
            {CHAT.key}
            <input className={inputClass} type="password" autoComplete="off" maxLength={200}
              value={key} onChange={(event) => setKey(event.target.value)} disabled={!!pending} />
          </label>
        )}
        <label className="grid gap-1 text-sm font-semibold">
          {CHAT.question}
          <textarea className={inputClass} rows={2} maxLength={2000} value={draft}
            onChange={(event) => setDraft(event.target.value)} disabled={!!pending} />
        </label>
        <button className={`${btnPrimary} justify-self-end`} disabled={!draft.trim() || !!pending || (needsKey && !key.trim())}>
          {CHAT.send}
        </button>
      </form>
    </div>
  );
}

function Guide() {
  const { loading, token, configured, signInWithGoogle, userId } = useAuth();
  const [loginError, setLoginError] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const canLogin = canProceedWithConsent(agreed);
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-2 rounded-card bg-midnight p-5 text-star md:p-8">
        <h1 className="text-3xl font-extrabold">{CHAT.name}</h1>
        <p className="text-star/85">{CHAT.description}</p>
      </header>
      {loading ? <Loading text={CHAT.loginLoading} /> : token ? <Conversation key={userId} token={token} /> : (
        <div className="space-y-4">
          <BookmarkPromptCard isLoggedIn={false} />
          <div className={`${card} space-y-4 p-5`}>
          <p>{configured ? CHAT.loginHint : CHAT.loginUnavailable}</p>
          {configured && (
            <>
              <div className="space-y-2 rounded-card border border-line bg-sand/40 p-4 text-sm">
                <p className="font-bold">{PRIVACY_CONSENT_SUMMARY.title}</p>
                <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
                  <li>수집 항목: {PRIVACY_CONSENT_SUMMARY.items}</li>
                  <li>이용 목적: {PRIVACY_CONSENT_SUMMARY.purpose}</li>
                  <li>보유 기간: {PRIVACY_CONSENT_SUMMARY.retention}</li>
                </ul>
                <p className="text-xs text-muted">{PRIVACY_CONSENT_SUMMARY.refusal}</p>
                <div className="pt-1">
                  <Link href="/privacy" className="text-xs font-semibold text-primary underline">
                    {PRIVACY_CONSENT_SUMMARY.policyLinkLabel}
                  </Link>
                </div>
              </div>
              <label className="flex cursor-pointer items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-primary"
                  checked={agreed}
                  onChange={(event) => setAgreed(event.target.checked)}
                />
                <span>{PRIVACY_CONSENT_SUMMARY.checkboxLabel}</span>
              </label>
              {!canLogin && (
                <p className="text-xs text-muted">{PRIVACY_CONSENT_SUMMARY.requiredHint}</p>
              )}
              <button
                type="button"
                className={`${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}
                disabled={!canLogin}
                onClick={() => {
                  if (!canProceedWithConsent(agreed)) return;
                  setLoginError(false);
                  saveConsentRecord();
                  void signInWithGoogle("/guide").catch(() => setLoginError(true));
                }}
              >
                {CHAT.login}
              </button>
            </>
          )}
          {loginError && <p role="alert">{CHAT.loginUnavailable}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function GuideLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div hidden={pathname !== "/guide"} className="island-guide bg-island-sky px-4 pb-16 pt-10 md:pt-16">
        <Suspense fallback={<Loading text={CHAT.loginLoading} />}>
          <Guide />
        </Suspense>
      </div>
      {children}
    </>
  );
}
