"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { MythImage } from "@/components/MythImage";
import { useLang } from "@/hooks/useLang";
import { useMythStories } from "@/hooks/useMythStories";
import { regionLabel } from "@/lib/i18n";
import { kindLabel } from "@/lib/i18n-myth";
import { translateValue } from "@/lib/i18n-ui";
import { ALL_STAGE_LIST } from "@/lib/myth-game/registry";
import {
  getStoryImageForPlace,
  resolveCourseHero,
  type BuilderStop,
  type CustomMythPackage,
} from "@/lib/myth-package-builder";
import type { MythStory } from "@/lib/myth-stories";

type FlatStop = {
  day: number;
  dayTitle: string;
  stop: BuilderStop;
  index: number;
};

function norm(value: string) {
  return value.toLowerCase().replace(/[\s·ㆍ,()\[\]「」'"]+/g, "");
}

function findStageForStop(stop: BuilderStop) {
  if (stop.placeId) {
    const exact = ALL_STAGE_LIST.find((m) => m.placeId === stop.placeId);
    if (exact) return exact;
  }
  const lead = norm(stop.place.split(" · ")[0]);
  const full = norm(stop.place);
  return ALL_STAGE_LIST.find((m) => {
    const pname = norm(m.placeName);
    return pname === lead || full.includes(pname) || (lead.length >= 2 && pname.includes(lead));
  });
}

function findStoryForStop(stop: BuilderStop, stories: readonly MythStory[], stageStoryId?: string) {
  if (stageStoryId) {
    const byId = stories.find((s) => s.id === stageStoryId);
    if (byId) return byId;
  }
  const lead = norm(stop.place.split(" · ")[0]);
  const full = norm(stop.place);
  return stories.find((s) => {
    const sPlace = norm(s.place ?? "");
    const sTitle = norm(s.title);
    return (
      (sPlace && (sPlace === lead || full.includes(sPlace) || (lead.length >= 2 && sPlace.includes(lead)))) ||
      (sTitle && (full.includes(sTitle) || (lead.length >= 2 && sTitle.includes(lead))))
    );
  });
}

export function MyCourseGuideModal({
  course,
  onClose,
}: {
  course: CustomMythPackage;
  onClose: () => void;
}) {
  const { lang, t } = useLang();
  const mp = t.ui.mypage;
  const ui = t.ui.common;
  const m = t.mythPage;
  const { state: storiesState } = useMythStories();
  const stories = useMemo(
    () => (storiesState.status === "ready" ? storiesState.stories : []),
    [storiesState],
  );

  const flatStops: FlatStop[] = useMemo(() => {
    const list: FlatStop[] = [];
    for (const d of course.days) {
      for (const stop of d.stops) {
        list.push({ day: d.day, dayTitle: d.title, stop, index: list.length });
      }
    }
    return list;
  }, [course.days]);

  const [stepIndex, setStepIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const speakingRef = useRef(false);

  const safeIndex = flatStops.length > 0 ? Math.min(stepIndex, flatStops.length - 1) : 0;
  const current = flatStops[safeIndex];

  const matchedStage = useMemo(
    () => (current ? findStageForStop(current.stop) : undefined),
    [current],
  );
  const matchedStory = useMemo(
    () => (current ? findStoryForStop(current.stop, stories, matchedStage?.storyId) : undefined),
    [current, stories, matchedStage?.storyId],
  );

  const stopSpeech = () => {
    speakingRef.current = false;
    setSpeaking(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopSpeech();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [onClose]);

  const narrationText = useMemo(() => {
    if (!current) return "";
    const parts: string[] = [
      `${current.day}일차, ${current.stop.chapter}, ${current.stop.place}.`,
    ];
    if (matchedStory) {
      parts.push(`${matchedStory.title}.`);
      parts.push(matchedStory.story || matchedStory.summary);
    } else if (matchedStage) {
      parts.push(matchedStage.storyContext);
      if (matchedStage.endingLines.length > 0) {
        parts.push(matchedStage.endingLines.join(" "));
      }
    } else if (current.stop.story) {
      parts.push(current.stop.story);
    }
    if (current.stop.viewpoint) {
      parts.push(`현장에서 바라볼 포인트. ${current.stop.viewpoint}`);
    }
    return parts.join(" ");
  }, [current, matchedStory, matchedStage]);

  function speakCurrent(textToSpeak: string, currentIdx: number) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(textToSpeak);
    utter.lang = "ko-KR";
    utter.rate = 0.98;
    utter.onend = () => {
      if (!speakingRef.current) return;
      if (currentIdx + 1 < flatStops.length) {
        setStepIndex(currentIdx + 1);
      } else {
        speakingRef.current = false;
        setSpeaking(false);
      }
    };
    utter.onerror = () => {
      speakingRef.current = false;
      setSpeaking(false);
    };
    window.speechSynthesis.speak(utter);
  }

  // 음성 듣기가 켜진 상태에서 다음 설화 카드로 넘어가면 해당 카드의 설화를 이어서 읽어 줍니다.
  useEffect(() => {
    if (!speakingRef.current || !narrationText) return;
    speakCurrent(narrationText, safeIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex, narrationText]);

  function toggleSpeech() {
    if (speaking) {
      stopSpeech();
      return;
    }
    if (!narrationText) return;
    speakingRef.current = true;
    setSpeaking(true);
    speakCurrent(narrationText, safeIndex);
  }

  function goToStep(nextIdx: number) {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStepIndex(nextIdx);
  }

  const cardImage = useMemo(() => {
    if (!current) return course.heroImage;
    if (matchedStory?.image.src) return matchedStory.image.src;
    if (current.stop.imageSrc) return current.stop.imageSrc;
    if (matchedStage) {
      const stageImg = getStoryImageForPlace(matchedStage.placeId);
      if (stageImg) return stageImg;
    }
    return resolveCourseHero(current.stop.place, matchedStage?.placeId).heroImage || course.heroImage;
  }, [current, matchedStory, matchedStage, course.heroImage]);

  const sources =
    matchedStory && matchedStory.sources.length > 0
      ? matchedStory.sources
      : matchedStage?.sources ?? [];

  const fullStoryText =
    matchedStory?.story ||
    matchedStage?.storyContext ||
    current?.stop.story ||
    "";

  const summaryText =
    matchedStory?.summary ||
    (matchedStage ? matchedStage.endingTitle : "") ||
    current?.stop.story ||
    "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${course.title} — ${mp.tourModalTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          stopSpeech();
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-card bg-surface text-ink shadow-2xl">
        {/* 상단 바 */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-island-sky/55 px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-secondary">
              <BookOpen size={13} aria-hidden="true" />
              {mp.tourModalTitle}
            </p>
            <h2 className="truncate font-display text-base font-bold text-ink sm:text-lg">
              {course.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {flatStops.length > 0 && (
              <button
                type="button"
                onClick={toggleSpeech}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill px-3.5 text-xs font-bold transition ${
                  speaking
                    ? "bg-ink text-white"
                    : "border border-secondary/40 bg-surface text-secondary hover:bg-secondary hover:text-white"
                }`}
              >
                {speaking ? <VolumeX size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />}
                {speaking ? mp.tourSpeakStop : mp.tourSpeakStart}
              </button>
            )}
            <button
              type="button"
              aria-label={mp.tourCloseBtn}
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-island-sky"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        {/* 코스 내 설화 카드 빠른 이동 칩 */}
        {flatStops.length > 0 && (
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-b border-line bg-island-sky/20 px-4 py-2.5 sm:px-6">
            {flatStops.map((item, idx) => {
              const active = idx === safeIndex;
              const shortName = item.stop.place.split(" · ")[0];
              return (
                <button
                  key={`${item.day}-${item.stop.id}`}
                  type="button"
                  onClick={() => goToStep(idx)}
                  className={`shrink-0 rounded-pill px-3 py-1 text-xs font-bold transition ${
                    active
                      ? "bg-ink text-white"
                      : "border border-line bg-surface text-ocean-ink hover:border-secondary"
                  }`}
                >
                  {idx + 1}. {shortName}
                </button>
              );
            })}
          </div>
        )}

        {/* 본문: 현재 순서의 설화 카드 */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!current ? (
            <p className="py-12 text-center text-sm text-muted">{mp.tourEmptyStops}</p>
          ) : (
            <article className="space-y-4">
              {/* 상단 설화 일러스트 / 사진 배너 */}
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card bg-ink">
                <MythImage
                  src={cardImage}
                  alt={current.stop.place}
                  label={current.stop.place}
                  className="size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-transparent"
                />
                <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                  <span className="rounded-pill bg-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                    {mp.tourStepCount(safeIndex + 1, flatStops.length)}
                  </span>
                  <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {m.day(current.day)} · {translateValue(ui.chapters, current.stop.chapter)}
                  </span>
                  <span className="rounded-pill bg-surface/90 px-2.5 py-0.5 text-[11px] font-bold text-ocean-ink backdrop-blur-sm">
                    {translateValue(ui.timeSlots, current.stop.time)}
                  </span>
                </div>

                <div className="absolute inset-x-4 bottom-3 text-white">
                  <p className="text-xs font-semibold text-star-warm">
                    {regionLabel(lang, matchedStage?.region ?? current.stop.region)}
                    {matchedStory
                      ? ` · ${kindLabel(m, matchedStory.kind)} · ${matchedStory.hero}`
                      : ""}
                  </p>
                  <h3 className="font-display text-2xl font-bold drop-shadow sm:text-3xl">
                    {current.stop.place.split(" · ")[0]}
                  </h3>
                  {(matchedStory?.title || current.stop.place.includes(" · ")) && (
                    <p className="text-sm font-semibold text-white/90">
                      {matchedStory?.title ?? current.stop.place.split(" · ").slice(1).join(" · ")}
                    </p>
                  )}
                </div>
              </div>

              {/* 설화 핵심 요약 */}
              {summaryText && summaryText !== fullStoryText && (
                <div className="rounded-2xl bg-island-sky/35 px-4 py-3 text-sm font-medium text-ocean-ink">
                  <p className="mb-1 text-[11px] font-bold text-secondary">{mp.tourGuideNoteLabel}</p>
                  <p className="leading-relaxed">{summaryText}</p>
                </div>
              )}

              {/* 이 장소에 전해지는 설화 이야기 본문 */}
              <div className="space-y-2.5 rounded-card border border-line bg-surface p-4 sm:p-5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary">
                  <Sparkles size={14} aria-hidden="true" />
                  {mp.tourStoryLabel}
                </p>
                <p className="whitespace-pre-line text-sm leading-7 text-ink sm:text-base">
                  {fullStoryText}
                </p>

                {matchedStage && matchedStage.endingLines.length > 0 && !matchedStory && (
                  <div className="space-y-1 border-t border-line pt-3 text-sm leading-relaxed text-ink/90">
                    {matchedStage.endingLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                )}

                {current.stop.viewpoint && (
                  <p className="rounded-2xl bg-island-sky/30 px-3.5 py-2.5 text-xs font-medium text-ocean-ink">
                    ✦ {t.ui.mythBuilder.viewpointPrefix} · {current.stop.viewpoint}
                  </p>
                )}

                {matchedStory?.caution && (
                  <p className="flex items-start gap-1.5 rounded-2xl bg-sand px-3 py-2 text-xs leading-relaxed text-ink">
                    <Info size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                    {matchedStory.caution}
                  </p>
                )}

                {sources.length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line pt-2.5 text-[11px] text-muted">
                    <span>{ui.sourcePrefix}:</span>
                    {sources.map((src) =>
                      src.url ? (
                        <a
                          key={src.title}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline hover:text-ink"
                        >
                          {src.title}
                        </a>
                      ) : (
                        <span key={src.title}>{src.title}</span>
                      ),
                    )}
                  </div>
                )}
              </div>
            </article>
          )}
        </div>

        {/* 하단 이전/다음 설화 카드 이동 바 */}
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-island-sky/35 px-4 py-3 sm:px-6">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => goToStep(Math.max(0, safeIndex - 1))}
            className="inline-flex min-h-10 items-center gap-1 rounded-pill border border-line bg-surface px-4 text-xs font-bold text-ink transition hover:bg-island-sky disabled:opacity-40"
          >
            <ChevronLeft size={15} aria-hidden="true" />
            {mp.tourPrevBtn}
          </button>

          <Link
            href="/myth-smash"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-secondary hover:underline"
          >
            <Compass size={14} aria-hidden="true" />
            {mp.viewInExplore}
          </Link>

          <button
            type="button"
            disabled={safeIndex >= flatStops.length - 1}
            onClick={() => goToStep(Math.min(flatStops.length - 1, safeIndex + 1))}
            className="inline-flex min-h-10 items-center gap-1 rounded-pill bg-ink px-4 text-xs font-bold text-white transition hover:bg-ocean-ink disabled:opacity-40"
          >
            {mp.tourNextBtn}
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>
  );
}
