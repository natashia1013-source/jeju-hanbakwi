"use client";

import { useMemo, useState } from "react";
import { Crown, Heart, Lock, Sparkles, Trophy } from "lucide-react";
import { useLang } from "@/hooks/useLang";
import { TOTAL_MYTH_COUNT } from "@/lib/myth-game/badges";
import {
  formatMasterTitle,
  getFavoriteRankings,
  type HallOfFameEntry,
} from "@/lib/myth-game/hall-of-fame";
import { ALL_STAGE_LIST } from "@/lib/myth-game/registry";

type Props = {
  isMaster: boolean;
  clearedCount: number;
  entries: readonly HallOfFameEntry[];
  likedIds: readonly string[];
  myEntry: HallOfFameEntry | null;
  onSaveEntry: (payload: { nickname: string; placeId: string; message: string }) => HallOfFameEntry | null;
  onToggleLike: (entryId: string) => void;
  onSelectPlace: (placeId: string) => void;
};

export function MythHallOfFame({
  isMaster,
  clearedCount,
  entries,
  likedIds,
  myEntry,
  onSaveEntry,
  onToggleLike,
  onSelectPlace,
}: Props) {
  const s = useLang().t.ui.smash;
  const [nickname, setNickname] = useState(myEntry?.nickname ?? "");
  const [favoritePlaceId, setFavoritePlaceId] = useState(myEntry?.placeId ?? "place:제주돌문화공원");
  const [message, setMessage] = useState(myEntry?.message ?? "");
  const [notice, setNotice] = useState("");

  const likedSet = useMemo(() => new Set(likedIds), [likedIds]);
  const topFavorites = useMemo(() => getFavoriteRankings(entries), [entries]);
  const previewTitle = formatMasterTitle(favoritePlaceId, nickname || "내 닉네임");
  const remaining = Math.max(0, TOTAL_MYTH_COUNT - clearedCount);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isMaster) return;
    if (nickname.trim().length < 2) {
      setNotice(s.hofErrNickname);
      return;
    }
    if (message.trim().length < 5) {
      setNotice(s.hofErrMessage);
      return;
    }
    const saved = onSaveEntry({ nickname, placeId: favoritePlaceId, message });
    if (saved) {
      setNotice(s.hofSavedNotice(saved.honorificTitle));
    }
  }

  return (
    <section
      aria-label={s.hofTitle}
      className="space-y-5 rounded-card border border-star-warm/30 bg-ink/80 p-5 shadow-xl shadow-midnight/50 sm:p-6"
    >
      {/* 헤더 & 인기 설화 요약 */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-star-warm">
            <Trophy size={14} aria-hidden="true" />
            {s.hofEyebrow}
          </p>
          <h2 className="font-display text-2xl font-bold text-star md:text-3xl">
            {s.hofTitle}
          </h2>
          <p className="text-sm text-star/80">
            {s.hofDesc}
          </p>
        </div>

        {topFavorites.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-star/65">{s.hofTopFavorites}</span>
            {topFavorites.map((item, idx) => (
              <button
                key={item.placeId}
                type="button"
                onClick={() => onSelectPlace(item.placeId)}
                className="rounded-pill border border-star-warm/30 bg-midnight/75 px-3 py-1 text-xs font-semibold text-star transition hover:border-sea hover:text-sea"
              >
                {idx + 1}. {item.placeName} ({item.count})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        {/* 왼쪽: 호칭 수여 & 명예의 전당 등재 패널 */}
        <div className="min-w-0 space-y-4 rounded-card border border-sea/25 bg-midnight/75 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-star">
              {isMaster ? s.hofMyTitleHeading : s.hofPreviewHeading}
            </h3>
            {isMaster ? (
              <span className="inline-flex items-center gap-1 rounded-pill bg-star-warm/20 px-2.5 py-0.5 text-xs font-bold text-star-warm">
                <Crown size={13} aria-hidden="true" />
                {s.hofCanRegister}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-pill bg-night px-2.5 py-0.5 text-xs font-semibold text-star/70">
                <Lock size={12} aria-hidden="true" />
                {s.hofRemaining(remaining)}
              </span>
            )}
          </div>

          {/* 실시간 수여 호칭 미리보기 배지 */}
          <div className="rounded-card border border-star-warm/45 bg-linear-to-r from-star-warm/15 via-night/90 to-sea/15 p-3.5">
            <p className="text-[11px] font-semibold text-star/70">{s.hofPreviewLabel}</p>
            <p className="mt-1 flex items-center gap-1.5 font-display text-base font-bold text-star-warm sm:text-lg">
              <Sparkles size={16} className="shrink-0" aria-hidden="true" />
              <span>{previewTitle}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="hof-place" className="block text-xs font-semibold text-star/80">
                {s.hofSelectPlace}
              </label>
              <select
                id="hof-place"
                value={favoritePlaceId}
                onChange={(e) => setFavoritePlaceId(e.target.value)}
                className="w-full rounded-pill border border-sea/35 bg-ink px-4 py-2.5 text-sm text-star"
              >
                {ALL_STAGE_LIST.map((meta) => (
                  <option key={meta.placeId} value={meta.placeId}>
                    [{meta.region}] {meta.placeName} — {meta.endingTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="hof-nickname" className="block text-xs font-semibold text-star/80">
                {s.hofNicknameLabel}
              </label>
              <input
                id="hof-nickname"
                type="text"
                maxLength={16}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={s.hofNicknamePlaceholder}
                className="w-full rounded-pill border border-sea/35 bg-ink px-4 py-2.5 text-sm text-star placeholder:text-star/45"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="hof-message" className="block text-xs font-semibold text-star/80">
                {s.hofMessageLabel}
              </label>
              <textarea
                id="hof-message"
                rows={2}
                maxLength={120}
                disabled={!isMaster}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isMaster
                    ? s.hofMessagePlaceholderMaster
                    : s.hofMessagePlaceholderLocked
                }
                className="w-full rounded-card border border-sea/35 bg-ink px-4 py-2.5 text-sm text-star placeholder:text-star/45 disabled:opacity-55"
              />
            </div>

            {notice && (
              <p role="status" className="text-xs font-semibold text-sea">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={!isMaster}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-pill bg-star-warm px-5 text-sm font-bold text-midnight transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-night disabled:text-star/45"
            >
              <Crown size={15} aria-hidden="true" />
              {isMaster
                ? myEntry
                  ? s.hofSubmitUpdate
                  : s.hofSubmitNew
                : s.hofSubmitLocked(clearedCount, TOTAL_MYTH_COUNT)}
            </button>
          </form>
        </div>

        {/* 오른쪽: 마스터들의 최애 설화 공유 피드 */}
        <div className="min-w-0 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-star">
              {s.hofFeedTitle(entries.length)}
            </h3>
            <span className="text-xs text-star/60">{s.hofFeedHint}</span>
          </div>

          <ul className="space-y-3">
            {entries.map((entry) => {
              const liked = likedSet.has(entry.id);
              return (
                <li
                  key={entry.id}
                  className={`space-y-2.5 rounded-card border p-4 transition ${
                    entry.isMine
                      ? "border-star-warm/65 bg-star-warm/10"
                      : "border-sea/20 bg-midnight/65"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Crown size={14} className="text-star-warm" aria-hidden="true" />
                        <span className="font-display text-sm font-bold text-star-warm sm:text-base">
                          {entry.honorificTitle}
                        </span>
                        {entry.isMine && (
                          <span className="rounded-pill bg-star-warm/25 px-2 py-0.5 text-[10px] font-bold text-star-warm">
                            {s.hofMyBadge}
                          </span>
                        )}
                        {entry.isSample && (
                          <span className="rounded-pill bg-night px-2 py-0.5 text-[10px] text-star/60">
                            {s.hofSampleBadge}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-star/65">
                        <button
                          type="button"
                          onClick={() => onSelectPlace(entry.placeId)}
                          className="rounded-pill border border-sea/35 bg-night/80 px-2.5 py-0.5 font-semibold text-sea transition hover:border-sea hover:bg-sea hover:text-midnight"
                        >
                          {s.hofFavPrefix} · {entry.placeName}
                        </button>
                        <span>{entry.createdAt}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-pressed={liked}
                      aria-label={`${entry.nickname}의 글에 공감 (${entry.likes})`}
                      onClick={() => onToggleLike(entry.id)}
                      className={`inline-flex min-h-9 items-center gap-1 rounded-pill border px-3 text-xs font-semibold transition ${
                        liked
                          ? "border-star-warm bg-star-warm/20 text-star-warm"
                          : "border-star/20 bg-ink/70 text-star/75 hover:border-sea hover:text-star"
                      }`}
                    >
                      <Heart size={13} fill={liked ? "currentColor" : "none"} aria-hidden="true" />
                      {entry.likes}
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed text-star/90">{entry.message}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
