"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { Award, Bookmark, BookOpen, Compass, Crown, Lock, Play, ShieldCheck } from "lucide-react";
import { MythSection } from "@/components/MythSection";
import { Empty, ErrorState, Loading } from "@/components/States";
import { useLang } from "@/hooks/useLang";
import { useMythStories } from "@/hooks/useMythStories";
import { MYTH_SMASH_TITLE } from "@/lib/brand";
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
              제주 63곳 밤바다 인터랙티브 설화 아카이브
            </p>
            <h1 className="font-display text-3xl font-bold text-star md:text-5xl">
              {lang === "ko" ? MYTH_SMASH_TITLE : t.nav.smash}
            </h1>
            <p className="max-w-2xl text-sm text-star/80 md:text-base">
              제주 전역 63곳에 깃든 설화를 캔버스에서 직접 조작해 깨우고, 마음에 드는 설화는 북마크로 찜해 마이페이지와 AI 가이드에서 여행 코스로 이어 보세요.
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
                <span className="text-sm text-star/55">/ {ALL_STAGE_LIST.length}곳</span>
              </p>
              <p className="text-[11px] text-sea/85">
                {nextBadgeInfo
                  ? `다음 배지(${nextBadgeInfo.badge.threshold}곳)까지 ${nextBadgeInfo.remaining}곳`
                  : "전 설화 완주 · 마스터 등급"}
              </p>
            </div>
          </div>
        </header>

        {/* 도감 수집 보상 배지 (10곳마다 배지 · 63곳 제주 설화 마스터) */}
        <section
          aria-label="도감 보상 배지"
          className="rounded-card border border-sea/20 bg-ink/60 p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-star sm:text-lg">
              도감 수집 보상 배지
            </h2>
            <span className="text-xs text-star/70">
              10곳마다 배지 획득 · 63곳 모두 수집 시{" "}
              <strong className="text-star-warm">제주 설화 마스터</strong>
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
                      {badge.threshold}곳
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
                    {earned ? "획득 완료" : `${badge.threshold - totalClearedCount}곳 남음`}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>

        {/* API 상태 배너 (로딩 · 오류 재시도) */}
        {state.status === "loading" && (
          <div className="rounded-card border border-sea/25 bg-ink/70 px-4">
            <Loading text="설화 원문과 출처 데이터를 불러오는 중이에요…" />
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
            <section aria-label="대표 3곳 추천 무대" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-xl font-bold text-star md:text-2xl">
                  추천 대표 무대 · 3곳
                </h2>
                <span className="text-xs text-sea">전체 62곳 플레이 + 해설 전용 1곳</span>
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
                            {meta.region} · {meta.mechanicLabel}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className={`font-semibold ${cleared ? "text-star-warm" : "text-star/55"}`}>
                              {cleared ? "★ 수집" : "미탐험"}
                            </span>
                            <button
                              type="button"
                              aria-pressed={savedBm}
                              aria-label={savedBm ? `${meta.placeName} 찜 해제` : `${meta.placeName} 찜하기`}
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
                        <p className="text-xs text-star-warm">[창작] {meta.creativeObject}</p>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openStage(id)}
                          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-pill bg-sea px-4 text-sm font-bold text-midnight transition hover:brightness-110 active:scale-[0.98]"
                        >
                          <Play size={15} fill="currentColor" aria-hidden="true" />
                          {cleared ? "다시 플레이" : "무대 입장"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(id);
                            setExpandedStory(false);
                          }}
                          className="min-h-11 rounded-pill border border-star/20 px-3.5 text-xs font-semibold text-star/85 transition hover:border-sea"
                        >
                          고증 보기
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
                  <div role="group" aria-label="권역 필터" className="flex flex-wrap gap-1.5">
                    {STAGE_REGIONS.map((region) => (
                      <button
                        key={region}
                        type="button"
                        aria-pressed={regionFilter === region}
                        onClick={() => setRegionFilter(region)}
                        className="min-h-9 rounded-pill border border-sea/25 bg-ink/80 px-3.5 text-xs font-semibold text-star transition hover:border-sea aria-pressed:border-sea aria-pressed:bg-sea aria-pressed:text-midnight"
                      >
                        {region}
                      </button>
                    ))}
                  </div>

                  <div role="group" aria-label="수집 필터" className="flex gap-1.5">
                    {(
                      [
                        ["all", "전체"],
                        ["unplayed", "미탐험"],
                        ["cleared", "수집 완료"],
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
                      63곳 설화 장소 탐색
                    </label>
                    <span role="status" className="text-xs font-semibold text-sea">
                      {filteredStages.length} / {ALL_STAGE_LIST.length}곳
                    </span>
                  </div>
                  <input
                    id="smash-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="용두암, 영실, 비양도, 산방산, 정방폭포, 마라도…"
                    className="w-full rounded-pill border border-sea/35 bg-midnight px-4 py-2.5 text-sm text-star placeholder:text-star/50"
                  />

                  {filteredStages.length > 0 ? (
                    <ul
                      aria-label="63곳 설화 장소 목록"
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
                      title="조건에 맞는 장소가 없어요."
                      hint="검색어나 권역·수집 필터를 바꿔 보세요."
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
                      {selectedMeta.region} · {selectedMeta.mechanicLabel}
                    </span>
                    {selectedMeta.sensitiveProtected && (
                      <span className="inline-flex items-center gap-1 rounded-pill bg-star-warm/15 px-2.5 py-1 text-[11px] font-bold text-star-warm">
                        <ShieldCheck size={12} aria-hidden="true" />
                        보호 순화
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
                    {selectedBookmarked ? "찜함" : "설화 찜하기"}
                  </button>
                </div>

                <h2 className="font-display text-3xl font-bold text-star">{selectedMeta.placeName}</h2>

                <p className="text-sm leading-relaxed text-star/90">{selectedMeta.storyContext}</p>

                <div className="space-y-1.5 rounded-card border border-sea/25 bg-midnight/75 p-3.5 text-sm">
                  <p className="font-semibold text-sea">
                    {selectedMeta.archiveOnly
                      ? "[해설 전용 아카이브]"
                      : `[창작 무대] ${selectedMeta.creativeObject}`}
                  </p>
                  <p className="text-star/85">{selectedMeta.creativePrompt}</p>
                  <p className="pt-1 text-xs text-star-warm/90">{selectedMeta.variantNote}</p>
                  <p className="text-xs text-star/65">{selectedMeta.ethicsNote}</p>
                </div>

                {selectedStoryboard && (
                  <div className="rounded-card border border-star/15 bg-midnight/45 p-3.5 text-xs leading-relaxed text-star/80">
                    <p className="font-semibold text-star-warm">장면 지시서</p>
                    <p className="mt-1">구도 · {selectedStoryboard.reference}</p>
                    <p className="mt-1">
                      {selectedStoryboard.action} → {selectedStoryboard.change}
                    </p>
                  </div>
                )}

                {selectedStory ? (
                  <div className="space-y-2 border-t border-sea/20 pt-3 text-sm text-star/90">
                    <div className="flex items-center gap-2">
                      <span className="rounded-pill bg-night px-2 py-0.5 text-[11px] font-semibold text-cotton">
                        [채록] {selectedStory.kind}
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
                              출처: {title}
                            </a>
                          ) : (
                            <p key={title} className="text-star/65">
                              출처: {title}
                            </p>
                          ),
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1.5 border-t border-sea/20 pt-3 text-xs text-star/80">
                    <p className="font-semibold text-star-warm">[채록 결말 미리보기]</p>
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
                          출처: {src.title}
                        </a>
                      ) : (
                        <p key={src.title} className="text-star/65">
                          출처: {src.title}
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
                        해설 무대 열기
                      </>
                    ) : (
                      <>
                        <Play size={15} fill="currentColor" aria-hidden="true" />
                        무대 플레이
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
                      {expandedStory ? "원문 접기" : "채록 원문 보기"}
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
