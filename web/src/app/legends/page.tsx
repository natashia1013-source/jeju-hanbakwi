"use client";

// 제주 설화 — 관광지에 얽힌 신화·전설 카드와, 가까운 거점을 동선으로 묶은 패키지 코스.
// 사진 속 카드 양식(① 위치 → ② 관람 포인트 → ③ 이어지는 곳) 그대로 보여 줍니다.
// 설화는 사실이 아니라 전승이고, 신규 장소의 좌표·거리는 대략값이라 화면에서도 그렇게 알립니다.
import { useMemo, useState } from "react";
import { ArrowDown, ExternalLink, MapPin, Route } from "lucide-react";
import { SpotImage } from "@/components/SpotImage";
import { SpotMapView } from "@/components/SpotMapView";
import { Empty, ErrorBox, Loading } from "@/components/States";
import { card, chip } from "@/components/ui";
import { getLegends } from "@/lib/api";
import { osmLink } from "@/lib/topics";
import {
  filterLegendsByRegion,
  hasLocation,
  legendRegions,
  segmentLabel,
  totalLabel,
} from "@/lib/legend";
import type { LegendCard, LegendGuide, LegendPackage } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";

export default function LegendsPage() {
  const guide = useAsync(getLegends);

  return (
    <div className="space-y-6">
      <header className="space-y-2 pt-2">
        <h1 className="text-3xl font-extrabold">제주 설화 한 바퀴</h1>
        <p className="text-muted">
          제주 관광지에 얽힌 신화·전설과, 가까운 이야기 거점을 동선으로 묶은 패키지 코스예요.
        </p>
      </header>

      {guide.loading && <Loading />}
      {guide.error && <ErrorBox message={guide.error} onRetry={guide.reload} />}
      {guide.data && <Guide guide={guide.data} />}
    </div>
  );
}

