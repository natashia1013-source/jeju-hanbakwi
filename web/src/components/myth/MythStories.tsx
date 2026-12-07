"use client";

// 제주 신화·전설을 사진 카드로 보여 주는 구역. 이야기 목록은 서버에서 받아 넘겨받습니다.
// 위쪽 칩으로 종류(본풀이·전설·민속신앙)를 거르고, 카드의 "이야기 펼치기"를 누르면 줄거리 전체가 보입니다.
// 사진을 못 불러오면 단색 사진 자리(PhotoSlot)로 바꿔서, 사진 하나 때문에 카드가 깨지지 않게 합니다.
import { useState } from "react";
import { MythSection } from "@/components/MythSection";
import { ErrorState, Loading } from "@/components/States";
import { Reveal } from "@/components/Reveal";
import { StoryCard } from "@/components/StoryCard";
import { WordReveal } from "@/components/WordReveal";
import { btnOutline, chip } from "@/components/ui";
import { useLang } from "@/hooks/useLang";
import { STORIES_PAGE_SIZE, STORY_FILTERS, type StoryFilter } from "@/hooks/useStoryFilter";
import { useMythStoryPages } from "@/hooks/useMythStories";
import type { PublicMythPage } from "@/lib/api";
import { kindLabel } from "@/lib/i18n-myth";

export function MythStories({ firstPage }: { firstPage: PublicMythPage }) {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const [kind, setKind] = useState<StoryFilter>("전체");

  return (
    <MythSection id="stories">
      <WordReveal text={m.storiesTitle} className="text-3xl font-bold leading-snug md:text-5xl" />
      <p className="mt-4 max-w-xl text-star md:text-lg">{m.storiesBody}</p>

      <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 py-1" role="group" aria-label="이야기 종류">
        {STORY_FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={kind === f} onClick={() => setKind(f)} className={chip(kind === f)}>
            {kindLabel(m, f)} {f === "전체" ? firstPage.total : firstPage.kindCounts[f] ?? 0}
          </button>
        ))}
      </div>

      <StoryPages key={kind} kind={kind} firstPage={firstPage} />
      <p className="mt-10 text-xs text-star">{m.storiesNotice}</p>
    </MythSection>
  );
}

function StoryPages({ kind, firstPage }: { kind: StoryFilter; firstPage: PublicMythPage }) {
  const m = useLang().t.mythPage;
  const { page, loading, error, retry, showMore } = useMythStoryPages(
    "", null, STORIES_PAGE_SIZE, kind === "전체" ? undefined : kind, kind === "전체" ? firstPage : undefined,
  );
  if (!page) return error ? <ErrorState message={error} onRetry={retry} /> : <Loading text={m.loading} />;
  return (
    <>
      {page.stories.length === 0 ? (
        <p className="mt-10 rounded-card bg-sand p-8 text-center text-muted">{m.storiesEmpty}</p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* 한 줄(3칸) 안에서 왼쪽부터 차례로 올라옵니다. */}
          {page.stories.map((story, i) => (
            <Reveal as="li" key={story.id} delay={(i % 3) * 120}>
              <StoryCard story={story} />
            </Reveal>
          ))}
        </ul>
      )}
      {error ? <ErrorState message={error} onRetry={retry} /> : page.nextCursor && (
        <div className="mt-10 flex justify-center">
          <button type="button" onClick={showMore} disabled={loading} className={`${btnOutline} bg-cotton text-ink`}>
            {loading ? m.loading : m.moreStories(Math.max(0, page.total - page.stories.length))}
          </button>
        </div>
      )}

    </>
  );
}
