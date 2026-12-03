"use client";

import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ChatCards, ChatItinerary } from "@/components/ChatResults";
import { Loading } from "@/components/States";
import { btnOutline, btnPrimary, card, inputClass } from "@/components/ui";
import { useChat } from "@/hooks/useChat";
import { CHAT } from "@/lib/brand";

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
            <div className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-card bg-sand p-4">
              <p className="text-xs font-semibold text-muted">{CHAT.you}</p>{question}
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
  const { loading, token, configured, signInWithGoogle, email } = useAuth();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold">{CHAT.name}</h1>
        <p className="text-muted">{CHAT.description}</p>
      </header>
      {loading ? <Loading text={CHAT.loginLoading} /> : token ? <Conversation key={email ?? token} token={token} /> : (
        <div className={`${card} space-y-3 p-5`}>
          <p>{configured ? CHAT.loginHint : CHAT.loginUnavailable}</p>
          {configured && <button className={btnPrimary} onClick={() => signInWithGoogle("/guide")}>{CHAT.login}</button>}
        </div>
      )}
    </div>
  );
}

export default function GuideLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <>
      <div hidden={pathname !== "/guide"}><Guide /></div>
      {children}
    </>
  );
}