function Guide({ guide }: { guide: LegendGuide }) {
  const [region, setRegion] = useState(""); // "" = 전체
  const regions = useMemo(() => legendRegions(guide.legends), [guide.legends]);
  const shown = useMemo(() => filterLegendsByRegion(guide.legends, region), [guide.legends, region]);

  return (
    <div className="space-y-10">
      {/* 설화가 전승이라는 것과 좌표가 대략값이라는 안내는 늘 맨 위에 보입니다 */}
      <p role="note" className="rounded-card bg-sand px-4 py-3 text-sm text-muted ring-1 ring-line">
        설화는 지역에 전해 내려오는 이야기(전승)라 사실과 다를 수 있어요. 관광지와 짝이 없는 신규 장소의 위치·거리는 대략값입니다.
      </p>

      <LegendMap legends={guide.legends} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold">설화 카드 {guide.legends.length}편</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="지역으로 거르기">
          <button type="button" aria-pressed={region === ""} onClick={() => setRegion("")} className={chip(region === "")}>
            전체
          </button>
          {regions.map((r) => (
            <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} className={chip(region === r)}>
              {r}
            </button>
          ))}
        </div>
        {shown.length === 0 ? (
          <Empty title="이 지역의 설화가 아직 없어요" hint="다른 지역을 골라 보세요." />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {shown.map((lg) => (
              <li key={lg.id}>
                <LegendCardView lg={lg} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold">패키지 코스 {guide.packages.length}개</h2>
        <p className="text-sm text-muted">이야기가 이어지는 거점을 가까운 순서로 묶었어요. 거리·시간은 직선거리로 어림한 값입니다.</p>
        <div className="space-y-6">
          {guide.packages.map((pkg) => (
            <PackageView key={pkg.id} pkg={pkg} legends={guide.legends} />
          ))}
        </div>
      </section>
    </div>
  );
}

// 조사한 설화를 한 지도에 모두 찍습니다(위치가 있는 것만). "모은 데이터가 지도에 다 보이는지"를 한눈에.
function LegendMap({ legends }: { legends: LegendCard[] }) {
  // 지도 부품은 번호(id)가 숫자인 곳을 받습니다. 설화 id 는 글자라서 차례 번호를 붙여 넘깁니다.
  const pins = useMemo(
    () =>
      legends
        .filter(hasLocation)
        .map((lg, i) => ({ id: i + 1, title: lg.title, lat: lg.lat as number, lng: lg.lng as number })),
    [legends],
  );
  return <SpotMapView spots={pins} detailLinks={false} className="h-80 w-full rounded-card" />;
}

function LegendCardView({ lg }: { lg: LegendCard }) {
  // 삽화를 먼저, 없으면 DB 관광지 사진, 그것도 없으면 테마 색 대체 그림.
  const imageUrl = lg.image ?? lg.spot?.image_url ?? null;
  return (
    <article className={`${card} flex h-full flex-col overflow-hidden`}>
      <SpotImage
        imageUrl={imageUrl}
        title={lg.title}
        tags={lg.tags}
        className="aspect-video w-full"
      />
      {lg.image && lg.image_credit && (
        // 사진으로 오해하지 않게 삽화 출처를 밝힙니다(일부는 AI 생성 그림).
        <p className="px-5 pt-1.5 text-xs text-muted">그림: {lg.image_credit}</p>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="rounded-pill bg-secondary px-2.5 py-0.5 text-white">{lg.badge}</span>
          <span className="text-secondary">
            {lg.region} · {lg.type}
          </span>
        </div>
        <div>
          <h3 className="text-xl font-extrabold">{lg.title}</h3>
          <p className="text-sm text-muted">{lg.subtitle}</p>
        </div>
        <p className="font-semibold">{lg.oneline}</p>
        <p className="text-sm leading-relaxed text-muted">{lg.body}</p>

        <Block title="① 위치와 장소">
          <p className="text-sm text-muted">{lg.location}</p>
          {lg.addr && <p className="text-sm text-muted">{lg.addr}</p>}
          {lg.coord_approx && <p className="text-xs text-muted">※ 관광지와 짝이 없어 위치는 대략값입니다.</p>}
        </Block>

        {lg.view_points.length > 0 && (
          <Block title="② 관람 포인트">
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
              {lg.view_points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </Block>
        )}

        {lg.next.length > 0 && (
          <Block title="③ 이어지는 곳 · 다른 이야기">
            <ul className="space-y-1.5 text-sm">
              {lg.next.map((n) => (
                <li key={n.place}>
                  <span className="font-semibold">{n.place}</span>
                  <span className="text-muted"> — {n.why}</span>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {lg.figures.length > 0 && (
          <p className="text-xs text-muted">등장인물: {lg.figures.join(" · ")}</p>
        )}
        <div className="flex flex-wrap gap-1.5">
          {lg.tags.map((tag) => (
            <span key={tag} className="rounded-pill bg-sand px-2.5 py-0.5 text-xs text-muted ring-1 ring-line">
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-sm">
          {hasLocation(lg) && (
            <a
              href={osmLink(lg.lat as number, lg.lng as number)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-secondary hover:underline"
            >
              <MapPin size={14} aria-hidden="true" />
              지도에서 보기
            </a>
          )}
          {lg.source_url ? (
            <a
              href={lg.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted hover:underline"
            >
              <ExternalLink size={14} aria-hidden="true" />
              출처: {lg.source}
            </a>
          ) : (
            <span className="text-muted">출처: {lg.source}</span>
          )}
        </div>
      </div>
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h4 className="text-sm font-bold text-secondary">{title}</h4>
      {children}
    </div>
  );
}

function PackageView({ pkg, legends }: { pkg: LegendPackage; legends: LegendCard[] }) {
  // 경유지(설화 id)에 위치를 붙여 지도에 찍습니다. 위치가 없는 거점(장소가 아닌 굿 등)은 지도에서 빠집니다.
  const located = useMemo(() => {
    const byId = new Map(legends.map((lg) => [lg.id, lg]));
    return pkg.stops
      .map((stop, i) => {
        const lg = byId.get(stop.ref);
        return lg && hasLocation(lg)
          ? { id: i + 1, title: stop.title, lat: lg.lat as number, lng: lg.lng as number }
          : null;
      })
      .filter((p): p is { id: number; title: string; lat: number; lng: number } => p !== null);
  }, [pkg.stops, legends]);

  return (
    <article className={`${card} space-y-4 p-5`}>
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="inline-flex items-center gap-1 rounded-pill bg-primary px-2.5 py-0.5 text-white">
            <Route size={13} aria-hidden="true" />
            {pkg.theme}
          </span>
          <span className="text-secondary">
            {pkg.region} · {pkg.duration}
          </span>
        </div>
        <h3 className="text-lg font-extrabold">{pkg.title}</h3>
        <p className="text-sm text-muted">{pkg.story}</p>
      </div>

      {located.length > 0 && <SpotMapView spots={located} detailLinks={false} className="h-64 w-full rounded-card" />}

      <ol className="space-y-0">
        {pkg.stops.map((stop, i) => (
          <li key={stop.ref}>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-pill bg-secondary text-xs font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold">{stop.title}</p>
                <p className="text-xs text-muted">
                  {stop.subtitle} · {stop.type}
                </p>
              </div>
            </div>
            {/* 다음 거점으로 가는 구간(거리·시간 또는 배·등반) */}
            {pkg.segments[i] && (
              <div className="flex items-center gap-2 py-1.5 pl-2.5 text-xs text-muted">
                <ArrowDown size={14} aria-hidden="true" />
                {segmentLabel(pkg.segments[i])}
              </div>
            )}
          </li>
        ))}
      </ol>

      <p className="rounded-card bg-sand px-3 py-2 text-xs text-muted ring-1 ring-line">{totalLabel(pkg.land_total)}</p>
    </article>
  );
}
