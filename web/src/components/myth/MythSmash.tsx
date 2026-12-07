"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { MythSection } from "@/components/MythSection";
import { Empty, ErrorState, Loading } from "@/components/States";
import MythSmashMap from "./MythSmashMap";
import { useMythStories } from "@/hooks/useMythStories";
import { useLang } from "@/hooks/useLang";
import { MYTH_SMASH_TITLE } from "@/lib/brand";
import { connectPlaces, searchPlaces, stageForPlace, type SmashStage } from "@/lib/myth-smash";
import type { MythStory } from "@/lib/myth-stories";

const Stage = dynamic(() => import("./MythSmashStage"), {
  ssr: false, loading: () => <p role="status">3D 무대를 불러오는 중이에요.</p>,
});
const NO_STORIES: MythStory[] = [];

export function MythSmash() {
  const { state, retry } = useMythStories();
  const { lang, t } = useLang();
  const stories = state.status === "ready" ? state.stories : NO_STORIES;
  const places = useMemo(() => connectPlaces(stories), [stories]);
  const storyIndex = useMemo(() => new Map(stories.map((story) => [story.id, story])), [stories]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("yongduam");
  const [stage, setStage] = useState<SmashStage | null>(null);
  const [expanded, setExpanded] = useState(false);
  const card = useRef<HTMLElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const results = searchPlaces(places, stories, query);
  const place = places.find(({ id }) => id === selected);
  const placeStage = place ? stageForPlace(place) : null;
  const playable = places.filter((item) => stageForPlace(item)).length;
  const related = place?.storyIds.flatMap((id) => {
    const story = storyIndex.get(id);
    return story ? [story] : [];
  }) ?? [];

  function choose(id: string) {
    setSelected(id);
    setExpanded(false);
    requestAnimationFrame(() => card.current?.focus());
  }

  return (
    <MythSection id="smash" tone="ink" className="!py-16 md:!py-24">
      <h1 className="mb-3 text-4xl font-bold md:text-5xl">{lang === "ko" ? MYTH_SMASH_TITLE : t.nav.smash}</h1>
      <p className="mb-7 text-star">설화가 깃든 장소를 고른 뒤, 그 이야기에서 태어난 가상 무대를 플레이해 보세요.</p>

      {stage ? <Stage stage={stage} onExit={() => {
        setStage(null);
        requestAnimationFrame(() => search.current?.focus());
      }} /> : (
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4">
            <h3 className="text-xl font-bold">제주 지도</h3>
            <MythSmashMap places={places} selected={selected} onSelect={choose} />
            {state.status === "ready" && <p className="text-sm text-star">플레이 가능한 장소 {playable} / {places.length}곳</p>}
            <label className="block font-bold" htmlFor="smash-search">설화·장소 검색</label>
            <input ref={search} id="smash-search" type="search" value={query}
              onChange={(event) => setQuery(event.target.value)} placeholder="용두암, 오백장군, 삼신인…"
              className="w-full rounded-pill border border-sea/45 bg-midnight px-4 py-3 text-star placeholder:text-star/65" />
            <p role="status" className="text-sm text-sea">{results.length}곳</p>
            {results.length ? (
              <ul aria-label="장소 검색 결과" className="flex flex-wrap gap-2">
                {results.map((item) => (
                  <li key={item.id}><button type="button" aria-pressed={selected === item.id} onClick={() => choose(item.id)}
                    className="min-h-11 rounded-pill bg-night px-3 text-sm text-star aria-pressed:bg-sea aria-pressed:text-midnight">
                    {stageForPlace(item) ? "◆ " : ""}{item.name}
                  </button></li>
                ))}
              </ul>
            ) : <Empty title="일치하는 장소가 없어요." />}
          </div>

          {place && (
            <article ref={card} tabIndex={-1} aria-label={place.name} className="self-start space-y-4 rounded-card border border-sea/30 bg-midnight p-5 focus-visible:outline-2 focus-visible:outline-sea">
              <p className="text-sm font-semibold text-sea">{placeStage ? "3D 플레이 가능" : "설화 해설"}</p>
              <h3 className="text-3xl font-bold">{place.name}</h3>
              {state.status === "loading" && <Loading text="설화를 불러오는 중이에요." />}
              {state.status === "error" && <ErrorState message={state.message} onRetry={retry} />}
              {place.note && <p className="text-star">{place.note}</p>}
              {related.map((story) => (
                <div key={story.id} className="space-y-2 text-star">
                  <h4 className="font-bold">{story.title}</h4>
                  <p>{story.summary}</p>
                  {expanded && <><p>{story.story}</p>{story.caution && <p className="text-sm text-cotton">{story.caution}</p>}</>}
                  {story.sources.map(({ title, url }) => url ? <a key={title} href={url} className="block text-sm text-sea underline">{title}</a> : <p key={title} className="text-sm text-cotton">{title}</p>)}
                </div>
              ))}
              {place.source && <a href={place.source.url} className="block text-sm text-sea underline">{place.source.title}</a>}
              {placeStage && <p className="border-t border-sea/25 pt-3 text-sm text-sea">가상 무대 목표 · {placeStage.target}</p>}
              {placeStage && (
                <button type="button" className="rounded-pill bg-sea px-5 py-3 font-bold text-midnight" onClick={() => {
                  setStage(placeStage);
                  document.getElementById("smash")?.scrollIntoView();
                }}>부시러 가기</button>
              )}
              {related.length > 0 && (
                <button type="button" aria-expanded={expanded} className="ms-2 rounded-pill bg-cotton px-5 py-3 font-bold text-midnight"
                  onClick={() => setExpanded(!expanded)}>{expanded ? "설화 접기" : "설화 보기"}</button>
              )}
            </article>
          )}
        </div>
      )}
    </MythSection>
  );
}

