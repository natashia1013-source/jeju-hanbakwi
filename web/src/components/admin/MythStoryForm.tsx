"use client";

import { useRef, useState, type FormEvent } from "react";
import type { AdminMythStory, MythStoryEdit } from "@/lib/api";
import { MYTH_AREAS, MYTH_KINDS } from "@/lib/myth-stories";

const field = "w-full rounded-card border border-line bg-white p-2 text-ink";
const optionalFields = [
  ["public_title", "공공데이터 원제"],
  ["caution", "유의점"],
  ["image_url", "삽화 주소"],
  ["image_alt", "삽화 대체 설명"],
  ["image_credit", "삽화 저작자"],
  ["image_license", "삽화 이용 조건"],
  ["image_source_url", "삽화 출처 주소"],
] as const;

type Props = {
  story?: AdminMythStory;
  pending: boolean;
  onCancel: () => void;
  onSave: (values: MythStoryEdit, id: string, isNew: boolean) => Promise<boolean>;
};

export function MythStoryForm({ story, pending, onCancel, onSave }: Props) {
  const [sources, setSources] = useState(() =>
    (story?.sources ?? []).map((source, key) => ({ ...source, key })),
  );
  const nextKey = useRef(sources.length);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const optional = (key: string) => text(key) || null;
    const saved = await onSave({
      title: text("title"),
      hero: text("hero"),
      kind: text("kind"),
      place: optional("place"),
      region: optional("region"),
      area: optional("area"),
      summary: text("summary"),
      story: text("story"),
      sort_order: Number(text("sort_order")),
      keywords: text("keywords").split(",").map((word) => word.trim()).filter(Boolean),
      public_title: optional("public_title"),
      caution: optional("caution"),
      image_url: optional("image_url"),
      image_alt: text("image_alt"),
      image_credit: optional("image_credit"),
      image_license: optional("image_license"),
      image_source_url: optional("image_source_url"),
      sources: sources.map(({ key }) => ({ title: text(`source-title-${key}`), url: optional(`source-url-${key}`) })),
    }, story?.id ?? text("id"), !story);
    if (saved) onCancel();
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-card border border-line bg-white p-4">
      <h2 className="text-xl font-bold">{story ? `${story.title} 수정` : "새 설화 등록"}</h2>
      <fieldset disabled={pending} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label>식별자 <input name="id" className={field} defaultValue={story?.id} readOnly={!!story} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} /></label>
          <label>제목 <input name="title" className={field} defaultValue={story?.title} required maxLength={200} /></label>
          <label>주인공 <input name="hero" className={field} defaultValue={story?.hero} required maxLength={200} /></label>
          <label>종류
            <select name="kind" className={field} defaultValue={story?.kind ?? "전설"}>
              {MYTH_KINDS.map((kind) => <option key={kind}>{kind}</option>)}
            </select>
          </label>
          <label>장소 <input name="place" className={field} defaultValue={story?.place ?? ""} /></label>
          <label>행정 지역
            <select name="region" className={field} defaultValue={story?.region ?? ""}>
              <option value="">미지정</option><option>제주시</option><option>서귀포시</option>
            </select>
          </label>
          <label>권역
            <select name="area" className={field} defaultValue={story?.area ?? ""}>
              <option value="">섬 전체</option>
              {MYTH_AREAS.map((area) => <option key={area}>{area}</option>)}
            </select>
          </label>
          <label>표시 순서 <input name="sort_order" type="number" className={field} defaultValue={story?.sort_order ?? 0} required /></label>
        </div>
        <label className="block">키워드 (쉼표로 구분) <input name="keywords" className={field} defaultValue={story?.keywords.join(", ")} /></label>
        <label className="block">요약 <textarea name="summary" className={field} defaultValue={story?.summary} maxLength={2000} rows={2} /></label>
        <label className="block">본문 <textarea name="story" className={field} defaultValue={story?.story} required maxLength={30000} rows={8} /></label>
        <details>
          <summary className="cursor-pointer font-semibold">삽화와 유의점</summary>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {optionalFields.map(([name, label]) => (
              <label key={name}>{label} <input name={name} className={field} defaultValue={story?.[name] ?? ""} /></label>
            ))}
          </div>
        </details>
        <fieldset className="space-y-2">
          <legend className="font-semibold">설화 출처</legend>
          {sources.map(({ key, title, url }) => (
            <div key={key} className="flex flex-wrap items-end gap-2">
              <label className="flex-1">자료 이름 <input name={`source-title-${key}`} className={field} defaultValue={title} required /></label>
              <label className="flex-1">자료 주소 <input name={`source-url-${key}`} type="url" className={field} defaultValue={url ?? ""} /></label>
              <button type="button" className="p-2 underline" onClick={() => setSources(sources.filter((source) => source.key !== key))}>출처 지우기</button>
            </div>
          ))}
          <button type="button" className="text-primary underline" onClick={() => {
            const key = nextKey.current++;
            setSources([...sources, { key, title: "", url: null }]);
          }}>출처 추가</button>
        </fieldset>
        <div className="flex gap-3">
          <button type="submit" className="rounded-pill bg-primary px-5 py-2 font-bold text-white">{pending ? "저장 중…" : story ? "수정 저장" : "등록하고 공개"}</button>
          <button type="button" className="px-3 py-2 underline" onClick={onCancel}>닫기</button>
        </div>
      </fieldset>
    </form>
  );
}
