"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Bookmark, BookmarkCheck, Wand2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ChatCards, ChatItinerary } from "@/components/ChatResults";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, inputClass } from "@/components/ui";
import { useChat } from "@/hooks/useChat";
import { useLang } from "@/hooks/useLang";
import { regionLabel } from "@/lib/i18n";
import { translateValue } from "@/lib/i18n-ui";
import {
  buildBookmarkGuidePrompt,
  groupBookmarksByRegion,
  groupBookmarksByTheme,
  useMythBookmarks,
} from "@/lib/myth-bookmarks";
import {
  createCustomPackageFromChatReply,
  useSavedMythPackages,
} from "@/lib/myth-package-builder";
import {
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
  const { lang, t } = useLang();
  const g = t.ui.guide;
  const ui = t.ui.common;
  const fmtGroup = (label: string) =>
    mode === "region" ? regionLabel(lang, label) : translateValue(ui.mythThemes, label);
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
          {g.bmEmptyHint}
        </p>
        <Link href="/mypage" className="text-xs font-bold text-secondary underline">
          {g.bmViewMypage}
        </Link>
      </div>
    );
  }

  return (
    <section aria-label={g.bmCardTitle(bookmarks.length)} className={`${card} space-y-3 p-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bookmark size={16} className="text-secondary" aria-hidden="true" />
          <h2 className="text-sm font-bold text-ink">
            {g.bmCardTitle(bookmarks.length)}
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
            {g.bmByRegion}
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
            {g.bmByTheme}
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
          {ui.all} ({bookmarks.length})
        </button>
        {groups.map((grp) => (
          <button
            key={grp.label}
            type="button"
            aria-pressed={selectedGroup === grp.label}
            onClick={() => setSelectedGroup(grp.label)}
            className="rounded-pill border border-line bg-island-sky/35 px-3 py-1 text-xs font-semibold text-ink aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white"
          >
            {fmtGroup(grp.label)} ({grp.items.length})
          </button>
        ))}
      </div>

      <p className="rounded-2xl bg-island-sky/35 px-3.5 py-2.5 text-xs leading-relaxed text-ocean-ink">
        {promptText}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/mypage" className="text-xs font-semibold text-muted underline hover:text-ink">
          {g.bmManageMypage}
        </Link>
        {isLoggedIn && onSelectPrompt ? (
          <button
            type="button"
            onClick={() => onSelectPrompt(promptText)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark"
          >
            <Wand2 size={13} aria-hidden="true" />
            {g.bmFillPrompt}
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
            {copied ? g.bmCopiedPrompt : g.bmCopyPrompt}
          </button>
        )}
      </div>
    </section>
  );
}

function Conversation({ token }: { token: string }) {
  const g = useLang().t.ui.guide;
  const { turns, pending, error, needsKey, send } = useChat(token);
  const { bookmarks } = useMythBookmarks();
  const { savePlan } = useSavedMythPackages();
  const [savedTurns, setSavedTurns] = useState<Record<number, boolean>>({});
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
          {g.prompts.map((prompt) => (
            <button key={prompt} className={btnOutline} type="button" disabled={!!pending}
              onClick={() => setDraft(prompt)}>{prompt}</button>
          ))}
        </div>
      )}
      <div role="log" aria-label={g.history} className="space-y-4">
        {turns.map(({ question, reply }, index) => (
          <div key={index} className="space-y-2">
            <div className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-card bg-day-sky p-4 text-ocean-ink">
              <p className="text-xs font-semibold">{g.you}</p>{question}
            </div>
            <div className={`${card} space-y-3 p-4`}>
              <p className="text-xs font-semibold text-primary">{g.name}</p>
              <p className="whitespace-pre-wrap break-words">{reply.answer}</p>
              <ChatCards cards={reply.cards} />
              {!!reply.itinerary.length && <section><h2 className="mb-2 font-bold">{g.freePlan}</h2>
                <ChatItinerary days={reply.itinerary} /></section>}
              {(reply.itinerary.length > 0 || reply.cards.length > 0) && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <button
                    type="button"
                    disabled={!!savedTurns[index]}
                    onClick={() => {
                      savePlan(createCustomPackageFromChatReply(question, reply));
                      setSavedTurns((prev) => ({ ...prev, [index]: true }));
                    }}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill px-4 text-xs font-bold transition ${
                      savedTurns[index]
                        ? "bg-secondary/15 text-secondary"
                        : "bg-primary text-white hover:bg-primary-dark"
                    }`}
                  >
                    <BookmarkCheck size={14} aria-hidden="true" />
                    {savedTurns[index] ? g.savedAiCourse : g.saveAiCourse}
                  </button>
                  {savedTurns[index] && (
                    <Link href="/mypage" className="text-xs font-bold text-secondary hover:underline">
                      {g.viewSavedInMypage}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {pending && <Loading text={g.waiting} />}
      </div>
      {error && <p role="alert" className={`${card} border-primary p-3 text-sm`}>{error}</p>}
      <form onSubmit={submit} className={`${card} grid gap-3 p-4`}>
        {needsKey && (
          <label className="grid gap-1 text-sm">
            {g.key}
            <input className={inputClass} type="password" autoComplete="off" maxLength={200}
              value={key} onChange={(event) => setKey(event.target.value)} disabled={!!pending} />
          </label>
        )}
        <label className="grid gap-1 text-sm font-semibold">
          {g.question}
          <textarea className={inputClass} rows={2} maxLength={2000} value={draft}
            onChange={(event) => setDraft(event.target.value)} disabled={!!pending} />
        </label>
        <button className={`${btnPrimary} justify-self-end`} disabled={!draft.trim() || !!pending || (needsKey && !key.trim())}>
          {g.send}
        </button>
      </form>
    </div>
  );
}

function Guide() {
  const g = useLang().t.ui.guide;
  const { loading, token, configured, signInWithGoogle, userId } = useAuth();
  const [loginError, setLoginError] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const canLogin = canProceedWithConsent(agreed);
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-2 rounded-card bg-midnight p-5 text-star md:p-8">
        <h1 className="text-3xl font-extrabold">{g.name}</h1>
        <p className="text-star/85">{g.description}</p>
      </header>
      {loading ? <Loading text={g.loginLoading} /> : token ? <Conversation key={userId} token={token} /> : (
        <div className="space-y-4">
          <BookmarkPromptCard isLoggedIn={false} />
          <div className={`${card} space-y-4 p-5`}>
          <p>{configured ? g.loginHint : g.loginUnavailable}</p>
          {configured && (
            <>
              <div className="space-y-2 rounded-card border border-line bg-sand/40 p-4 text-sm">
                <p className="font-bold">{g.consentTitle}</p>
                <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
                  <li>{g.consentItemsLabel}: {g.consentItems}</li>
                  <li>{g.consentPurposeLabel}: {g.consentPurpose}</li>
                  <li>{g.consentRetentionLabel}: {g.consentRetention}</li>
                </ul>
                <p className="text-xs text-muted">{g.consentRefusal}</p>
                <div className="pt-1">
                  <Link href="/privacy" className="text-xs font-semibold text-primary underline">
                    {g.consentPolicyLink}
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
                <span>{g.consentCheckbox}</span>
              </label>
              {!canLogin && (
                <p className="text-xs text-muted">{g.consentRequiredHint}</p>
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
                {g.login}
              </button>
            </>
          )}
          {loginError && <p role="alert">{g.loginUnavailable}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default function GuideLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const g = useLang().t.ui.guide;
  return (
    <>
      <div hidden={pathname !== "/guide"} className="island-guide bg-island-sky px-4 pb-16 pt-10 md:pt-16">
        <Suspense fallback={<Loading text={g.loginLoading} />}>
          <Guide />
        </Suspense>
      </div>
      {children}
    </>
  );
}
