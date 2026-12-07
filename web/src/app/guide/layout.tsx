"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import { ChatCards, ChatItinerary } from "@/components/ChatResults";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, inputClass } from "@/components/ui";
import { useChat } from "@/hooks/useChat";
import { CHAT } from "@/lib/brand";
import {
  PRIVACY_CONSENT_SUMMARY,
  canProceedWithConsent,
  saveConsentRecord,
} from "@/lib/privacy";

function Conversation({ token }: { token: string }) {
  const { turns, pending, error, needsKey, send } = useChat(token);
  const [draft, setDraft] = useState("");
  const [key, setKey] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await send(draft, key)) setDraft("");
  }

  return (
    <div className="space-y-4">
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
      )}
    </div>
  );
}

export default function GuideLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div hidden={pathname !== "/guide"} className="island-guide bg-island-sky px-4 pb-16 pt-10 md:pt-16">
        <Guide />
      </div>
      {children}
    </>
  );
}
