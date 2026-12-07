"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  BookmarkCheck,
  BookOpen,
  ChevronRight,
  Compass,
  Copy,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { MythImage } from "@/components/MythImage";
import { MYTH_CONTAINER } from "@/components/MythSection";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { ALL_STAGE_LIST, STAGE_REGIONS } from "@/lib/myth-game/registry";
import type { MythRegion } from "@/lib/myth-game/types";
import {
  COMPANION_TYPES,
  STARTER_TEMPLATES,
  STORY_CHAPTERS,
  TIME_SLOTS,
  autoFillDaysByRegion,
  createPlanFromTemplate,
  formatItineraryText,
  fromApiPackage,
  getStoryImageForPlace,
  resizePackageDays,
  resolveCourseHero,
  useSavedMythPackages,
  type CustomMythPackage,
  type StarterTemplate,
  type StoryChapter,
  type TimeSlot,
} from "@/lib/myth-package-builder";
import { periodLabel, type MythPackage } from "@/lib/myth-packages";

export function MythPackageBuilder({ apiPackages = [] }: { apiPackages?: MythPackage[] }) {
  const templates: StarterTemplate[] = useMemo(() => {
    if (apiPackages.length === 0) return [...STARTER_TEMPLATES];
    return apiPackages.map(fromApiPackage);
  }, [apiPackages]);

  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id ?? STARTER_TEMPLATES[0].id);
  const [plan, setPlan] = useState<CustomMythPackage>(() =>
    createPlanFromTemplate(templates[0] ?? STARTER_TEMPLATES[0]),
  );
  const [activeDay, setActiveDay] = useState(1);
  const [paletteRegion, setPaletteRegion] = useState<MythRegion | "전체">("전체");
  const [paletteQuery, setPaletteQuery] = useState("");
  const [feedback, setFeedback] = useState("");
  const courseRailRef = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();
  const railProgress = useScrollProgress(courseRailRef, "pass");
  const railShift = desktop
    ? { transform: `translateX(calc(min(0px, 100vw - 100% - 6rem) * ${railProgress}))` }
    : undefined;

  const { saved, savePlan, removePlan } = useSavedMythPackages();

  const totalStops = useMemo(
    () => plan.days.reduce((sum, day) => sum + day.stops.length, 0),
    [plan.days],
  );

  const includedPlaceIds = useMemo(() => {
    const set = new Set<string>();
    for (const day of plan.days) {
      for (const stop of day.stops) {
        if (stop.placeId) set.add(stop.placeId);
      }
    }
    return set;
  }, [plan.days]);

  const palettePlaces = useMemo(() => {
    const q = paletteQuery.trim().toLowerCase();
    return ALL_STAGE_LIST.filter((meta) => {
      if (meta.archiveOnly) return false;
      if (paletteRegion !== "전체" && meta.region !== paletteRegion) return false;
      if (!q) return true;
      return (
        meta.placeName.toLowerCase().includes(q) ||
        meta.storyContext.toLowerCase().includes(q) ||
        meta.region.toLowerCase().includes(q)
      );
    });
  }, [paletteRegion, paletteQuery]);

  const currentDayObj = plan.days[activeDay - 1] ?? plan.days[0];

  function loadTemplate(tpl: StarterTemplate) {
    setSelectedTemplateId(tpl.id);
    setPlan(createPlanFromTemplate(tpl));
    setActiveDay(1);
    setFeedback(`「${tpl.title}」 이야기 코스를 불러왔어요. 원하는 장소를 더해 나만의 여정으로 완성해 보세요!`);
  }

  function changeNights(nights: number) {
    setPlan((prev) => ({
      ...prev,
      nights,
      days: resizePackageDays(prev.days, nights),
    }));
    setActiveDay((prevDay) => Math.min(prevDay, nights + 1));
  }

  function addPlaceToDay(placeId: string) {
    const meta = ALL_STAGE_LIST.find((m) => m.placeId === placeId);
    if (!meta) return;
    setPlan((prev) => {
      const nextDays = prev.days.map((d) => {
        if (d.day !== activeDay) return d;
        const nextSlot = TIME_SLOTS[Math.min(d.stops.length, TIME_SLOTS.length - 1)];
        const nextChapter = STORY_CHAPTERS[Math.min(d.stops.length, STORY_CHAPTERS.length - 1)];
        return {
          ...d,
          stops: [
            ...d.stops,
            {
              id: `${placeId}-${Date.now()}`,
              placeId: meta.placeId,
              place: meta.placeName,
              region: meta.region,
              time: nextSlot,
              chapter: nextChapter,
              story: meta.storyContext,
              viewpoint: meta.endingLines[0] ?? "현장에서 설화의 장면을 떠올려 보세요.",
              imageSrc: getStoryImageForPlace(meta.placeId),
            },
          ],
        };
      });
      return { ...prev, days: nextDays };
    });
    setFeedback(`${activeDay}일차 이야기에 「${meta.placeName}」을(를) 담았어요.`);
  }

  function removeStop(dayNum: number, stopId: string) {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.day === dayNum ? { ...d, stops: d.stops.filter((s) => s.id !== stopId) } : d,
      ),
    }));
  }

  function moveStop(dayNum: number, index: number, dir: -1 | 1) {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((d) => {
        if (d.day !== dayNum) return d;
        const target = index + dir;
        if (target < 0 || target >= d.stops.length) return d;
        const stops = [...d.stops];
        const [picked] = stops.splice(index, 1);
        stops.splice(target, 0, picked);
        return { ...d, stops };
      }),
    }));
  }

  function updateStop(dayNum: number, stopId: string, patch: { time?: TimeSlot; chapter?: StoryChapter }) {
    setPlan((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.day === dayNum
          ? { ...d, stops: d.stops.map((s) => (s.id === stopId ? { ...s, ...patch } : s)) }
          : d,
      ),
    }));
  }

  function handleAutoFill() {
    const nextDays = autoFillDaysByRegion(paletteRegion, plan.nights);
    const firstPlaceId = nextDays[0]?.stops[0]?.placeId;
    const regionHeroHint =
      paletteRegion === "서부"
        ? "영등할망"
        : paletteRegion === "동부"
          ? "금백주"
          : paletteRegion === "서귀포"
            ? "산방덕이"
            : paletteRegion === "제주시"
              ? "삼신인"
              : "설문대할망";
    const hero = resolveCourseHero(regionHeroHint, firstPlaceId);

    setPlan((prev) => ({
      ...prev,
      heroName: hero.heroName,
      heroImage: hero.heroImage,
      storyArc:
        paletteRegion === "전체"
          ? "제주 전역의 설화를 기승전결로 이어 걷는 여정"
          : `${paletteRegion} 권역의 설화를 한 편의 이야기로 엮어 걷는 여정`,
      days: nextDays,
    }));
    setActiveDay(1);
    setFeedback(
      `${paletteRegion === "전체" ? "제주 전역" : `${paletteRegion} 권역`} 설화로 ${periodLabel(plan.nights)} 이야기 코스를 엮어 드렸어요.`,
    );
  }

  function handleSave() {
    const trimmed = plan.title.trim() || "나만의 제주 신화 여정";
    const savedRecord = savePlan({ ...plan, title: trimmed });
    setFeedback(`「${savedRecord.title}」 코스를 저장했어요! 핸드폰 화면 아래에서 언제든 다시 꺼내 볼 수 있어요.`);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formatItineraryText(plan));
      setFeedback("완성된 신화 이야기 코스를 클립보드에 복사했어요!");
    } catch {
      setFeedback("코스 복사에 실패했어요. 브라우저 권한을 확인해 주세요.");
    }
  }

  return (
    <div className="mt-10 space-y-8">
      {/* 1. 하나의 설화 서사로 추천하는 대표 신화 코스 (스크롤 연동 가로 레일) */}
      <div className="space-y-4">
        <div className={`${MYTH_CONTAINER} flex flex-wrap items-end justify-between gap-2`}>
          <div>
            <p className="text-xs font-bold tracking-wider text-ocean-ink/80 uppercase">
              STEP 01 · 이야기로 고르는 추천 신화 코스
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-ink md:text-2xl">
              어떤 설화의 흐름을 따라 제주를 걸어 볼까요?
            </h3>
          </div>
          <span className="text-xs font-medium text-ocean-ink">
            스크롤을 내리면 설화 코스가 가로로 펼쳐집니다 · 고르면 오른쪽 핸드폰 일정표에 담겨요
          </span>
        </div>

        <div ref={courseRailRef} className="no-scrollbar overflow-x-auto py-1 md:overflow-visible">
          <ul
            aria-label="추천 신화 코스"
            style={railShift}
            className="flex w-max snap-x gap-4 px-4 will-change-transform lg:px-12 xl:pl-[max(3rem,calc((100vw-72rem)/2+3rem))]"
          >
            {templates.map((tpl) => {
              const isSelected = selectedTemplateId === tpl.id;
              const tplStops = tpl.days.reduce((sum, d) => sum + d.stops.length, 0);
              return (
                <li
                  key={tpl.id}
                  className={`flex w-[280px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-card border-2 bg-surface shadow-sm transition sm:w-[300px] md:w-[330px] ${
                    isSelected ? "border-ink shadow-md" : "border-transparent hover:border-twilight/40"
                  }`}
                >
                <div>
                  {/* 코스 설화 주인공 일러스트 배너 */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink">
                    <MythImage
                      src={tpl.heroImage}
                      alt={`${tpl.heroName} — ${tpl.title}`}
                      label={tpl.heroName}
                      className="size-full object-top transition duration-500 hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-transparent"
                    />
                    <span className="absolute left-3 top-3 rounded-pill bg-surface/90 px-2.5 py-0.5 text-[11px] font-bold text-ocean-ink backdrop-blur-sm">
                      {periodLabel(tpl.nights)} · {tplStops}곳
                    </span>
                    <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-white">
                      <span className="text-xs font-bold drop-shadow">
                        주인공 · {tpl.heroName}
                      </span>
                      <span className="rounded-pill bg-white/20 px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm">
                        {tpl.recommendedFor}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 p-4">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="font-semibold text-secondary">{tpl.myth}</span>
                      {tpl.season && (
                        <span className="rounded-pill bg-secondary/15 px-2 py-0.5 text-[11px] font-semibold text-secondary">
                          {tpl.season}
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-lg font-bold leading-snug text-ink">{tpl.title}</h4>
                    <p className="text-xs leading-relaxed text-muted">{tpl.summary}</p>
                    <ul className="space-y-1 border-t border-line pt-2 text-xs text-ink/80">
                      {tpl.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <BookOpen size={12} className="mt-0.5 shrink-0 text-secondary" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => loadTemplate(tpl)}
                    className={`min-h-10 w-full rounded-pill px-4 text-xs font-bold transition ${
                      isSelected
                        ? "bg-ink text-white"
                        : "bg-island-sky text-ocean-ink hover:bg-primary hover:text-white"
                    }`}
                  >
                    {isSelected ? "지금 짜고 있는 이야기" : "이 이야기 따라 코스 짜기"}
                  </button>
                </div>
              </li>
            );
          })}
          </ul>
        </div>
      </div>

      {/* 2. 왼쪽: 신화 스토리 코스 빌더 / 오른쪽: 기존 시그니처 핸드폰 화면 그대로 유지! */}
      <div className={`${MYTH_CONTAINER} grid gap-8 md:grid-cols-[1.25fr_0.9fr] md:items-start`}>
        {/* 왼쪽: 나만의 설화 여정 편집 */}
        <div className="min-w-0 space-y-5">
          {/* 여정 제목 · 기간 · 동행 */}
          <div className="space-y-4 rounded-card bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-ink">
                STEP 02 · 나만의 신화 여정 다듬기
              </h3>
              <span className="text-xs font-semibold text-secondary">
                서막 → 전개 → 절정 → 여운
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="pkg-title" className="block text-xs font-bold text-ink/80">
                  나의 신화 여행 제목
                </label>
                <input
                  id="pkg-title"
                  type="text"
                  value={plan.title}
                  onChange={(e) => setPlan((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="예: 설문대할망의 발자취를 걷는 2박 3일"
                  className="w-full rounded-pill border border-line bg-island-sky/35 px-4 py-2.5 text-sm font-medium text-ink"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-ink/80">여행 기간</span>
                <div role="group" aria-label="여행 기간" className="flex gap-1.5">
                  {[0, 1, 2].map((nights) => (
                    <button
                      key={nights}
                      type="button"
                      aria-pressed={plan.nights === nights}
                      onClick={() => changeNights(nights)}
                      className="min-h-10 flex-1 rounded-pill border border-line bg-surface px-3 text-xs font-bold text-ink transition aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                    >
                      {periodLabel(nights)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-ink/80">함께 걷는 이</span>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANION_TYPES.map((who) => (
                    <button
                      key={who}
                      type="button"
                      aria-pressed={plan.companion === who}
                      onClick={() => setPlan((prev) => ({ ...prev, companion: who }))}
                      className="min-h-9 rounded-pill border border-line bg-surface px-3 text-xs font-semibold text-ink transition aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white"
                    >
                      {who}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-card bg-island-sky/35 p-3 text-xs leading-relaxed text-ocean-ink">
              <MythImage
                src={plan.heroImage}
                alt={plan.heroName}
                label={plan.heroName}
                className="size-12 shrink-0 rounded-2xl object-top shadow-sm"
              />
              <div className="min-w-0">
                <p className="font-bold text-ink">이 코스의 주인공 · {plan.heroName}</p>
                <p className="text-ocean-ink/90">{plan.storyArc}</p>
              </div>
            </div>
          </div>

          {/* 일자별 스토리 타임라인 편집 */}
          <div className="space-y-4 rounded-card bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="일차 선택">
                {plan.days.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    role="tab"
                    aria-selected={activeDay === d.day}
                    onClick={() => setActiveDay(d.day)}
                    className={`min-h-10 rounded-pill px-4 text-xs font-bold transition ${
                      activeDay === d.day
                        ? "bg-ink text-white"
                        : "bg-island-sky/70 text-ocean-ink hover:bg-island-sky"
                    }`}
                  >
                    {d.day}일차 ({d.stops.length}곳)
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAutoFill}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-secondary/40 bg-secondary/10 px-3.5 text-xs font-bold text-secondary transition hover:bg-secondary hover:text-white"
              >
                <Wand2 size={14} aria-hidden="true" />
                {paletteRegion === "전체" ? "전체" : paletteRegion} 이야기 코스 자동 추천
              </button>
            </div>

            {currentDayObj && (
              <div className="space-y-3">
                <input
                  type="text"
                  aria-label={`${currentDayObj.day}일차 이야기 소제목`}
                  value={currentDayObj.title}
                  onChange={(e) =>
                    setPlan((prev) => ({
                      ...prev,
                      days: prev.days.map((d) =>
                        d.day === currentDayObj.day ? { ...d, title: e.target.value } : d,
                      ),
                    }))
                  }
                  className="w-full rounded-pill border border-line bg-island-sky/25 px-3.5 py-2 text-xs font-semibold text-ink"
                />

                {currentDayObj.stops.length === 0 ? (
                  <p className="rounded-card border border-dashed border-line py-8 text-center text-sm text-muted">
                    아래 63곳 설화 장소에서 {currentDayObj.day}일차에 만날 이야기를 담아 보세요.
                  </p>
                ) : (
                  <ol className="space-y-2.5">
                    {currentDayObj.stops.map((stop, idx) => (
                      <li
                        key={stop.id}
                        className="flex flex-col gap-2.5 rounded-card border border-line bg-island-sky/20 p-3.5 sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <MythImage
                            src={stop.imageSrc ?? plan.heroImage}
                            alt={stop.place}
                            label={stop.place}
                            className="size-12 shrink-0 rounded-xl shadow-xs"
                          />
                          <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              aria-label={`${stop.place} 이야기 단계`}
                              value={stop.chapter}
                              onChange={(e) =>
                                updateStop(currentDayObj.day, stop.id, {
                                  chapter: e.target.value as StoryChapter,
                                })
                              }
                              className="rounded-pill bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-white"
                            >
                              {STORY_CHAPTERS.map((ch) => (
                                <option key={ch} value={ch}>
                                  {ch}
                                </option>
                              ))}
                            </select>
                            <select
                              aria-label={`${stop.place} 시간대`}
                              value={stop.time}
                              onChange={(e) =>
                                updateStop(currentDayObj.day, stop.id, {
                                  time: e.target.value as TimeSlot,
                                })
                              }
                              className="rounded-pill border border-line bg-surface px-2.5 py-0.5 text-xs font-bold text-ocean-ink"
                            >
                              {TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>
                                  {slot}
                                </option>
                              ))}
                            </select>
                            <span className="font-bold text-ink">{stop.place}</span>
                            <span className="rounded-pill bg-surface px-2 py-0.5 text-[11px] text-muted">
                              {stop.region}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-ink/85">{stop.story}</p>
                          <p className="text-[11px] text-ocean-ink">
                            ✦ 현장에서 바라볼 포인트 · {stop.viewpoint}
                          </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                          <button
                            type="button"
                            disabled={idx === 0}
                            aria-label={`${stop.place} 위로 이동`}
                            onClick={() => moveStop(currentDayObj.day, idx, -1)}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ink disabled:opacity-35"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === currentDayObj.stops.length - 1}
                            aria-label={`${stop.place} 아래로 이동`}
                            onClick={() => moveStop(currentDayObj.day, idx, 1)}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-ink disabled:opacity-35"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            aria-label={`${stop.place} 삭제`}
                            onClick={() => removeStop(currentDayObj.day, stop.id)}
                            className="inline-flex size-8 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </div>

          {/* 63곳 설화 장소 팔레트 */}
          <div className="space-y-3 rounded-card bg-surface p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-ink">
                설화가 깃든 장소 더 담기 → {activeDay}일차
              </h3>
              <span className="text-xs font-semibold text-secondary">{palettePlaces.length}곳</span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STAGE_REGIONS.map((reg) => (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={paletteRegion === reg}
                  onClick={() => setPaletteRegion(reg)}
                  className="min-h-8 rounded-pill border border-line bg-surface px-3 text-xs font-semibold text-ink transition aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {reg}
                </button>
              ))}
            </div>

            <input
              type="search"
              value={paletteQuery}
              onChange={(e) => setPaletteQuery(e.target.value)}
              placeholder="장소나 설화 키워드로 찾아 코스에 담기 (예: 용두암, 영실, 비양도, 폭포)…"
              className="w-full rounded-pill border border-line bg-island-sky/30 px-4 py-2 text-sm text-ink"
            />

            <ul className="grid max-h-60 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {palettePlaces.map((meta) => {
                const alreadyIn = includedPlaceIds.has(meta.placeId);
                return (
                  <li
                    key={meta.placeId}
                    className="flex items-center justify-between gap-2 rounded-card border border-line bg-island-sky/15 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink">
                        {meta.placeName}{" "}
                        <span className="font-normal text-muted">· {meta.region}</span>
                      </p>
                      <p className="truncate text-[11px] text-muted">{meta.storyContext}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addPlaceToDay(meta.placeId)}
                      className={`inline-flex min-h-8 shrink-0 items-center gap-1 rounded-pill px-2.5 text-[11px] font-bold transition ${
                        alreadyIn
                          ? "bg-secondary/15 text-secondary"
                          : "bg-ink text-white hover:bg-primary"
                      }`}
                    >
                      <Plus size={12} aria-hidden="true" />
                      {alreadyIn ? "또 담기" : "담기"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* 오른쪽: 기존 시그니처 핸드폰 화면 그대로 유지 + 실시간 내 설화 코스 반영 */}
        <aside className="min-w-0 space-y-5 md:sticky md:top-20">
          <div className="mx-auto w-full max-w-[340px] rounded-[40px] border-8 border-ink bg-surface p-4 shadow-xl">
            <div className="mx-auto mb-3.5 h-1.5 w-16 rounded-pill bg-line" aria-hidden="true" />
            <div className="relative h-36 w-full overflow-hidden rounded-2xl bg-ink">
              <MythImage
                src={plan.heroImage}
                alt={`${plan.heroName} — ${plan.title}`}
                label={plan.heroName}
                className="size-full object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/15 to-transparent"
              />
              <span className="absolute bottom-2.5 left-3 rounded-pill bg-ink/60 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-sm">
                주인공 · {plan.heroName}
              </span>
            </div>

            <div className="mt-3.5 space-y-1">
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
                <Sparkles size={12} aria-hidden="true" />
                {plan.theme} · {periodLabel(plan.nights)} · {plan.companion}
              </p>
              <p className="font-display text-lg font-bold leading-snug text-ink">
                {plan.title || "나만의 제주 신화 여정"}
              </p>
              <p className="text-[11px] text-muted">총 {totalStops}곳의 이야기가 이어집니다</p>
            </div>

            <ol className="mt-4 max-h-80 space-y-4 overflow-y-auto pr-1">
              {plan.days.map((d) => (
                <li key={d.day}>
                  <p className="text-xs font-bold text-ink">
                    {d.day}일차 <span className="font-medium text-muted">· {d.title}</span>
                  </p>
                  {d.stops.length === 0 ? (
                    <p className="mt-1.5 border-l-2 border-line pl-3 text-xs text-muted">
                      아직 담긴 장소가 없어요.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2.5 border-l-2 border-line pl-3">
                      {d.stops.map((s) => (
                        <li key={s.id} className="text-xs">
                          <span className="flex items-center gap-1 font-semibold text-ink">
                            <MapPin size={13} className="shrink-0 text-secondary" aria-hidden="true" />
                            <span className="rounded bg-island-sky px-1.5 py-0.5 text-[10px] font-bold text-ocean-ink">
                              {s.chapter}
                            </span>
                            <span className="truncate">{s.place}</span>
                            <span className="ml-auto shrink-0 text-[11px] font-normal text-muted">
                              {s.time}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
                            {s.story}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>

            {feedback && (
              <p
                role="status"
                className="mt-3 rounded-2xl bg-island-sky/60 px-3 py-2 text-[11px] font-semibold text-ocean-ink"
              >
                {feedback}
              </p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-pill bg-primary px-3 text-xs font-bold text-white transition hover:bg-primary-dark"
              >
                <BookmarkCheck size={14} aria-hidden="true" />
                코스 저장
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-10 items-center justify-center gap-1 rounded-pill border border-line bg-surface px-3 text-xs font-bold text-ink transition hover:bg-island-sky/50"
              >
                <Copy size={13} aria-hidden="true" />
                이야기 복사
              </button>
            </div>

            <Link
              href="/myth-smash"
              className="mt-2.5 flex min-h-10 items-center justify-center gap-1 rounded-pill bg-ink text-xs font-bold text-white transition hover:bg-ocean-ink"
            >
              <Compass size={14} aria-hidden="true" />
              탐색에서 코스 설화 체험하기
              <ChevronRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {/* 저장한 내 신화 코스 목록 */}
          {saved.length > 0 && (
            <div className="mx-auto w-full max-w-[340px] space-y-2 rounded-card bg-surface/95 p-4 shadow-sm">
              <p className="text-xs font-bold text-ocean-ink">
                저장한 내 신화 코스 ({saved.length})
              </p>
              <ul className="space-y-1.5">
                {saved.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-card border border-line bg-island-sky/25 px-3 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPlan(item);
                        setActiveDay(1);
                        setFeedback(`저장한 「${item.title}」 코스를 핸드폰 화면에 불러왔어요.`);
                      }}
                      className="min-w-0 flex-1 text-left hover:text-secondary"
                    >
                      <p className="truncate font-bold text-ink">{item.title}</p>
                      <p className="text-[11px] text-muted">
                        {periodLabel(item.nights)} · {item.companion} ·{" "}
                        {item.days.reduce((s, d) => s + d.stops.length, 0)}곳
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`${item.title} 삭제`}
                      onClick={() => removePlan(item.id)}
                      className="inline-flex size-8 items-center justify-center rounded-full text-muted hover:text-ink"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
