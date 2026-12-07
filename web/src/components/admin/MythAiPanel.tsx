"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { useMythAi } from "@/hooks/useAdminMythStories";
import type { MythAiChange } from "@/lib/api";
import { MYTH_AI } from "@/lib/brand";

const button = "rounded-pill bg-primary px-4 py-2 font-bold text-white disabled:opacity-50";
const labels: Record<string, string> = {
  title: "제목", kind: "종류", hero: "주인공", region: "행정 지역", area: "권역",
  summary: "요약", story: "본문", place: "장소", keywords: "키워드", sources: "출처",
  caution: "유의점", sort_order: "표시 순서", hidden: "공개 상태",
};

function formatValue(field: string, value: MythAiChange["after"][string] | undefined) {
  if (field === "hidden") return value ? "숨김" : "공개";
  if (Array.isArray(value)) return value.map((item) =>
    typeof item === "string" ? item : [item.title, item.url].filter(Boolean).join(" · "),
  ).join(", ") || "비어 있음";
  return value == null || value === "" ? "비어 있음" : String(value);
}

function ChangePreview({ change }: { change: MythAiChange }) {
  const { before, after } = change;
  const operation = !before ? "추가 · 숨김 등록" : after.hidden === true ? (change.keep_id ? "중복 숨김" : "숨김") : "수정";
  const fields = Object.keys(after).filter((field) => field in labels && (
    before || (after[field] !== null && after[field] !== "" && (!Array.isArray(after[field]) || after[field].length))
  ));

  return (
    <details className="rounded-card border border-line bg-white p-3">
      <summary className="cursor-pointer font-semibold">
        {operation} · {String(after.title ?? before?.title ?? change.id)}
        <span className="ml-2 text-sm font-normal text-muted">{fields.map((field) => labels[field]).join(", ")}</span>
      </summary>
      <p className="mt-2 text-sm text-muted">{change.id}{change.keep_id && ` · 유지할 항목 ${change.keep_id}`}</p>
      <dl className="mt-2 grid gap-2 text-sm">
        {fields.map((field) => (
          <div key={field}>
            <dt className="font-bold">{labels[field]}</dt>
            {before && <dd className="whitespace-pre-wrap break-words text-muted">이전 {formatValue(field, before[field])}</dd>}
            <dd className="whitespace-pre-wrap break-words">{before && "변경 후 "}{formatValue(field, after[field])}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

export function MythAiPanel({ token, onApplied, disabled }: { token: string; onApplied: () => void; disabled: boolean }) {
  const [instruction, setInstruction] = useState("");
  const ai = useMythAi(token, onApplied);
  const busy = Boolean(ai.pending);

  return (
    <section className="space-y-4 rounded-card border border-line bg-white p-4" aria-labelledby="myth-ai-title">
      <h2 id="myth-ai-title" className="text-xl font-bold">{MYTH_AI.title}</h2>
      <form className="space-y-3" onSubmit={(event) => {
        event.preventDefault();
        void ai.generate(instruction);
      }}>
        <label className="grid gap-1" htmlFor="myth-ai-command">AI 명령
          <textarea id="myth-ai-command" value={instruction} onChange={(event) => { ai.cancel(); setInstruction(event.target.value); }}
            className="w-full rounded-card border border-line p-3 text-ink" rows={3} maxLength={2000} disabled={busy || disabled} required />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {MYTH_AI.prompts.map(({ label, text }) => (
            <button key={label} type="button" disabled={busy || disabled}
              className="rounded-pill border border-line px-3 py-1 text-sm disabled:opacity-50"
              onClick={() => { ai.cancel(); setInstruction(text); }}>{label}</button>
          ))}
          <button type="submit" className={button} disabled={busy || disabled || !instruction.trim()}>변경안 생성</button>
        </div>
      </form>
      {busy && <p role="status" className="flex items-center gap-2">
        <LoaderCircle aria-hidden size={18} className="animate-spin" />
        {ai.pending === "preview" ? MYTH_AI.working : "변경을 저장하고 있습니다…"}
      </p>}
      {ai.error && <p role="alert" className="text-ink">{ai.error}</p>}
      {ai.notice && <p role="status">{ai.notice}</p>}
      {ai.preview && <section className="space-y-3 rounded-card border border-line bg-sand p-4" aria-labelledby="myth-ai-preview">
        <h3 id="myth-ai-preview" className="font-bold">{MYTH_AI.preview}</h3>
        <p className="whitespace-pre-wrap break-words">{ai.preview.summary}</p>
        {ai.preview.changes.map((change) => <ChangePreview key={change.id} change={change} />)}
        <div className="flex flex-wrap gap-2">
          {ai.preview.ticket && <button type="button" className={button} disabled={busy || disabled} onClick={() => void ai.apply()}>적용하기</button>}
          <button type="button" className="rounded-pill border border-line px-4 py-2 disabled:opacity-50" disabled={busy} onClick={ai.cancel}>취소</button>
        </div>
      </section>}
    </section>
  );
}
