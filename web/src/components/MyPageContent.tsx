"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Bookmark,
  BookmarkX,
  BookOpen,
  Check,
  Compass,
  Crown,
  LogIn,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  UserCheck,
  Wand2,
  X,
} from "lucide-react";
import { MyCourseGuideModal } from "@/components/MyCourseGuideModal";
import { MythImage } from "@/components/MythImage";
import { Loading } from "@/components/States";
import { btnPrimary } from "@/components/ui";
import { useAuth } from "@/hooks/useAuth";
import { useLang } from "@/hooks/useLang";
import { regionLabel } from "@/lib/i18n";
import { translateValue } from "@/lib/i18n-ui";
import { canProceedWithConsent, saveConsentRecord } from "@/lib/privacy";
import {
  groupBookmarksByRegion,
  groupBookmarksByTheme,
  useMythBookmarks,
} from "@/lib/myth-bookmarks";
import { getCurrentRank, getEarnedBadges, TOTAL_MYTH_COUNT } from "@/lib/myth-game/badges";
import { useHallOfFame } from "@/lib/myth-game/hall-of-fame";
import { ALL_STAGE_LIST } from "@/lib/myth-game/registry";
import { useClearedStages } from "@/lib/myth-game/storage";
import {
  COMPANION_TYPES,
  STORY_CHAPTERS,
  TIME_SLOTS,
  getStoryImageForPlace,
  resizePackageDays,
  useSavedMythPackages,
  type CustomMythPackage,
  type StoryChapter,
  type TimeSlot,
} from "@/lib/myth-package-builder";

type GroupMode = "region" | "theme";

