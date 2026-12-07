"use client";

// 신화·전설 이야기 카드 한 장. 신화 여행 화면(이야기 20개)과 탐색 화면에서 같이 씁니다.
// placeFirst 면 장소(관광지) 이름을 큰 제목으로, 이야기 제목을 그 아래에 둡니다 — 탐색은 "어디에 가면 어떤 설화가 있나"를 보여 주기 때문입니다.
// 사진을 못 불러오면 단색 사진 자리(PhotoSlot)로 바꿔서, 사진 하나 때문에 카드가 깨지지 않게 합니다.
import { useState } from "react";
import { Bookmark, Info, MapPin } from "lucide-react";
import { PhotoSlot } from "@/components/PhotoSlot";
import { useLang } from "@/hooks/useLang";
import { kindLabel } from "@/lib/i18n-myth";
import { bookmarkFromStory, bookmarkKeyForStory, useMythBookmarks } from "@/lib/myth-bookmarks";
import { AI_IMAGE_CREDIT } from "@/lib/myth-images";
import type { MythStory } from "@/lib/myth-stories";

type Props = {
  story: MythStory;
  placeFirst?: boolean;
  /** 카드 위 작은 이름표 앞에 붙일 지역 이름(탐색 화면) */
  regionLabel?: string;
};

export function StoryCard({ story, placeFirst = false, regionLabel }: Props) {
  const { image } = story;
  const { t } = useLang();
  const m = t.mythPage; // 카드의 고정 문구만 번역(이야기 내용은 서버 데이터라 한국어)
  const ui = t.ui.common;
  // 사진 주소가 없거나 불러오지 못하면 사진 자리로 바꿉니다.
  const [failed, setFailed] = useState(!image.src);
  const { isBookmarked, toggleBookmark } = useMythBookmarks();
  const saved = isBookmarked(bookmarkKeyForStory(story));

  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-card bg-surface text-ink shadow-sm">
      <button
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `${story.title} ${ui.bookmarkRemove}` : `${story.title} ${ui.bookmarkSaveLong}`}
        onClick={() => toggleBookmark(bookmarkFromStory(story))}
        className={`absolute right-3 top-3 z-10 inline-flex min-h-9 items-center gap-1 rounded-pill px-3 text-xs font-bold shadow-md backdrop-blur-sm transition ${
          saved
            ? "bg-ink text-white"
            : "bg-surface/90 text-ocean-ink hover:bg-island-sky"
        }`}
      >
        <Bookmark size={14} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        {saved ? ui.bookmarkSaved : ui.bookmarkSave}
      </button>
      {failed ? (
        <PhotoSlot label={story.place ?? story.title} className="aspect-4/3" />
      ) : (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          onError={() => setFailed(true)}
          className="aspect-4/3 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-xs font-semibold text-secondary">
          {regionLabel && `${regionLabel} · `}
          {kindLabel(m, story.kind)} · {story.hero}
        </p>
        {/* 특정 장소가 없는 이야기(섬 전체)는 장소 대신 이야기 제목을 큰 제목으로 둡니다. */}
        {placeFirst && story.place ? (
          <>
            <h3 className="flex items-center gap-1.5 text-xl font-bold">
              <MapPin size={18} className="shrink-0 text-primary" aria-hidden />
              {story.place}
            </h3>
            <p className="font-semibold">{story.title}</p>
          </>
        ) : (
          <h3 className="text-lg font-bold">{story.title}</h3>
        )}
        <p className="text-sm text-muted">{story.summary}</p>
        {/* 유의점(방문 예절 · 출처 논란 · 가족 여행 주의). 1차 자료 정리 문서의 내용이라 한국어 그대로입니다. */}
        {story.caution && (
          <p className="flex items-start gap-1.5 rounded-2xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink">
            <Info size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden />
            {story.caution}
          </p>
        )}
        {!placeFirst && story.place && <p className="text-sm font-medium">{m.place} · {story.place}</p>}

        <details className="group mt-1">
          <summary className="cursor-pointer text-sm font-semibold text-secondary">{m.storyOpen}</summary>
          <p className="mt-2 text-sm leading-relaxed">{story.story}</p>
        </details>

        {/* 출처(이야기) · 사진 출처. 사진이 없는 이야기(사진 자리)는 사진 줄을 숨깁니다. */}
        <div className="mt-auto space-y-1 pt-3 text-[11px] text-muted">
          {story.sources.length > 0 && (
            <p>
              {m.sourcesLabel}:{" "}
              {story.sources.map((src, i) => (
                <span key={src.title}>
                  {i > 0 && " · "}
                  {src.url ? (
                    <a href={src.url} target="_blank" rel="noreferrer" className="underline hover:text-ink">
                      {src.title}
                    </a>
                  ) : (
                    src.title
                  )}
                </span>
              ))}
            </p>
          )}
          {/* AI 로 만든 그림은 "사진:" 대신 "AI 생성 그림"이라고만 적습니다(진짜 사진으로 오해하지 않게). */}
          {image.src && image.credit === AI_IMAGE_CREDIT && <p>{m.aiImage}</p>}
          {image.src && image.credit !== AI_IMAGE_CREDIT && (
            <p>
              {m.photo}:{" "}
              {image.sourceUrl ? (
                <a href={image.sourceUrl} target="_blank" rel="noreferrer" className="underline hover:text-ink">
                  {image.credit || m.photoOriginal}
                </a>
              ) : (
                image.credit
              )}
              {image.license && ` · ${image.license}`}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
