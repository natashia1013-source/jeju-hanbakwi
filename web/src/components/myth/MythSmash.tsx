"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Award, Bookmark, BookOpen, Compass, Crown, Lock, Play, ShieldCheck } from "lucide-react";
import { MythSection } from "@/components/MythSection";
import { Empty, ErrorState, Loading } from "@/components/States";
import { useLang } from "@/hooks/useLang";
import { useMythStories } from "@/hooks/useMythStories";
import { MYTH_SMASH_TITLE } from "@/lib/brand";
import { regionLabel } from "@/lib/i18n";
import { kindLabel } from "@/lib/i18n-myth";
import { bookmarkFromStage, bookmarkKeyForStage, useMythBookmarks } from "@/lib/myth-bookmarks";
import {
  MYTH_BADGES,
  getCurrentRank,
  getNewlyUnlockedBadge,
  getNextBadge,
  type MythBadge,
} from "@/lib/myth-game/badges";
import { useHallOfFame } from "@/lib/myth-game/hall-of-fame";
import {
  ALL_STAGE_LIST,
  PROTOTYPE_STAGE_IDS,
  PROTOTYPE_STAGE_META,
  STAGE_REGIONS,
  getNextStageId,
  getStageMeta,
} from "@/lib/myth-game/registry";
import { useClearedStages } from "@/lib/myth-game/storage";
import type { MythRegion } from "@/lib/myth-game/types";
import type { SmashStoryboard } from "@/lib/myth-smash-scenes";
import type { MythStory } from "@/lib/myth-stories";
import { MythGameCanvas } from "./game/MythGameCanvas";
import { MythHallOfFame } from "./game/MythHallOfFame";
import { MythNightMap } from "./game/MythNightMap";

const NO_STORIES: MythStory[] = [];
type CollectionFilter = "all" | "unplayed" | "cleared";

function normalizeQuery(value: string) {
  return value.toLowerCase().replace(/[\s·ㆍ()]/g, "");
}

