"use client";

// 신화 여행 화면(/myth)의 본문. 화면 구성 설명은 app/myth/page.tsx 에 있습니다.
// 이야기·패키지·신은 서버(GET /myth/...)에서 받아 오고(hooks/useMythData), 화면 문구는 고른 언어의 문구(lib/i18n-myth.ts)를 씁니다.
// 서버가 꺼져 있어도 문구로만 된 구역(첫 화면 · 큰 문장 · 여행 흐름 · 마무리)은 그대로 보입니다.
import { BookOpen, Footprints, Sparkles } from "lucide-react";
import { MYTH_CONTAINER, MythSection } from "@/components/MythSection";
import { MythImage } from "@/components/MythImage";
import { Reveal } from "@/components/Reveal";
import { SectionProgress, type ProgressItem } from "@/components/SectionProgress";
import { ErrorState, Loading } from "@/components/States";
import { WordReveal } from "@/components/WordReveal";
import { MythClosing } from "@/components/myth/MythClosing";
import { MythGods } from "@/components/myth/MythGods";
import { MythHero } from "@/components/myth/MythHero";
import { MythPackageBuilder } from "@/components/myth/MythPackageBuilder";
import { MythPlaces } from "@/components/myth/MythPlaces";
import { MythStatement } from "@/components/myth/MythStatement";
import { MythStories } from "@/components/myth/MythStories";
import { useLang } from "@/hooks/useLang";
import { useMythData } from "@/hooks/useMythData";
import { MYTH_SEASON_IMAGE } from "@/lib/myth-images";

// 왼쪽 진행 표시에 나오는 구역. id 는 각 구역의 id 와 같아야 합니다.
// 여행 흐름 세 단계(문구의 steps)의 아이콘: 고르기 · 듣기(읽기) · 걷기
const STEP_ICONS = [Sparkles, BookOpen, Footprints];

const SECTION_IDS = ["intro", "packages", "statement", "gods", "stories", "places", "steps", "season", "closing"];

export function MythContent() {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const sections: ProgressItem[] = SECTION_IDS.map((id) => ({ id, label: m.sections[id] ?? id }));
  const { state, retry } = useMythData();
  const data = state.status === "ready" ? state.data : null;

  return (
    // break-keep: 한국어 낱말이 중간에서 끊기지 않게 합니다(좁은 화면).
    <div className="island-myth break-keep">
      <SectionProgress items={sections} />

      <MythHero />

      <section id="packages" className="scroll-mt-14 overflow-x-clip bg-sand py-24 text-ink md:py-40">
        <div className={MYTH_CONTAINER}>
          <WordReveal text={m.packagesTitle} className="text-3xl font-bold leading-snug md:text-5xl" />
          <p className="mt-4 max-w-2xl text-sm text-ocean-ink md:text-base">
            하나의 신화 이야기 흐름을 따라 제주를 걷는 코스를 추천받고, 63곳의 설화 장소를 더해 뜻깊은 나만의 여행 코스를 완성해 보세요.
          </p>
          {state.status === "loading" && <Loading text={m.loading} />}
          {state.status === "error" && (
            <div className="mt-4 rounded-card bg-surface/90 px-4">
              <ErrorState message={state.message} onRetry={retry} />
            </div>
          )}
        </div>
        <MythPackageBuilder apiPackages={data?.packages} />
      </section>

      <MythStatement />
      {/* 신들 · 이야기 · 장소는 서버 데이터로만 이루어져 있어서, 다 받은 뒤에만 보여 줍니다.
          (불러오는 중 · 오류는 위 패키지 구역 한 곳에서만 알려서 같은 안내가 여러 번 나오지 않게 합니다) */}
      {data && data.gods.length > 0 && <MythGods gods={data.gods} />}
      {/* 검정(신들) → 흰색(이야기 카드) → 모래색(장소) 순으로 바탕이 번갈아 바뀝니다. */}
      {data && <MythStories firstPage={data} />}
      {data && data.packages.length > 0 && <MythPlaces packages={data.packages} />}

      <MythSection id="steps">
        <WordReveal text={m.stepsTitle} className="text-3xl font-bold md:text-5xl" />
        {/* 아이콘 동그라미를 선으로 이어 "차례대로 하는 일"로 보이게 합니다.
            좁은 화면: 세로로 쌓고 아이콘 아래로 선 · 넓은 화면: 세 칸 가로, 아이콘 오른쪽으로 다음 칸까지 선 */}
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {m.steps.map((step, i) => {
            const Icon = STEP_ICONS[i] ?? Sparkles;
            const last = i === m.steps.length - 1;
            return (
              <Reveal as="li" key={step.title} delay={i * 150} className="relative flex gap-5 md:block">
                {!last && (
                  <span
                    aria-hidden
                    className="absolute -bottom-8 left-7 top-16 w-px bg-line md:bottom-auto md:left-16 md:top-7 md:h-px md:w-[calc(100%-2rem)]"
                  />
                )}
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-isle text-midnight">
                  <Icon size={24} aria-hidden />
                </span>
                <div className="space-y-2 md:mt-6">
                  <p className="text-sm font-semibold text-muted">STEP {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="text-xl font-bold">{step.title}</h3>
                  <p className="text-muted">{step.body}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </MythSection>

      <MythSection id="season" tone="sand">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="space-y-5">
            <p className="text-sm font-semibold text-muted">{m.seasonLabel}</p>
            <WordReveal text={m.darkTitle} className="text-3xl font-bold leading-snug md:text-5xl" />
            <p className="whitespace-pre-line text-muted md:text-lg">{m.darkBody}</p>
            <a
              href="#packages"
              className="inline-flex rounded-pill bg-cotton px-5 py-2.5 text-sm font-bold text-ink hover:bg-star"
            >
              {m.seasonCta}
            </a>
          </div>
          <Reveal>
            <MythImage src={MYTH_SEASON_IMAGE} alt={m.seasonPhoto} label={m.seasonPhoto} className="aspect-[4/3] w-full rounded-[28px]" />
          </Reveal>
        </div>
      </MythSection>

      <MythClosing packages={data?.packages ?? []} gods={data?.gods ?? []} />
    </div>
  );
}
