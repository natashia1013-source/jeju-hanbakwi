"use client";

// 패턴 B · 하위 항목 + 고정 휴대폰.
// 넓은 화면: 왼쪽 패키지 글을 스크롤하면 오른쪽에 고정된 휴대폰 속 일정이 차례로 바뀝니다.
// 지금 패키지가 아닌 글은 토스처럼 투명도 20% 로 흐리게 둡니다.
// 좁은 화면: 고정하면 화면을 다 가리므로 패키지마다 휴대폰 화면을 바로 아래에 보여 줍니다.
// 강조색(주황)은 가격과 휴대폰 안 버튼 하나에만 씁니다.
import { useCallback, useRef } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import { MythImage } from "@/components/MythImage";
import { Reveal } from "@/components/Reveal";
import { useActiveIndex } from "@/hooks/useActiveIndex";
import { useLang } from "@/hooks/useLang";
import { placeImage } from "@/lib/myth-images";
import { countStops, type MythPackage } from "@/lib/myth-packages";

export function MythPackageTabs({ packages }: { packages: MythPackage[] }) {
  // 기간·장소 수·가격·일차 같은 문구는 고른 언어로 씁니다(패키지 이름·일정 내용은 서버 데이터라 한국어).
  const m = useLang().t.mythPage;
  const blockRefs = useRef<(HTMLLIElement | null)[]>([]);
  const getBlocks = useCallback(() => blockRefs.current, []);
  const activeIndex = useActiveIndex(getBlocks);
  const active = packages[activeIndex] ?? packages[0];

  // 오른쪽 점을 누르면 그 패키지 글로 이동합니다(움직임 줄이기 설정이면 바로 이동).
  const goTo = (i: number) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    blockRefs.current[i]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  return (
    <div>
      <PackageCompare packages={packages} activeIndex={activeIndex} onSelect={goTo} />
      <div className="md:grid md:grid-cols-2 md:gap-12">
        <ol aria-label="신화 여행 패키지">
          {packages.map((pkg, i) => {
            const isActive = i === activeIndex;
            return (
              <li
                key={pkg.id}
                ref={(el) => {
                  blockRefs.current[i] = el;
                }}
                className="py-8 md:flex md:min-h-[70vh] md:items-center md:py-0"
              >
                {/* 화면에 들어오면 패키지 글이 아래에서 올라옵니다(좁은 화면에서도 보이는 효과). */}
                <Reveal
                  className={`space-y-4 transition-opacity duration-500 ${isActive ? "opacity-100" : "md:opacity-20"}`}
                >
                  <p className="text-sm font-semibold text-muted">
                    {String(i + 1).padStart(2, "0")} · {pkg.myth}
                  </p>
                  <h3 className="text-3xl font-bold md:text-4xl">{pkg.title}</h3>
                  <p className="text-muted md:text-lg">{pkg.summary}</p>
                  <PackageChips pkg={pkg} />
                  <p className="text-2xl font-bold text-primary">
                    {m.price(pkg.price)}
                    <span className="ml-1 text-sm font-medium text-muted">{m.priceNote}</span>
                  </p>
                  <Reveal delay={150} className="pt-4 md:hidden">
                    <ItineraryPhone pkg={pkg} />
                  </Reveal>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <div className="hidden md:block">
          <div className="sticky top-24 space-y-4 py-6">
            <ItineraryPhone pkg={active} />
            <div className="flex justify-center gap-2" aria-label="패키지 위치">
              {packages.map((pkg, i) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${pkg.title}로 이동`}
                  aria-current={i === activeIndex ? "true" : undefined}
                  className={`h-2 rounded-pill transition-all ${
                    i === activeIndex ? "w-6 bg-ink" : "w-2 bg-ink/20 hover:bg-ink/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 패키지(스토리 라인 5개)를 한눈에 비교하는 줄: 이름 · 기간 · 장소 수 · 가격.
 * 누르면 그 패키지 글로 이동하고, 지금 보고 있는 패키지는 검정 테두리로 표시합니다.
 * 좁은 화면에서는 가로로 밀어 봅니다.
 */
function PackageCompare({
  packages,
  activeIndex,
  onSelect,
}: {
  packages: MythPackage[];
  activeIndex: number;
  onSelect: (i: number) => void;
}) {
  const m = useLang().t.mythPage;
  return (
    <Reveal className="no-scrollbar -mx-4 mt-10 overflow-x-auto px-4 md:mx-0 md:px-0">
      <ul aria-label="패키지 한눈에 비교" className="flex gap-3 md:grid md:grid-cols-3 md:gap-4 lg:grid-cols-5">
        {packages.map((pkg, i) => (
          <li key={pkg.id} className="w-60 shrink-0 md:w-auto">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={i === activeIndex ? "true" : undefined}
              className={`h-full w-full rounded-card border-2 bg-surface p-5 text-left transition-colors ${
                i === activeIndex ? "border-ink" : "border-transparent hover:border-line"
              }`}
            >
              <span className="block text-xs font-semibold text-muted">
                {String(i + 1).padStart(2, "0")} · {pkg.myth}
              </span>
              <span className="mt-1 block font-bold">{pkg.title}</span>
              <span className="mt-3 block text-sm text-muted">
                {m.period(pkg.nights)} · {m.stops(countStops(pkg))}
                {pkg.season ? ` · ${pkg.season}` : ""}
              </span>
              <span className="mt-1 block font-bold text-primary">{m.price(pkg.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function PackageChips({ pkg }: { pkg: MythPackage }) {
  const m = useLang().t.mythPage;
  const chip = "rounded-pill bg-ink/5 px-3 py-1 font-medium text-ink/70";
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <span className={chip}>{m.period(pkg.nights)}</span>
      <span className={chip}>{m.stops(countStops(pkg))}</span>
      {pkg.season && <span className={chip}>{pkg.season}</span>}
    </div>
  );
}

/** 휴대폰 모양 틀 안에 첫 장소 사진 자리 + 일정 타임라인 */
function ItineraryPhone({ pkg }: { pkg: MythPackage }) {
  const m = useLang().t.mythPage;
  const firstPlace = pkg.days[0]?.stops[0]?.place ?? pkg.title;
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[40px] border-8 border-ink bg-surface p-4 shadow-xl">
      <div className="mx-auto mb-4 h-1.5 w-16 rounded-pill bg-line" aria-hidden />
      <MythImage src={placeImage(firstPlace)} alt={firstPlace} label={firstPlace} className="h-28 w-full rounded-2xl" />
      <p className="mt-4 text-xs font-semibold text-muted">{pkg.myth}</p>
      <p className="mt-1 text-lg font-bold">{pkg.title}</p>
      <ol className="mt-4 space-y-4">
        {pkg.days.map((d) => (
          <li key={d.day}>
            <p className="text-sm font-bold">
              {m.day(d.day)} <span className="font-medium text-muted">· {d.title}</span>
            </p>
            <ul className="mt-2 space-y-2 border-l-2 border-line pl-3">
              {d.stops.map((s) => (
                <li key={s.place} className="text-sm">
                  <span className="flex items-center gap-1 font-semibold">
                    <MapPin size={14} className="text-muted" aria-hidden />
                    {s.place}
                    <span className="ml-auto text-xs font-normal text-muted">{s.time}</span>
                  </span>
                  <span className="block text-xs text-muted">{s.story}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <a
        href="#closing"
        className="mt-5 flex items-center justify-center gap-1 rounded-pill bg-primary py-3 text-sm font-bold text-white hover:bg-primary-dark"
      >
        {m.tripCta} <ChevronRight size={16} aria-hidden />
      </a>
    </div>
  );
}
