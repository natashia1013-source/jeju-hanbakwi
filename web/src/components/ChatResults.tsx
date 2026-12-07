"use client";

import { useState } from "react";
import Link from "next/link";
import { MythImage } from "@/components/MythImage";
import { useLang } from "@/hooks/useLang";
import type { ChatCard, ChatDay } from "@/lib/chat";
import { regionLabel } from "@/lib/i18n";
import { translateValue } from "@/lib/i18n-ui";
import { ALL_STAGE_LIST } from "@/lib/myth-game/registry";
import {
  TIME_SLOTS,
  getStoryImageForPlace,
  resolveCourseHero,
  type StoryChapter,
} from "@/lib/myth-package-builder";

function chapterForStop(dayIdx: number, totalDays: number, stopIdx: number, totalStops: number): StoryChapter {
  if (dayIdx === 0 && stopIdx === 0) return "서막";
  if (dayIdx === totalDays - 1 && stopIdx === totalStops - 1 && totalStops > 1) return "여운";
  if (stopIdx === totalStops - 1 && totalStops > 1) return "절정";
  return "전개";
}

function matchStage(card: ChatCard) {
  const lead = card.title.split(" · ")[0].trim();
  return ALL_STAGE_LIST.find(
    (m) =>
      card.title.includes(m.placeName) ||
      m.placeName.includes(lead) ||
      lead.includes(m.placeName),
  );
}

export function ChatCards({ cards }: { cards: ChatCard[] }) {
  const g = useLang().t.ui.guide;
  if (!cards.length) return null;
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {cards.map((card) => (
        <li key={`${card.kind}:${card.id}`} className="rounded-card border border-line bg-surface p-3">
          <p className="text-xs font-semibold text-muted">{g.kinds[card.kind]}</p>
          <p className="font-semibold">{card.title}</p>
          <p className="text-sm text-muted">{card.summary}</p>
          {card.kind === "myth" ? (
            <a href={card.url} target={card.url.startsWith("http") ? "_blank" : undefined} rel={card.url.startsWith("http") ? "noreferrer" : undefined} className="text-sm text-primary underline">
              {g.source}
            </a>
          ) : (
            <Link href={card.url} className="text-sm text-primary underline">{g.details} · {card.title}</Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ChatItinerary({ days }: { days: ChatDay[] }) {
  const { lang, t } = useLang();
  const g = t.ui.guide;
  const b = t.ui.mythBuilder;
  const ui = t.ui.common;
  const [activeDay, setActiveDay] = useState(days[0]?.day ?? 1);

  if (!days.length) return null;

  const currentIdx = Math.max(
    0,
    days.findIndex((d) => d.day === activeDay),
  );
  const current = days[currentIdx] ?? days[0];
  const dayChapter = chapterForStop(currentIdx, days.length, 0, Math.max(1, current.spots.length));
  const daySubtitle =
    current.spots.length > 0
      ? `${translateValue(ui.chapters, dayChapter)} — ${current.spots
          .map((s) => s.title.split(" · ")[0])
          .join(" → ")}`
      : g.day(current.day);

  return (
    <div className="space-y-3.5 rounded-card border border-line bg-surface p-4">
      {/* 일차 선택 탭 (신화 코스 빌더 양식) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label={g.freePlan}>
          {days.map((d) => {
            const selected = d.day === current.day;
            return (
              <button
                key={d.day}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveDay(d.day)}
                className={`min-h-9 rounded-pill px-3.5 text-xs font-bold transition ${
                  selected
                    ? "bg-ink text-white"
                    : "bg-island-sky/70 text-ocean-ink hover:bg-island-sky"
                }`}
              >
                {b.dayWithStops(d.day, d.spots.length)}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-secondary">{b.arcFlow}</span>
      </div>

      {/* 일차 이야기 소제목 바 */}
      <p className="rounded-pill border border-line bg-island-sky/25 px-3.5 py-2 text-xs font-semibold text-ink">
        {daySubtitle}
      </p>

      {/* 일차별 스토리 타임라인 카드 */}
      {current.spots.length === 0 ? (
        <p className="rounded-card border border-dashed border-line py-6 text-center text-xs text-muted">
          {g.noSpots}
        </p>
      ) : (
        <ol className="space-y-2.5">
          {current.spots.map((spot, idx) => {
            const stage = matchStage(spot);
            const chapter = chapterForStop(currentIdx, days.length, idx, current.spots.length);
            const timeSlot = TIME_SLOTS[idx % TIME_SLOTS.length];
            const placeName = spot.title.split(" · ")[0];
            const regionText = stage ? regionLabel(lang, stage.region) : g.kinds[spot.kind];
            const heroFallback = resolveCourseHero(spot.title, stage?.placeId).heroImage;
            const thumbSrc = (stage ? getStoryImageForPlace(stage.placeId) : undefined) ?? heroFallback;
            const storyText = stage?.storyContext || spot.summary;
            const viewpointText =
              stage?.endingLines[0] ??
              (spot.summary && spot.summary !== storyText
                ? spot.summary
                : "현장에서 설화의 장면을 떠올리며 천천히 걸어 보세요.");

            return (
              <li
                key={`${spot.kind}:${spot.id}:${idx}`}
                className="flex flex-col gap-2 rounded-card border border-line bg-island-sky/20 p-3.5"
              >
                <div className="flex items-start gap-3">
                  <MythImage
                    src={thumbSrc}
                    alt={placeName}
                    label={placeName}
                    className="size-12 shrink-0 rounded-xl shadow-xs"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-white">
                        {translateValue(ui.chapters, chapter)}
                      </span>
                      <span className="rounded-pill border border-line bg-surface px-2.5 py-0.5 text-xs font-bold text-ocean-ink">
                        {translateValue(ui.timeSlots, timeSlot)}
                      </span>
                      <span className="font-bold text-ink">{spot.title}</span>
                      <span className="rounded-pill bg-surface px-2 py-0.5 text-[11px] text-muted">
                        {regionText}
                      </span>
                    </div>
                    {storyText && (
                      <p className="text-xs leading-relaxed text-ink/85">{storyText}</p>
                    )}
                    <p className="text-[11px] text-ocean-ink">
                      ✦ {b.viewpointPrefix} · {viewpointText}
                    </p>
                    <div className="pt-0.5 text-[11px]">
                      {spot.kind === "myth" ? (
                        <a
                          href={spot.url}
                          target={spot.url.startsWith("http") ? "_blank" : undefined}
                          rel={spot.url.startsWith("http") ? "noreferrer" : undefined}
                          className="font-semibold text-primary underline"
                        >
                          {g.source}
                        </a>
                      ) : (
                        <Link href={spot.url} className="font-semibold text-primary underline">
                          {g.details}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
