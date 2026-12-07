"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Award, Crown, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useLang } from "@/hooks/useLang";
import { createMythAudioEngine } from "@/lib/myth-game/audio";
import { getNextBadge, TOTAL_MYTH_COUNT, type MythBadge } from "@/lib/myth-game/badges";
import { getMythKeywordSpec } from "@/lib/myth-game/myth-props";
import { createMythStageController } from "@/lib/myth-game/stages";
import type { MythAudioEngine, MythStageController, MythStageMeta, StageHudSnapshot } from "@/lib/myth-game/types";
import type { MythStory } from "@/lib/myth-stories";

type Props = {
  meta: MythStageMeta;
  story?: MythStory;
  nextStageName?: string;
  clearedCount: number;
  unlockedBadge?: MythBadge | null;
  onComplete: (placeId: string) => void;
  onNextStage?: () => void;
  onExit: () => void;
};

const INITIAL_HUD: StageHudSnapshot = {
  phase: "playing",
  progress: 0,
  hint: "",
  cinematicStep: 0,
  completed: false,
};

export function MythGameCanvas({
  meta,
  story,
  nextStageName,
  clearedCount,
  unlockedBadge,
  onComplete,
  onNextStage,
  onExit,
}: Props) {
  const { t } = useLang();
  const s = t.ui.smash;
  const ui = t.ui.common;
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const controllerRef = useRef<MythStageController | null>(null);
  const audioRef = useRef<MythAudioEngine | null>(null);
  const completedSentRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onExitRef = useRef(onExit);
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState<StageHudSnapshot>({
    ...INITIAL_HUD,
    hint: meta.creativePrompt,
  });

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onExitRef.current = onExit;
  }, [onComplete, onExit]);

  const handleRestart = useCallback(() => {
    completedSentRef.current = false;
    controllerRef.current?.reset();
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    completedSentRef.current = false;
    const audio = createMythAudioEngine(meta.soundKind, muted);
    audioRef.current = audio;

    const controller = createMythStageController(meta.placeId, {
      audio,
      onHudChange: (snapshot) => {
        setHud(snapshot);
        if (snapshot.completed && !completedSentRef.current) {
          completedSentRef.current = true;
          onCompleteRef.current(meta.placeId);
        }
      },
    });
    if (!controller) return;
    controllerRef.current = controller;

    let cssW = wrap.clientWidth || 800;
    let cssH = wrap.clientHeight || 520;

    function syncSize() {
      if (!canvas || !wrap) return;
      cssW = Math.max(300, wrap.clientWidth);
      cssH = Math.max(360, wrap.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      controller?.resize(cssW, cssH);
    }

    syncSize();
    controller.init(cssW, cssH);

    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();

    function frame(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      controller?.update(dt);
      if (ctx) {
        controller?.render(ctx, cssW, cssH);
      }
      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.code === "ArrowLeft" || event.code === "ArrowRight") {
        event.preventDefault();
      }
      if (event.code === "Escape") {
        onExitRef.current();
        return;
      }
      if (event.code === "KeyR") {
        completedSentRef.current = false;
        controller.reset();
        return;
      }
      if (event.code === "KeyM") {
        setMuted((prev) => {
          const next = !prev;
          audio.setMuted(next);
          return next;
        });
        return;
      }
      controller.onKeyDown(event.code);
    };

    const onKeyUp = (event: KeyboardEvent) => {
      controller.onKeyUp(event.code);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      audio.dispose();
      audioRef.current = null;
      controllerRef.current = null;
    };
    // muted changes are handled imperatively via toggleMute / KeyM
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.placeId, meta.soundKind]);

  function toCanvasCoords(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  const mergedSources = story?.sources?.length ? story.sources : meta.sources;
  const isCinematic = hud.phase === "cinematic";
  const nextBadgeInfo = getNextBadge(clearedCount);
  const keywordSpec = getMythKeywordSpec(meta.placeId);

  return (
    <div className="space-y-4">
      <div
        ref={wrapRef}
        className="relative h-[68svh] min-h-[450px] max-h-[720px] w-full overflow-hidden rounded-card border border-sea/30 bg-midnight shadow-2xl shadow-midnight/70 select-none"
      >
        <canvas
          ref={canvasRef}
          aria-label={`${meta.placeName} 설화 인터랙티브 무대`}
          className="block size-full cursor-crosshair touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const { x, y } = toCanvasCoords(e);
            controllerRef.current?.onPointerDown(x, y);
          }}
          onPointerMove={(e) => {
            const { x, y } = toCanvasCoords(e);
            controllerRef.current?.onPointerMove(x, y);
          }}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            const { x, y } = toCanvasCoords(e);
            controllerRef.current?.onPointerUp(x, y);
          }}
          onPointerCancel={(e) => {
            const { x, y } = toCanvasCoords(e);
            controllerRef.current?.onPointerUp(x, y);
          }}
        />

        {/* 상단 플로팅 HUD */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3 sm:p-4">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-star/20 bg-midnight/75 px-3.5 text-xs font-semibold text-star backdrop-blur-md transition hover:border-sea hover:bg-midnight/90 sm:text-sm"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {s.canvasJejuMap}
            </button>
            <div className="rounded-pill border border-sea/30 bg-midnight/75 px-3.5 py-2 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold text-star sm:text-base">{meta.placeName}</span>
                <span
                  className={`rounded-pill px-2 py-0.5 text-[11px] font-bold ${
                    meta.archiveOnly
                      ? "bg-cotton/25 text-cotton"
                      : isCinematic
                        ? "bg-star-warm/25 text-star-warm"
                        : "bg-sea/20 text-sea"
                  }`}
                >
                  {meta.archiveOnly ? s.mapArchive : isCinematic ? s.canvasRecordedScene : s.creativeStageTag}
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "소리 켜기" : "소리 끄기"}
              className="inline-flex size-10 items-center justify-center rounded-full border border-star/20 bg-midnight/75 text-star backdrop-blur-md transition hover:border-sea hover:text-sea"
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label="무대 다시 시작"
              className="inline-flex size-10 items-center justify-center rounded-full border border-star/20 bg-midnight/75 text-star backdrop-blur-md transition hover:border-sea hover:text-sea"
            >
              <RotateCcw size={17} />
            </button>
          </div>
        </div>

        {/* 플레이 중 하단 가이드 오버레이 */}
        {!isCinematic && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 bg-linear-to-t from-midnight/95 via-midnight/60 to-transparent px-4 pb-4 pt-12 text-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-sea">
              <span className="rounded-pill border border-sea/35 bg-midnight/75 px-2.5 py-0.5 font-semibold">
                {meta.archiveOnly ? s.archiveTag : `${s.creativeTag} ${meta.creativeObject}`}
              </span>
              {keywordSpec.keywords.map((kw) => (
                <span
                  key={kw}
                  className="rounded-pill border border-star/20 bg-midnight/65 px-2 py-0.5 text-[11px] text-star/85"
                >
                  #{kw}
                </span>
              ))}
              {meta.sensitiveProtected && (
                <span className="rounded-pill border border-star-warm/40 bg-midnight/75 px-2.5 py-0.5 font-semibold text-star-warm">
                  {s.canvasProtectedStaging}
                </span>
              )}
              <span className="hidden text-star/70 sm:inline">{meta.keyboardHint}</span>
            </div>
            <p className="max-w-xl text-xs leading-relaxed text-star/85 sm:text-sm">
              {meta.storyContext}
            </p>
            <p className="max-w-xl font-display text-sm font-bold text-star drop-shadow sm:text-base">
              {hud.hint}
            </p>
            {/* 커스텀 별빛 진행선 (HTML <progress> 미사용) */}
            <div
              aria-label="무대 진행도"
              className="h-1.5 w-48 overflow-hidden rounded-pill bg-star/15 sm:w-64"
            >
              <div
                className="h-full rounded-pill bg-linear-to-r from-sea via-day-sky-deep to-star transition-[width] duration-300"
                style={{ width: `${Math.round(hud.progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* 무대 완료 시 채록 결말 시네마틱 오버레이 */}
        {isCinematic && (
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-midnight via-midnight/92 to-transparent p-4 pt-14 sm:p-6 sm:pt-16">
            <div className="mx-auto max-w-2xl space-y-3 rounded-card border border-star-warm/35 bg-midnight/85 p-4 backdrop-blur-md sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-pill bg-star-warm/20 px-2.5 py-0.5 text-xs font-bold text-star-warm">
                  <Sparkles size={13} aria-hidden="true" />
                  {meta.archiveOnly ? s.canvasArchiveRecord : s.canvasRecordedScene}
                </span>
                <h2 className="font-display text-lg font-bold text-star sm:text-xl">
                  {meta.endingTitle}
                </h2>
              </div>

              <div className="space-y-1.5 text-sm leading-relaxed text-star/95 sm:text-base">
                {meta.endingLines.map((line, idx) => (
                  <p
                    key={line}
                    className={`transition-opacity duration-700 ${
                      idx <= hud.cinematicStep ? "opacity-100" : "opacity-35"
                    }`}
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* 배지 보상 / 도감 진행 알림 */}
              {unlockedBadge ? (
                <div className="flex items-center gap-2.5 rounded-card border border-star-warm/60 bg-star-warm/15 px-3.5 py-2.5 text-star">
                  {unlockedBadge.isMaster ? (
                    <Crown size={20} className="shrink-0 text-star-warm" aria-hidden="true" />
                  ) : (
                    <Award size={20} className="shrink-0 text-star-warm" aria-hidden="true" />
                  )}
                  <div className="min-w-0 text-xs sm:text-sm">
                    <p className="font-bold text-star-warm">
                      {unlockedBadge.isMaster
                        ? "최고 등급 달성! 「제주 설화 마스터」"
                        : `보상 배지 획득! 「${unlockedBadge.title}」`}
                    </p>
                    <p className="text-star/80">{unlockedBadge.subtitle}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-sea/90">
                  도감 수집 {clearedCount} / {TOTAL_MYTH_COUNT}곳
                  {nextBadgeInfo
                    ? ` · 「${nextBadgeInfo.badge.title}」 배지까지 ${nextBadgeInfo.remaining}곳`
                    : " · ★ 제주 설화 마스터 등급"}
                </p>
              )}

              <div className="space-y-1 border-t border-star/15 pt-2.5 text-xs text-star-warm/90">
                <p>{meta.variantNote}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-sea">
                  {mergedSources.map((src) =>
                    src.url ? (
                      <a
                        key={src.title}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-sea/50 underline-offset-2 hover:text-star"
                      >
                        {ui.sourcePrefix}: {src.title}
                      </a>
                    ) : (
                      <span key={src.title}>{ui.sourcePrefix}: {src.title}</span>
                    ),
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onNextStage && nextStageName && (
                  <button
                    type="button"
                    onClick={onNextStage}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-sea px-4 text-sm font-bold text-midnight transition hover:brightness-110"
                  >
                    {s.canvasNextStage(nextStageName)}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-star/25 bg-night/70 px-4 text-sm font-semibold text-star transition hover:border-sea"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  {s.replayBtn}
                </button>
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-star/20 px-4 text-sm font-semibold text-star/85 transition hover:border-star/50"
                >
                  {s.canvasJejuMap}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 무대 하단 채록/고증 요약 바 (창작과 채록 명확 구분) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-sea/20 bg-midnight/70 px-4 py-3 text-xs text-star/80">
        <span>
          <strong className="text-sea">{s.canvasCreativeControl}</strong> {meta.creativeObject} ·{" "}
          <strong className="text-star-warm">[유산 보호]</strong> {meta.ethicsNote}
        </span>
        {story && (
          <span className="text-star/65">
            연결 설화: {story.title}
          </span>
        )}
      </div>
    </div>
  );
}
