"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Bookmark,
  BookmarkX,
  Compass,
  Crown,
  MapPin,
  Sparkles,
  Tag,
  Trash2,
  Wand2,
} from "lucide-react";
import { MythImage } from "@/components/MythImage";
import {
  groupBookmarksByRegion,
  groupBookmarksByTheme,
  useMythBookmarks,
} from "@/lib/myth-bookmarks";
import { getCurrentRank, getEarnedBadges, TOTAL_MYTH_COUNT } from "@/lib/myth-game/badges";
import { useHallOfFame } from "@/lib/myth-game/hall-of-fame";
import { ALL_STAGE_LIST } from "@/lib/myth-game/registry";
import { useClearedStages } from "@/lib/myth-game/storage";
import { useSavedMythPackages } from "@/lib/myth-package-builder";
import { periodLabel } from "@/lib/myth-packages";

type GroupMode = "region" | "theme";

export function MyPageContent() {
  const { bookmarks, removeBookmark } = useMythBookmarks();
  const { clearedList } = useClearedStages();
  const { myEntry } = useHallOfFame();
  const { saved: savedCourses, removePlan } = useSavedMythPackages();
  const [groupMode, setGroupMode] = useState<GroupMode>("region");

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
            <h1 className="font-display text-3xl font-bold text-ink md:text-4xl">마이페이지</h1>
            <p className="text-sm text-muted">
              찜해 둔 관심 설화를 위치와 내용별로 모아 보고, AI 가이드에서 나만의 설화 여행 코스를 추천받으세요.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">찜한 설화</p>
              <p className="font-display text-2xl font-bold text-ink">{bookmarks.length}</p>
            </div>
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">탐색 도감</p>
              <p className="font-display text-2xl font-bold text-ink">
                {clearedCount}
                <span className="text-xs font-normal text-muted">/{TOTAL_MYTH_COUNT}</span>
              </p>
            </div>
            <div className="rounded-card bg-island-sky/45 px-4 py-3 text-center">
              <p className="text-[11px] font-semibold text-ocean-ink">저장 코스</p>
              <p className="font-display text-2xl font-bold text-ink">{savedCourses.length}</p>
            </div>
          </div>
        </header>

        {/* 1. 찜한 설화 보관함 (위치별 · 관련 설화 내용별 분류 + AI 가이드 코스 추천 연동) */}
        <section aria-label="찜한 설화 보관함" className="space-y-5 rounded-card bg-surface p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
                <Bookmark size={22} className="text-secondary" aria-hidden="true" />
                내가 찜한 설화 ({bookmarks.length})
              </h2>
              <p className="text-sm text-muted">
                위치(권역)나 관련 설화 주제로 분류해 보고, 마음에 드는 묶음으로 바로 여행 코스를 추천받으세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div role="tablist" aria-label="찜한 설화 분류 기준" className="flex rounded-pill bg-island-sky/60 p-1">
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
                  위치별 분류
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
                  설화 내용별 분류
                </button>
              </div>

              {bookmarks.length > 0 && (
                <Link
                  href="/guide?from=bookmarks"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-primary px-4 text-xs font-bold text-white transition hover:bg-primary-dark"
                >
                  <Wand2 size={14} aria-hidden="true" />
                  찜한 전체 설화로 AI 코스 추천받기
                </Link>
              )}
            </div>
          </div>

          {bookmarks.length === 0 ? (
            <div className="space-y-4 rounded-card border border-dashed border-line bg-island-sky/25 px-6 py-12 text-center">
              <p className="font-display text-lg font-bold text-ink">
                아직 찜해 둔 설화가 없어요
              </p>
              <p className="text-sm text-muted">
                홈이나 탐색, 신화 여행에서 마음에 드는 설화 카드의 <strong>찜</strong> 버튼을 누르면 이곳에 위치와 주제별로 자동 정리됩니다.
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href="/explore"
                  className="inline-flex min-h-10 items-center rounded-pill bg-ink px-5 text-sm font-bold text-white hover:bg-ocean-ink"
                >
                  홈에서 설화 둘러보기
                </Link>
                <Link
                  href="/myth-smash"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-line bg-surface px-5 text-sm font-bold text-ink hover:bg-island-sky/40"
                >
                  <Compass size={15} aria-hidden="true" />
                  탐색에서 63곳 체험하기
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
                        {group.label}
                      </span>
                      <span className="text-xs font-semibold text-ocean-ink">
                        {group.items.length}편
                      </span>
                    </div>
                    <Link
                      href={`/guide?from=bookmarks&mode=${groupMode}&group=${encodeURIComponent(group.label)}`}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-secondary/40 bg-surface px-3.5 text-xs font-bold text-secondary transition hover:bg-secondary hover:text-white"
                    >
                      <Wand2 size={13} aria-hidden="true" />
                      「{group.label}」 설화로 AI 코스 추천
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
                                {item.region}
                              </span>
                              <span className="rounded-pill bg-secondary/10 px-2 py-0.5 font-semibold text-secondary">
                                {item.themeCategory}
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
                            탐색에서 보기
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeBookmark(item.id)}
                            className="inline-flex items-center gap-1 text-muted hover:text-ink"
                          >
                            <BookmarkX size={14} aria-hidden="true" />
                            찜 해제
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
          <section aria-label="저장한 신화 여행 코스" className="space-y-4 rounded-card bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">
                저장한 신화 여행 코스 ({savedCourses.length})
              </h2>
              <Link href="/myth#packages" className="text-xs font-bold text-secondary hover:underline">
                코스 더 짜기 →
              </Link>
            </div>
            {savedCourses.length === 0 ? (
              <p className="rounded-card bg-island-sky/25 p-5 text-sm text-muted">
                신화 여행 화면에서 나만의 이야기 코스를 저장하면 여기에서 다시 볼 수 있어요.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {savedCourses.map((course) => (
                  <li
                    key={course.id}
                    className="flex items-center justify-between gap-3 rounded-card border border-line bg-island-sky/20 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">{course.title}</p>
                      <p className="text-xs text-muted">
                        {periodLabel(course.nights)} · {course.companion} ·{" "}
                        {course.days.reduce((s, d) => s + d.stops.length, 0)}곳
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`${course.title} 삭제`}
                      onClick={() => removePlan(course.id)}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted hover:text-ink"
                    >
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-label="획득한 보상 배지" className="space-y-4 rounded-card bg-surface p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-ink">
                획득한 보상 배지 ({earnedBadges.length})
              </h2>
              <Link href="/myth-smash" className="text-xs font-bold text-secondary hover:underline">
                도감 모으기 →
              </Link>
            </div>
            {earnedBadges.length === 0 ? (
              <p className="rounded-card bg-island-sky/25 p-5 text-sm text-muted">
                탐색에서 설화 10곳을 수집할 때마다 보상 배지가 열리고, 63곳을 모두 모으면 「제주 설화 마스터」가 됩니다.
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
                    {badge.title} ({badge.threshold}곳)
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