export function MyPageContent() {
  const { lang, t } = useLang();
  const mp = t.ui.mypage;
  const g = t.ui.guide;
  const ui = t.ui.common;
  const m = t.mythPage;
  const fmtGroupLabel = (label: string) =>
    groupMode === "region" ? regionLabel(lang, label) : translateValue(ui.mythThemes, label);
  const { loading: authLoading, configured, token, email, userName, signInWithGoogle, signOut } = useAuth();
  const [agreed, setAgreed] = useState(false);
  const [loginError, setLoginError] = useState(false);
  const canLogin = canProceedWithConsent(agreed);
  const { bookmarks, removeBookmark } = useMythBookmarks();
  const { clearedList } = useClearedStages();
  const { myEntry } = useHallOfFame();
  const { saved: savedCourses, updatePlan, removePlan } = useSavedMythPackages();
  const [groupMode, setGroupMode] = useState<GroupMode>("region");
  const [editingCourse, setEditingCourse] = useState<CustomMythPackage | null>(null);
  const [editDay, setEditDay] = useState(1);
  const [newPlaceId, setNewPlaceId] = useState("");
  const [tourCourse, setTourCourse] = useState<CustomMythPackage | null>(null);

  const playableStages = useMemo(
    () => ALL_STAGE_LIST.filter((s) => !s.archiveOnly),
    [],
  );

  function startEditing(course: CustomMythPackage) {
    setEditingCourse({
      ...course,
      days: course.days.map((d) => ({ ...d, stops: d.stops.map((s) => ({ ...s })) })),
    });
    setEditDay(course.days[0]?.day ?? 1);
    setNewPlaceId("");
  }

  function moveEditStop(dayNum: number, idx: number, dir: -1 | 1) {
    setEditingCourse((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((d) => {
          if (d.day !== dayNum) return d;
          const target = idx + dir;
          if (target < 0 || target >= d.stops.length) return d;
          const stops = [...d.stops];
          const [picked] = stops.splice(idx, 1);
          stops.splice(target, 0, picked);
          return { ...d, stops };
        }),
      };
    });
  }

  function addEditStop(dayNum: number, placeId: string) {
    const meta = ALL_STAGE_LIST.find((s) => s.placeId === placeId);
    if (!meta) return;
    setEditingCourse((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        days: prev.days.map((d) => {
          if (d.day !== dayNum) return d;
          const nextSlot = TIME_SLOTS[Math.min(d.stops.length, TIME_SLOTS.length - 1)];
          const nextChapter = STORY_CHAPTERS[Math.min(d.stops.length, STORY_CHAPTERS.length - 1)];
          return {
            ...d,
            stops: [
              ...d.stops,
              {
                id: `${meta.placeId}-${Date.now()}`,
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
        }),
      };
    });
    setNewPlaceId("");
  }

  const clearedCount = useMemo(() => {
    const valid = new Set(ALL_STAGE_LIST.map((s) => s.placeId));
    return clearedList.filter((id) => valid.has(id)).length;
  }, [clearedList]);

  const currentRank = getCurrentRank(clearedCount);
  const earnedBadges = getEarnedBadges(clearedCount);

  const groupedBookmarks = useMemo(
    () => (groupMode === "region" ? groupBookmarksByRegion(bookmarks) : groupBookmarksByTheme(bookmarks)),
    [bookmarks, groupMode],
  );

  return (
    <div className="bg-island-sky min-h-[calc(100vh-3.5rem)] text-ink">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:py-16 lg:px-12">
        {/* 상단 프로필 · 요약 헤더 */}
        <header className="flex flex-col gap-5 rounded-card bg-surface p-6 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-secondary">
              {currentRank.isMaster ? (
                <Crown size={14} aria-hidden="true" />
              ) : (
                <Sparkles size={14} aria-hidden="true" />
              )}
              {currentRank.isMaster && myEntry ? myEntry.honorificTitle : currentRank.title}
            </p>
            <h1 className="font-display text-3xl font-bold text-ink md:text-4xl">{t.nav.mypage}</h1>
            <p className="text-sm text-muted">
              {mp.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">{mp.statBookmarks}</p>
              <p className="font-display text-2xl font-bold text-ink">{bookmarks.length}</p>
            </div>
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">{mp.statCleared}</p>
              <p className="font-display text-2xl font-bold text-ink">
                {clearedCount}
                <span className="text-xs font-normal text-muted">/{TOTAL_MYTH_COUNT}</span>
              </p>
            </div>
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">{mp.statSavedCourses}</p>
              <p className="font-display text-2xl font-bold text-ink">{savedCourses.length}</p>
            </div>
          </div>
        </header>

        {/* 로그인 상태 / 비로그인 시 로그인 안내 */}
        <section aria-label={mp.loginBannerTitle} className="rounded-card bg-surface p-5 shadow-sm sm:p-6">
          {authLoading ? (
            <Loading text={g.loginLoading} />
          ) : token ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                <UserCheck size={18} className="shrink-0 text-secondary" aria-hidden="true" />
                <span>{mp.loggedInAs(userName || email || g.you)}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/guide"
                  className="text-xs font-bold text-secondary hover:underline"
                >
                  {mp.loginGuideLink}
                </Link>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-line px-3.5 text-xs font-semibold text-muted transition hover:border-ink hover:text-ink"
                >
                  <LogOut size={13} aria-hidden="true" />
                  {mp.logoutBtn}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink sm:text-xl">
                    <LogIn size={19} className="text-primary" aria-hidden="true" />
                    {mp.loginBannerTitle}
                  </h2>
                  <p className="text-sm text-muted">{mp.loginBannerBody}</p>
                </div>
                <Link href="/guide" className="text-xs font-bold text-secondary hover:underline">
                  {mp.loginGuideLink}
                </Link>
              </div>

              {configured ? (
                <div className="space-y-3">
                  <div className="space-y-1.5 rounded-card border border-line bg-island-sky/25 p-4 text-sm">
                    <p className="font-bold text-ink">{g.consentTitle}</p>
                    <ul className="list-disc space-y-1 pl-5 text-xs text-muted">
                      <li>{g.consentItemsLabel}: {g.consentItems}</li>
                      <li>{g.consentPurposeLabel}: {g.consentPurpose}</li>
                      <li>{g.consentRetentionLabel}: {g.consentRetention}</li>
                    </ul>
                    <p className="text-xs text-muted">{g.consentRefusal}</p>
                    <div className="pt-0.5">
                      <Link href="/privacy" className="text-xs font-semibold text-primary underline">
                        {g.consentPolicyLink}
                      </Link>
                    </div>
                  </div>

                  <label className="flex cursor-pointer items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-primary"
                      checked={agreed}
                      onChange={(event) => setAgreed(event.target.checked)}
                    />
                    <span>{g.consentCheckbox}</span>
                  </label>

                  {!canLogin && (
                    <p className="text-xs text-muted">{g.consentRequiredHint}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      className={`${btnPrimary} disabled:cursor-not-allowed disabled:opacity-50`}
                      disabled={!canLogin}
                      onClick={() => {
                        if (!canProceedWithConsent(agreed)) return;
                        setLoginError(false);
                        saveConsentRecord();
                        void signInWithGoogle("/mypage").catch(() => setLoginError(true));
                      }}
                    >
                      {g.login}
                    </button>
                    {loginError && (
                      <p role="alert" className="text-xs font-semibold text-primary">
                        {g.loginUnavailable}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="rounded-card border border-line bg-island-sky/25 px-4 py-3 text-xs text-muted">
                  {g.loginUnavailable}
                </p>
              )}
            </div>
          )}
        </section>

        {/* 1. 찜한 설화 보관함 (위치별 · 관련 설화 내용별 분류 + AI 가이드 코스 추천 연동) */}
        <section aria-label={mp.bookmarksHeading(bookmarks.length)} className="space-y-5 rounded-card bg-surface p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
                <Bookmark size={22} className="text-secondary" aria-hidden="true" />
                {mp.bookmarksHeading(bookmarks.length)}
              </h2>
              <p className="text-sm text-muted">
                {mp.bookmarksDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label={mp.tabRegion} className="flex rounded-pill bg-island-sky/60 p-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupMode === "region"}
                  onClick={() => setGroupMode("region")}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-pill px-3.5 text-xs font-bold transition ${
                    groupMode === "region" ? "bg-ink text-white" : "text-ocean-ink hover:text-ink"
                  }`}
                >
                  <MapPin size={13} aria-hidden="true" />
                  {mp.tabRegion}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={groupMode === "theme"}
                  onClick={() => setGroupMode("theme")}
                  className={`inline-flex min-h-9 items-center gap-1 rounded-pill px-3.5 text-xs font-bold transition ${
                    groupMode === "theme" ? "bg-ink text-white" : "text-ocean-ink hover:text-ink"
                  }`}
                >
                  <Tag size={13} aria-hidden="true" />
                  {mp.tabTheme}
                </button>
              </div>

              {bookmarks.length > 0 && (
                <Link
                  href="/guide?from=bookmarks"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-primary px-4 text-xs font-bold text-white transition hover:bg-primary-dark"
                >
                  <Wand2 size={14} aria-hidden="true" />
                  {mp.allBookmarksAiCta}
                </Link>
              )}
            </div>
          </div>

          {bookmarks.length === 0 ? (
            <div className="space-y-4 rounded-card border border-dashed border-line bg-island-sky/25 px-6 py-12 text-center">
              <p className="font-display text-lg font-bold text-ink">
                {mp.emptyTitle}
              </p>
              <p className="text-sm text-muted">
                {mp.emptyBody}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href="/explore"
                  className="inline-flex min-h-10 items-center rounded-pill bg-ink px-5 text-sm font-bold text-white hover:bg-ocean-ink"
                >
                  {mp.browseHomeCta}
                </Link>
                <Link
                  href="/myth-smash"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-line bg-surface px-5 text-sm font-bold text-ink hover:bg-island-sky/40"
                >
                  <Compass size={15} aria-hidden="true" />
                  {mp.browseExploreCta}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedBookmarks.map((group) => (
                <div
                  key={group.label}
                  className="space-y-3 rounded-card border border-line bg-island-sky/25 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-pill bg-ink px-3 py-1 text-xs font-bold text-white">
                        {fmtGroupLabel(group.label)}
                      </span>
                      <span className="text-xs font-semibold text-ocean-ink">
                        {ui.stories(group.items.length)}
                      </span>
                    </div>
                    <Link
                      href={`/guide?from=bookmarks&mode=${groupMode}&group=${encodeURIComponent(group.label)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-secondary/40 bg-surface px-3.5 text-xs font-bold text-secondary transition hover:bg-secondary hover:text-white"
                    >
                      <Wand2 size={13} aria-hidden="true" />
                      {mp.groupAiCta(fmtGroupLabel(group.label))}
                    </Link>
                  </div>

                  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-col justify-between gap-3 rounded-card bg-surface p-4 shadow-xs"
                      >
                        <div className="flex items-start gap-3">
                          <MythImage
                            src={item.imageSrc ?? null}
                            alt={item.title}
                            label={item.place}
                            className="size-14 shrink-0 rounded-xl"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap gap-1 text-[11px]">
                              <span className="rounded-pill bg-island-sky px-2 py-0.5 font-semibold text-ocean-ink">
                                {regionLabel(lang, item.region)}
                              </span>
                              <span className="rounded-pill bg-secondary/10 px-2 py-0.5 font-semibold text-secondary">
                                {translateValue(ui.mythThemes, item.themeCategory)}
                              </span>
                            </div>
                            <h3 className="truncate font-bold text-ink">{item.place}</h3>
                            <p className="truncate text-xs font-medium text-ocean-ink">{item.title}</p>
                          </div>
                        </div>

                        <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                          {item.summary}
                        </p>

                        <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
                          <Link
                            href="/myth-smash"
                            className="font-semibold text-secondary hover:underline"
                          >
                            {mp.viewInExplore}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeBookmark(item.id)}
                            className="inline-flex items-center gap-1 text-muted hover:text-ink"
                          >
                            <BookmarkX size={14} aria-hidden="true" />
                            {ui.bookmarkRemove}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. 저장한 신화 여행 코스 & 획득 보상 배지 */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section aria-label={mp.savedCoursesHeading(savedCourses.length)} className="space-y-4 rounded-card bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">
                {mp.savedCoursesHeading(savedCourses.length)}
              </h2>
              <Link href="/myth#packages" className="text-xs font-bold text-secondary hover:underline">
                {mp.moreCoursesLink}
              </Link>
            </div>
            {savedCourses.length === 0 ? (
              <p className="rounded-card bg-island-sky/25 p-5 text-sm text-muted">
                {mp.savedCoursesEmpty}
              </p>
            ) : (
              <ul className="space-y-3">
                {savedCourses.map((course) => {
                  const isEditing = editingCourse?.id === course.id;
                  const draft = isEditing ? editingCourse : null;
                  const activeEditDay = draft?.days.find((d) => d.day === editDay) ?? draft?.days[0];
                  return (
                    <li
                      key={course.id}
                      className="space-y-3 rounded-card border border-line bg-island-sky/20 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {course.theme === "AI 가이드 추천" && (
                              <span className="inline-flex items-center gap-1 rounded-pill bg-secondary/15 px-2 py-0.5 text-[10px] font-bold text-secondary">
                                <Wand2 size={10} aria-hidden="true" />
                                {mp.aiCourseBadge}
                              </span>
                            )}
                            <p className="truncate font-bold text-ink">{course.title}</p>
                          </div>
                          <p className="text-xs text-muted">
                            {m.period(course.nights)} · {translateValue(ui.companions, course.companion)} ·{" "}
                            {ui.spots(course.days.reduce((s, d) => s + d.stops.length, 0))}
                            {course.savedAt ? ` · ${course.savedAt}` : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`${course.title} ${ui.bookmarkRemove}`}
                          onClick={() => {
                            if (isEditing) setEditingCourse(null);
                            removePlan(course.id);
                          }}
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* 액션 버튼: 이 코스대로 설명듣기 + 코스 수정 */}
                      {!isEditing && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setTourCourse(course)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-primary px-3.5 text-xs font-bold text-white transition hover:bg-primary-dark"
                          >
                            <BookOpen size={13} aria-hidden="true" />
                            {mp.listenTourBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditing(course)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-line bg-surface px-3.5 text-xs font-bold text-ink transition hover:border-secondary hover:text-secondary"
                          >
                            <Pencil size={13} aria-hidden="true" />
                            {mp.editCourseBtn}
                          </button>
                        </div>
                      )}

                      {/* 인라인 코스 수정 패널 */}
                      {draft && activeEditDay && (
                        <div className="space-y-3 rounded-2xl border border-secondary/35 bg-surface p-3.5 text-xs">
                          <div className="space-y-1.5">
                            <label htmlFor={`edit-title-${course.id}`} className="block font-bold text-ink/80">
                              {t.ui.mythBuilder.tripTitleLabel}
                            </label>
                            <input
                              id={`edit-title-${course.id}`}
                              type="text"
                              value={draft.title}
                              onChange={(e) =>
                                setEditingCourse((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                              }
                              className="w-full rounded-pill border border-line bg-island-sky/25 px-3.5 py-2 text-xs font-semibold text-ink"
                            />
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <div className="flex flex-wrap items-center gap-1">
                              {[0, 1, 2].map((nights) => (
                                <button
                                  key={nights}
                                  type="button"
                                  aria-pressed={draft.nights === nights}
                                  onClick={() => {
                                    setEditingCourse((prev) =>
                                      prev
                                        ? { ...prev, nights, days: resizePackageDays(prev.days, nights) }
                                        : prev,
                                    );
                                    setEditDay((prevDay) => Math.min(prevDay, nights + 1));
                                  }}
                                  className="rounded-pill border border-line bg-surface px-2.5 py-1 text-[11px] font-bold text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                                >
                                  {m.period(nights)}
                                </button>
                              ))}
                            </div>
                            <div className="flex flex-wrap items-center gap-1">
                              {COMPANION_TYPES.map((who) => (
                                <button
                                  key={who}
                                  type="button"
                                  aria-pressed={draft.companion === who}
                                  onClick={() =>
                                    setEditingCourse((prev) => (prev ? { ...prev, companion: who } : prev))
                                  }
                                  className="rounded-pill border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink aria-pressed:border-secondary aria-pressed:bg-secondary aria-pressed:text-white"
                                >
                                  {translateValue(ui.companions, who)}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* 일차 탭 */}
                          <div className="flex flex-wrap gap-1.5">
                            {draft.days.map((d) => (
                              <button
                                key={d.day}
                                type="button"
                                onClick={() => setEditDay(d.day)}
                                className={`rounded-pill px-3 py-1 text-[11px] font-bold ${
                                  activeEditDay.day === d.day
                                    ? "bg-ink text-white"
                                    : "bg-island-sky/60 text-ocean-ink"
                                }`}
                              >
                                {t.ui.mythBuilder.dayWithStops(d.day, d.stops.length)}
                              </button>
                            ))}
                          </div>

                          {/* 현재 일차 장소 편집 목록 */}
                          <ol className="space-y-2">
                            {activeEditDay.stops.map((stop, idx) => (
                              <li
                                key={stop.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-island-sky/15 p-2.5"
                              >
                                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                                  <select
                                    aria-label={`${stop.place} chapter`}
                                    value={stop.chapter}
                                    onChange={(e) =>
                                      setEditingCourse((prev) =>
                                        prev
                                          ? {
                                              ...prev,
                                              days: prev.days.map((d) =>
                                                d.day === activeEditDay.day
                                                  ? {
                                                      ...d,
                                                      stops: d.stops.map((s) =>
                                                        s.id === stop.id
                                                          ? { ...s, chapter: e.target.value as StoryChapter }
                                                          : s,
                                                      ),
                                                    }
                                                  : d,
                                              ),
                                            }
                                          : prev,
                                      )
                                    }
                                    className="rounded-pill bg-secondary px-2 py-0.5 text-[10px] font-bold text-white"
                                  >
                                    {STORY_CHAPTERS.map((ch) => (
                                      <option key={ch} value={ch}>
                                        {translateValue(ui.chapters, ch)}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    aria-label={`${stop.place} time`}
                                    value={stop.time}
                                    onChange={(e) =>
                                      setEditingCourse((prev) =>
                                        prev
                                          ? {
                                              ...prev,
                                              days: prev.days.map((d) =>
                                                d.day === activeEditDay.day
                                                  ? {
                                                      ...d,
                                                      stops: d.stops.map((s) =>
                                                        s.id === stop.id
                                                          ? { ...s, time: e.target.value as TimeSlot }
                                                          : s,
                                                      ),
                                                    }
                                                  : d,
                                              ),
                                            }
                                          : prev,
                                      )
                                    }
                                    className="rounded-pill border border-line bg-surface px-2 py-0.5 text-[10px] font-bold text-ocean-ink"
                                  >
                                    {TIME_SLOTS.map((slot) => (
                                      <option key={slot} value={slot}>
                                        {translateValue(ui.timeSlots, slot)}
                                      </option>
                                    ))}
                                  </select>
                                  <span className="truncate font-bold text-ink">{stop.place}</span>
                                </div>

                                <div className="flex shrink-0 items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    aria-label="move up"
                                    onClick={() => moveEditStop(activeEditDay.day, idx, -1)}
                                    className="inline-flex size-7 items-center justify-center rounded-full border border-line bg-surface text-ink disabled:opacity-35"
                                  >
                                    <ArrowUp size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === activeEditDay.stops.length - 1}
                                    aria-label="move down"
                                    onClick={() => moveEditStop(activeEditDay.day, idx, 1)}
                                    className="inline-flex size-7 items-center justify-center rounded-full border border-line bg-surface text-ink disabled:opacity-35"
                                  >
                                    <ArrowDown size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="delete stop"
                                    onClick={() =>
                                      setEditingCourse((prev) =>
                                        prev
                                          ? {
                                              ...prev,
                                              days: prev.days.map((d) =>
                                                d.day === activeEditDay.day
                                                  ? { ...d, stops: d.stops.filter((s) => s.id !== stop.id) }
                                                  : d,
                                              ),
                                            }
                                          : prev,
                                      )
                                    }
                                    className="inline-flex size-7 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ol>

                          {/* 장소 추가 */}
                          <div className="flex flex-wrap gap-2">
                            <select
                              aria-label={mp.addStopPlaceholder}
                              value={newPlaceId}
                              onChange={(e) => setNewPlaceId(e.target.value)}
                              className="min-w-0 flex-1 rounded-pill border border-line bg-island-sky/20 px-3 py-1.5 text-xs text-ink"
                            >
                              <option value="">{mp.addStopPlaceholder}</option>
                              {playableStages.map((st) => (
                                <option key={st.placeId} value={st.placeId}>
                                  [{regionLabel(lang, st.region)}] {st.placeName}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              disabled={!newPlaceId}
                              onClick={() => addEditStop(activeEditDay.day, newPlaceId)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-pill bg-ink px-3 text-xs font-bold text-white disabled:opacity-40"
                            >
                              <Plus size={13} aria-hidden="true" />
                              {mp.addStopBtn}
                            </button>
                          </div>

                          {/* 저장 / 취소 */}
                          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-2.5">
                            <button
                              type="button"
                              onClick={() => setEditingCourse(null)}
                              className="inline-flex min-h-9 items-center gap-1 rounded-pill border border-line bg-surface px-3.5 text-xs font-bold text-muted hover:text-ink"
                            >
                              <X size={13} aria-hidden="true" />
                              {mp.cancelEditBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updatePlan({
                                  ...draft,
                                  title: draft.title.trim() || course.title,
                                });
                                setEditingCourse(null);
                              }}
                              className="inline-flex min-h-9 items-center gap-1 rounded-pill bg-primary px-4 text-xs font-bold text-white hover:bg-primary-dark"
                            >
                              <Check size={13} aria-hidden="true" />
                              {mp.saveChangesBtn}
                            </button>
                          </div>
                        </div>
                      )}

                      {!isEditing && course.days.some((d) => d.stops.length > 0) && (
                        <details className="rounded-2xl bg-surface/85 px-3 py-2 text-xs">
                          <summary className="cursor-pointer font-semibold text-secondary">
                            {mp.courseDetailsOpen}
                          </summary>
                          <div className="mt-2.5 space-y-2.5 border-t border-line pt-2.5">
                            {course.storyArc && (
                              <p className="leading-relaxed text-muted">{course.storyArc}</p>
                            )}
                            <ol className="space-y-2">
                              {course.days.map((d) => (
                                <li key={d.day} className="space-y-1">
                                  <p className="font-bold text-ink">
                                    {m.day(d.day)}{" "}
                                    <span className="font-medium text-muted">· {d.title}</span>
                                  </p>
                                  <ul className="space-y-2">
                                    {d.stops.map((stop) => (
                                      <li
                                        key={stop.id}
                                        className="flex items-start gap-2.5 rounded-2xl border border-line bg-island-sky/15 p-2.5"
                                      >
                                        <MythImage
                                          src={stop.imageSrc ?? course.heroImage}
                                          alt={stop.place}
                                          label={stop.place}
                                          className="size-10 shrink-0 rounded-xl"
                                        />
                                        <div className="min-w-0 flex-1 space-y-1">
                                          <div className="flex flex-wrap items-center gap-1">
                                            <span className="rounded-pill bg-secondary px-2 py-0.5 text-[10px] font-bold text-white">
                                              {translateValue(ui.chapters, stop.chapter)}
                                            </span>
                                            <span className="rounded-pill border border-line bg-surface px-2 py-0.5 text-[10px] font-bold text-ocean-ink">
                                              {translateValue(ui.timeSlots, stop.time)}
                                            </span>
                                            <span className="font-bold text-ink">{stop.place}</span>
                                            <span className="rounded-pill bg-surface px-1.5 py-0.5 text-[10px] text-muted">
                                              {regionLabel(lang, stop.region)}
                                            </span>
                                          </div>
                                          {stop.story && (
                                            <p className="text-[11px] leading-relaxed text-ink/85">{stop.story}</p>
                                          )}
                                          {stop.viewpoint && (
                                            <p className="text-[10px] text-ocean-ink">
                                              ✦ {t.ui.mythBuilder.viewpointPrefix} · {stop.viewpoint}
                                            </p>
                                          )}
                                        </div>
                                      </li>
                                    ))}
                                  </ul>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-label={mp.badgesHeading(earnedBadges.length)} className="space-y-4 rounded-card bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">
                {mp.badgesHeading(earnedBadges.length)}
              </h2>
              <Link href="/myth-smash" className="text-xs font-bold text-secondary hover:underline">
                {mp.collectBadgesLink}
              </Link>
            </div>
            {earnedBadges.length === 0 ? (
              <p className="rounded-card bg-island-sky/25 p-5 text-sm text-muted">
                {mp.badgesEmpty}
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {earnedBadges.map((badge) => (
                  <li
                    key={badge.id}
                    className={`inline-flex items-center gap-1.5 rounded-pill px-3.5 py-2 text-xs font-bold ${
                      badge.isMaster ? "bg-ink text-star-warm" : "bg-secondary/15 text-secondary"
                    }`}
                  >
                    {badge.isMaster ? <Crown size={14} aria-hidden="true" /> : <Award size={14} aria-hidden="true" />}
                    {badge.title} ({ui.spots(badge.threshold)})
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {tourCourse && (
        <MyCourseGuideModal
          course={tourCourse}
          onClose={() => setTourCourse(null)}
        />
      )}
    </div>
  );
}