export function MythSmash({ storyboards }: { storyboards: Record<string, SmashStoryboard> }) {
  const { state, retry } = useMythStories();
  const { lang, t } = useLang();
  const s = t.ui.smash;
  const ui = t.ui.common;
  const fmtRegion = (r: string) => (r === "전체" ? ui.all : regionLabel(lang, r));
  const { clearedList, markCleared } = useClearedStages();
  const { entries: hallEntries, likedIds, myEntry, saveMasterEntry, toggleLike } = useHallOfFame();
  const { isBookmarked, toggleBookmark } = useMythBookmarks();
  const clearedSet = useMemo(() => new Set(clearedList), [clearedList]);

  const stories = state.status === "ready" ? state.stories : NO_STORIES;
  const storyIndex = useMemo(() => new Map(stories.map((story) => [story.id, story])), [stories]);

  const [regionFilter, setRegionFilter] = useState<MythRegion | "전체">("전체");
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>("yongduam");
  const [activeStageId, setActiveStageId] = useState<string | null>(null);
  const [expandedStory, setExpandedStory] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<MythBadge | null>(null);
  const stageSectionRef = useRef<HTMLDivElement>(null);

  const filteredStages = useMemo(() => {
    const terms = query.trim().split(/\s+/).filter(Boolean).map(normalizeQuery);
    return ALL_STAGE_LIST.filter((meta) => {
      if (regionFilter !== "전체" && meta.region !== regionFilter) return false;
      if (collectionFilter === "cleared" && !clearedSet.has(meta.placeId)) return false;
      if (collectionFilter === "unplayed" && clearedSet.has(meta.placeId)) return false;
      if (!terms.length) return true;
      const story = storyIndex.get(meta.storyId);
      const haystack = [
        meta.placeName,
        meta.region,
        meta.mechanicLabel,
        meta.creativeObject,
        meta.storyContext,
        story?.title ?? "",
        story?.hero ?? "",
        ...(story?.keywords ?? []),
      ].map(normalizeQuery);
      return terms.every((term) => haystack.some((field) => field.includes(term)));
    });
  }, [regionFilter, collectionFilter, query, clearedSet, storyIndex]);

  const selectedMeta = getStageMeta(selectedId) ?? ALL_STAGE_LIST[0];
  const selectedStoryboard = storyboards[selectedMeta.placeId];
  const selectedStory = storyIndex.get(selectedMeta.storyId);
  const selectedBookmarked = isBookmarked(bookmarkKeyForStage(selectedMeta));

  const activeMeta = activeStageId ? getStageMeta(activeStageId) : undefined;
  const activeStory = activeMeta ? storyIndex.get(activeMeta.storyId) : undefined;
  const nextStageId = activeStageId ? getNextStageId(activeStageId, clearedSet) : undefined;
  const nextStageMeta = nextStageId ? getStageMeta(nextStageId) : undefined;

  const openStage = useCallback((placeId: string) => {
    if (!getStageMeta(placeId)) return;
    setUnlockedBadge(null);
    setSelectedId(placeId);
    setActiveStageId(placeId);
    requestAnimationFrame(() => {
      stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const handleExitStage = useCallback(() => {
    setUnlockedBadge(null);
    setActiveStageId(null);
  }, []);

  const totalClearedCount = ALL_STAGE_LIST.filter((item) => clearedSet.has(item.placeId)).length;
  const currentRank = getCurrentRank(totalClearedCount);
  const nextBadgeInfo = getNextBadge(totalClearedCount);

  const handleStageComplete = useCallback(
    (placeId: string) => {
      const wasCleared = clearedSet.has(placeId);
      markCleared(placeId);
      if (!wasCleared) {
        const reward = getNewlyUnlockedBadge(totalClearedCount, totalClearedCount + 1);
        if (reward) setUnlockedBadge(reward);
      }
    },
    [clearedSet, markCleared, totalClearedCount],
  );

  return (
    <MythSection id="smash" tone="ink" className="island-stars !bg-midnight !py-12 md:!py-20">
      <div ref={stageSectionRef} className="space-y-8">
        {/* 헤더 */}
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-sea uppercase">
              <Compass size={14} aria-hidden="true" />
              {s.eyebrow}
            </p>
            <h1 className="font-display text-3xl font-bold text-star md:text-5xl">
              {lang === "ko" ? MYTH_SMASH_TITLE : t.nav.smash}
            </h1>
            <p className="max-w-2xl text-sm text-star/80 md:text-base">
              {s.description}
            </p>
          </div>

          <div
            className={`flex shrink-0 items-center gap-3 self-start rounded-card border px-4 py-3 md:self-auto ${
              currentRank.isMaster
                ? "border-star-warm/70 bg-star-warm/15 shadow-lg shadow-star-warm/15"
                : "border-sea/25 bg-ink/80"
            }`}
          >
            {currentRank.isMaster ? (
              <Crown size={22} className="text-star-warm" aria-hidden="true" />
            ) : (
              <Award size={20} className="text-star-warm" aria-hidden="true" />
            )}
            <div>
              <p className="text-[11px] font-bold text-star-warm">
                {currentRank.isMaster && myEntry ? myEntry.honorificTitle : currentRank.title}
              </p>
              <p className="font-display text-lg font-bold text-star">
                {totalClearedCount}{" "}
                <span className="text-sm text-star/55">/ {ui.spots(ALL_STAGE_LIST.length)}</span>
              </p>
              <p className="text-[11px] text-sea/85">
                {nextBadgeInfo
                  ? s.nextBadge(nextBadgeInfo.badge.threshold, nextBadgeInfo.remaining)
                  : s.masterComplete}
              </p>
            </div>
          </div>
        </header>

        {/* 도감 수집 보상 배지 (10곳마다 배지 · 63곳 제주 설화 마스터) */}
        <section
          aria-label={s.badgeShelfTitle}
          className="rounded-card border border-sea/20 bg-ink/60 p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-star sm:text-lg">
              {s.badgeShelfTitle}
            </h2>
            <span className="text-xs text-star/70">
              {s.badgeShelfHint}{" "}
              <strong className="text-star-warm">{s.masterTitle}</strong>
            </span>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {MYTH_BADGES.map((badge) => {
              const earned = totalClearedCount >= badge.threshold;
              return (
                <li
                  key={badge.id}
                  className={`flex flex-col justify-between gap-1 rounded-card border px-3 py-2.5 transition ${
                    earned
                      ? badge.isMaster
                        ? "border-star-warm bg-star-warm/20 text-star shadow-md shadow-star-warm/20"
                        : "border-sea/60 bg-night/90 text-star"
                      : "border-star/12 bg-midnight/50 text-star/45"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                    <span className={earned ? (badge.isMaster ? "text-star-warm" : "text-sea") : "text-star/45"}>
                      {ui.spots(badge.threshold)}
                    </span>
                    {earned ? (
                      badge.isMaster ? (
                        <Crown size={14} className="text-star-warm" aria-hidden="true" />
                      ) : (
                        <Award size={14} className="text-sea" aria-hidden="true" />
                      )
                    ) : (
                      <Lock size={12} aria-hidden="true" />
                    )}
                  </div>
                  <p className="truncate font-display text-xs font-bold">{badge.title}</p>
                  <p className="truncate text-[10px] opacity-80">
                    {earned ? s.badgeEarned : s.badgeRemaining(badge.threshold - totalClearedCount)}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* API 상태 배너 (로딩 · 오류 재시도) */}
        {state.status === "loading" && (
          <div className="rounded-card border border-sea/25 bg-ink/70 px-4">
            <Loading text={s.loadingStories} />
          </div>
        )}
        {state.status === "error" && (
          <div className="rounded-card border border-star-warm/35 bg-ink/85 px-4 text-star [&_button]:border-sea/40 [&_button]:bg-sea [&_button]:text-midnight [&_button]:hover:bg-sea/90">
            <ErrorState message={state.message} onRetry={retry} />
          </div>
        )}

        {/* 무대 플레이 화면 vs 지도 탐험 허브 */}
        {activeMeta ? (
          <MythGameCanvas
            key={activeMeta.placeId}
            meta={activeMeta}
            story={activeStory}
            nextStageName={nextStageMeta?.placeName}
            clearedCount={totalClearedCount}
            unlockedBadge={unlockedBadge}
            onComplete={handleStageComplete}
            onNextStage={nextStageId ? () => openStage(nextStageId) : undefined}
            onExit={handleExitStage}
          />
        ) : (
          <div className="space-y-8">
            {/* 대표 3곳 추천 무대 */}
            <section aria-label={s.featuredTitle} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-star md:text-2xl">
                  {s.featuredTitle}
                </h2>
                <span className="text-xs text-sea">{s.featuredSub}</span>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {PROTOTYPE_STAGE_IDS.map((id) => {
                  const meta = PROTOTYPE_STAGE_META[id];
                  const cleared = clearedSet.has(id);
                  const savedBm = isBookmarked(bookmarkKeyForStage(meta));
                  const isSelected = selectedId === id;
                  return (
                    <div
                      key={id}
                      className={`group flex flex-col justify-between gap-4 rounded-card border p-5 transition duration-200 ${
                        isSelected
                          ? "border-sea bg-ink shadow-lg shadow-sea/10"
                          : "border-sea/25 bg-ink/70 hover:-translate-y-0.5 hover:border-sea/60"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="rounded-pill bg-night px-2.5 py-0.5 font-semibold text-sea">
                            {fmtRegion(meta.region)} · {meta.mechanicLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${cleared ? "text-star-warm" : "text-star/55"}`}>
                              {cleared ? s.clearedBadge : s.unplayedBadge}
                            </span>
                            <button
                              type="button"
                              aria-pressed={savedBm}
                              aria-label={savedBm ? `${meta.placeName} ${ui.bookmarkRemove}` : `${meta.placeName} ${ui.bookmarkSaveLong}`}
                              onClick={() => toggleBookmark(bookmarkFromStage(meta))}
                              className={`inline-flex size-8 items-center justify-center rounded-full border transition ${
                                savedBm
                                  ? "border-star-warm bg-star-warm text-midnight"
                                  : "border-star/25 bg-midnight/70 text-star hover:border-sea hover:text-sea"
                              }`}
                            >
                              <Bookmark size={14} fill={savedBm ? "currentColor" : "none"} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <h3 className="font-display text-2xl font-bold text-star">{meta.placeName}</h3>
                        <p className="text-sm leading-relaxed text-star/85">{meta.storyContext}</p>
                        <p className="text-xs text-star-warm">{s.creativeTag} {meta.creativeObject}</p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openStage(id)}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pill bg-sea px-4 text-sm font-bold text-midnight transition hover:brightness-110 active:scale-[0.98]"
                        >
                          <Play size={15} fill="currentColor" aria-hidden="true" />
                          {cleared ? s.replayBtn : s.enterStageBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(id);
                            setExpandedStory(false);
                          }}
                          className="min-h-11 rounded-pill border border-star/20 px-3.5 text-xs font-semibold text-star/85 transition hover:border-sea"
                        >
                          {s.loreBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 제주 63곳 밤바다 지도 + 선택 장소 상세 */}
            <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
              <div className="min-w-0 space-y-4">
                {/* 권역 칩 필터 */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div role="group" aria-label={t.regionsTitle} className="flex flex-wrap gap-1.5">
                    {STAGE_REGIONS.map((region) => (
                      <button
                        key={region}
                        type="button"
                        aria-pressed={regionFilter === region}
                        onClick={() => setRegionFilter(region)}
                        className="min-h-9 rounded-pill border border-sea/25 bg-ink/80 px-3.5 text-xs font-semibold text-star transition hover:border-sea aria-pressed:border-sea aria-pressed:bg-sea aria-pressed:text-midnight"
                      >
                        {fmtRegion(region)}
                      </button>
                    ))}
                  </div>

                  <div role="group" aria-label={s.filterAll} className="flex gap-1.5">
                    {(
                      [
                        ["all", s.filterAll],
                        ["unplayed", s.filterUnplayed],
                        ["cleared", s.filterCleared],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={collectionFilter === key}
                        onClick={() => setCollectionFilter(key)}
                        className="min-h-9 rounded-pill border border-star/20 bg-midnight/70 px-3 text-xs font-semibold text-star/80 transition hover:border-star-warm aria-pressed:border-star-warm aria-pressed:bg-star-warm aria-pressed:text-midnight"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <MythNightMap
                  stages={filteredStages.length ? filteredStages : ALL_STAGE_LIST}
                  selectedId={selectedMeta.placeId}
                  clearedIds={clearedSet}
                  onSelect={(id) => {
                    setSelectedId(id);
                    setExpandedStory(false);
                  }}
                />

                {/* 63곳 검색 및 목록 */}
                <div className="space-y-3 rounded-card border border-sea/20 bg-ink/65 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="smash-search" className="text-sm font-bold text-star">
                      {s.searchLabel}
                    </label>
                    <span role="status" className="text-xs font-semibold text-sea">
                      {filteredStages.length} / {ui.spots(ALL_STAGE_LIST.length)}
                    </span>
                  </div>
                  <input
                    id="smash-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={s.searchPlaceholder}
                    className="w-full rounded-pill border border-sea/35 bg-midnight px-4 py-2.5 text-sm text-star placeholder:text-star/50"
                  />

                  {filteredStages.length > 0 ? (
                    <ul
                      aria-label={s.searchLabel}
                      className="flex max-h-56 flex-wrap gap-2 overflow-y-auto pr-1"
                    >
                      {filteredStages.map((meta) => {
                        const isCleared = clearedSet.has(meta.placeId);
                        return (
                          <li key={meta.placeId}>
                            <button
                              type="button"
                              aria-pressed={selectedMeta.placeId === meta.placeId}
                              onClick={() => {
                                setSelectedId(meta.placeId);
                                setExpandedStory(false);
                              }}
                              className="min-h-10 rounded-pill border border-sea/20 bg-night/80 px-3 text-xs font-semibold text-star transition hover:border-sea aria-pressed:border-sea aria-pressed:bg-sea aria-pressed:text-midnight"
                            >
                              {meta.archiveOnly ? "● " : isCleared ? "★ " : "◆ "}
                              {meta.placeName}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <Empty
                      title={s.emptyTitle}
                      hint={s.emptyHint}
                    />
                  )}
                </div>
              </div>

              {/* 우측: 선택 장소 상세 카드 */}
              <article
                aria-label={selectedMeta.placeName}
                className="min-w-0 self-start space-y-4 rounded-card border border-sea/30 bg-ink/85 p-5 shadow-xl shadow-midnight/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-pill bg-sea/15 px-3 py-1 text-xs font-bold text-sea">
                      {fmtRegion(selectedMeta.region)} · {selectedMeta.mechanicLabel}
                    </span>
                    {selectedMeta.sensitiveProtected && (
                      <span className="inline-flex items-center gap-1 rounded-pill bg-star-warm/15 px-2.5 py-1 text-[11px] font-bold text-star-warm">
                        <ShieldCheck size={12} aria-hidden="true" />
                        {s.protectedTag}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-pressed={selectedBookmarked}
                    onClick={() => toggleBookmark(bookmarkFromStage(selectedMeta))}
                    className={`inline-flex min-h-9 items-center gap-1 rounded-pill border px-3 text-xs font-bold transition ${
                      selectedBookmarked
                        ? "border-star-warm bg-star-warm text-midnight"
                        : "border-star/25 bg-midnight/60 text-star hover:border-sea hover:text-sea"
                    }`}
                  >
                    <Bookmark size={13} fill={selectedBookmarked ? "currentColor" : "none"} aria-hidden="true" />
                    {selectedBookmarked ? ui.bookmarkSaved : ui.bookmarkSaveLong}
                  </button>
                </div>

                <h2 className="font-display text-3xl font-bold text-star">{selectedMeta.placeName}</h2>

                <p className="text-sm leading-relaxed text-star/90">{selectedMeta.storyContext}</p>

                <div className="space-y-1.5 rounded-card border border-sea/25 bg-midnight/75 p-3.5 text-sm">
                  <p className="font-semibold text-sea">
                    {selectedMeta.archiveOnly
                      ? s.archiveTag
                      : `${s.creativeStageTag} ${selectedMeta.creativeObject}`}
                  </p>
                  <p className="text-star/85">{selectedMeta.creativePrompt}</p>
                  <p className="pt-1 text-xs text-star-warm/90">{selectedMeta.variantNote}</p>
                  <p className="text-xs text-star/65">{selectedMeta.ethicsNote}</p>
                </div>

                {selectedStoryboard && (
                  <div className="rounded-card border border-star/15 bg-midnight/45 p-3.5 text-xs leading-relaxed text-star/80">
                    <p className="font-semibold text-star-warm">{s.storyboardTitle}</p>
                    <p className="mt-1">{s.storyboardComposition} · {selectedStoryboard.reference}</p>
                    <p className="mt-1">
                      {selectedStoryboard.action} → {selectedStoryboard.change}
                    </p>
                  </div>
                )}

                {selectedStory ? (
                  <div className="space-y-2 border-t border-sea/20 pt-3 text-sm text-star/90">
                    <div className="flex items-center gap-2">
                      <span className="rounded-pill bg-night px-2 py-0.5 text-[11px] font-semibold text-cotton">
                        {s.recordedTag} {kindLabel(t.mythPage, selectedStory.kind)}
                      </span>
                      <h3 className="font-bold text-star">{selectedStory.title}</h3>
                    </div>
                    <p className="leading-relaxed text-star/80">{selectedStory.summary}</p>
                    {expandedStory && (
                      <div className="space-y-2 rounded-card bg-midnight/60 p-3 text-xs leading-relaxed text-star/85">
                        <p>{selectedStory.story}</p>
                        {selectedStory.caution && (
                          <p className="text-star-warm">ⓘ {selectedStory.caution}</p>
                        )}
                      </div>
                    )}
                    <div className="space-y-1 pt-1 text-xs">
                      {(selectedStory.sources.length ? selectedStory.sources : selectedMeta.sources).map(
                        ({ title, url }) =>
                          url ? (
                            <a
                              key={title}
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="block text-sea underline decoration-sea/40 underline-offset-2 hover:text-star"
                            >
                              {ui.sourcePrefix}: {title}
                            </a>
                          ) : (
                            <p key={title} className="text-star/65">
                              {ui.sourcePrefix}: {title}
                            </p>
                          ),
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 border-t border-sea/20 pt-3 text-xs text-star/80">
                    <p className="font-semibold text-star-warm">{s.endingPreviewTag}</p>
                    {selectedMeta.endingLines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                    {selectedMeta.sources.map((src) =>
                      src.url ? (
                        <a
                          key={src.title}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block pt-0.5 text-sea underline"
                        >
                          {ui.sourcePrefix}: {src.title}
                        </a>
                      ) : (
                        <p key={src.title} className="text-star/65">
                          {ui.sourcePrefix}: {src.title}
                        </p>
                      ),
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => openStage(selectedMeta.placeId)}
                    className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pill bg-sea px-5 text-sm font-bold text-midnight transition hover:brightness-110"
                  >
                    {selectedMeta.archiveOnly ? (
                      <>
                        <BookOpen size={15} aria-hidden="true" />
                        {s.openArchiveBtn}
                      </>
                    ) : (
                      <>
                        <Play size={15} fill="currentColor" aria-hidden="true" />
                        {s.playStageBtn}
                      </>
                    )}
                  </button>
                  {selectedStory && (
                    <button
                      type="button"
                      aria-expanded={expandedStory}
                      onClick={() => setExpandedStory((prev) => !prev)}
                      className="min-h-11 rounded-pill border border-star/25 bg-midnight/60 px-4 text-sm font-semibold text-star transition hover:border-sea"
                    >
                      {expandedStory ? s.collapseStoryBtn : s.expandStoryBtn}
                    </button>
                  )}
                </div>
              </article>
            </div>

            {/* 마스터 명예의 전당 · 최애 설화 공유 & 호칭 수여 */}
            <MythHallOfFame
              isMaster={currentRank.isMaster}
              clearedCount={totalClearedCount}
              entries={hallEntries}
              likedIds={likedIds}
              myEntry={myEntry}
              onSaveEntry={saveMasterEntry}
              onToggleLike={toggleLike}
              onSelectPlace={(placeId) => {
                setSelectedId(placeId);
                setExpandedStory(false);
                stageSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            />
          </div>
        )}
      </div>
    </MythSection>
  );
}
