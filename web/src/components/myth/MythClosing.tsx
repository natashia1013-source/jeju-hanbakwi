"use client";

// 패턴 F · 마무리 + 바닥글.
// 넓은 화면: 검은 바탕에 흐린 신·장소 이름이 화면을 채우고, 스크롤하면 이름이 차례로 밝아진 뒤
// 첫 화면의 문장("일만팔천 신이 사는 섬, …")이 다시 나타납니다. 좁은 화면: 고정 없이 다 보여 줍니다.
// 그 아래 바닥글에 첫 문장을 한 번 더 두고, 오른쪽에 바로 가기 링크를 둡니다.
import { useMemo, useRef } from "react";
import Link from "next/link";
import { BRAND_HREF, MYTH_ADMIN } from "@/lib/brand";
import { MYTH_CONTAINER } from "@/components/MythSection";
import { Reveal } from "@/components/Reveal";
import { useLang } from "@/hooks/useLang";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { mythPlaces, nameCloud, type MythGod, type MythPackage } from "@/lib/myth-packages";
import { revealedCount } from "@/lib/scroll";

// 서버에서 받기 전(또는 받지 못했을 때)에는 빈 목록이 와서, 이름 구름 없이 문장과 바닥글만 보입니다.
export function MythClosing({ packages, gods }: { packages: MythPackage[]; gods: MythGod[] }) {
  const { t } = useLang();
  const m = t.mythPage; // 고른 언어의 신화 화면 문구
  const hdr = t.ui.header;
  // 화면을 채우는 이름들: 신 이름과 장소 이름을 번갈아 섞습니다.
  const cloud = useMemo(
    () => nameCloud(gods.map((g) => g.name), mythPlaces(packages).map((p) => p.place)),
    [packages, gods],
  );
  const ref = useRef<HTMLDivElement>(null);
  const desktop = useIsDesktop();
  const progress = useScrollProgress(ref, "pinned");
  const lit = desktop ? revealedCount(progress * 1.6, cloud.length) : cloud.length;
  const showTitle = !desktop || progress > 0.65;

  return (
    <section id="closing" className="island-stars scroll-mt-14 text-star">
      <div ref={ref} className="md:h-[180vh]">
        <div className="py-24 md:sticky md:top-14 md:flex md:h-[calc(100vh-3.5rem)] md:items-center md:py-0">
          <div className={`${MYTH_CONTAINER} relative text-center`}>
            <p
              aria-hidden
              className={`flex flex-wrap justify-center gap-x-6 gap-y-3 text-3xl font-bold transition-opacity duration-700 md:text-5xl ${
                showTitle ? "opacity-10" : "opacity-100"
              }`}
            >
              {cloud.map((name, i) => (
                <span key={name} className={`transition-colors duration-500 ${i < lit ? "text-white/60" : "text-white/10"}`}>
                  {name}
                </span>
              ))}
            </p>
            <div
              className={`space-y-8 transition-opacity duration-700 md:absolute md:inset-0 md:flex md:flex-col md:items-center md:justify-center ${
                showTitle ? "opacity-100" : "opacity-0"
              } mt-16 md:mt-0`}
            >
              {/* 좁은 화면은 고정 효과가 없어서, 문장과 버튼이 차례로 올라오게 합니다. */}
              <Reveal>
                <h2 className="text-4xl font-bold leading-tight md:text-6xl">
                  {m.heroLines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </h2>
              </Reveal>
              <Reveal delay={200}>
                <a
                  href="#packages"
                  className="inline-flex rounded-pill bg-isle px-6 py-3 font-bold text-midnight hover:bg-sea"
                >
                  {m.closingCta}
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </div>

      {/* 바닥글 */}
      <footer className="border-t border-white/10 py-16">
        <div className={`${MYTH_CONTAINER} grid gap-12 md:grid-cols-[1fr_auto_auto] md:gap-16`}>
          <p className="text-2xl font-bold leading-snug text-white/90 md:text-[28px]">
            {m.heroLines.join(" ")}
            <Link href={MYTH_ADMIN.href} className="mt-4 block w-fit text-sm font-semibold text-white/75 hover:text-white">
              {hdr.adminTitle}
            </Link>
          </p>
          <nav aria-label={m.footerTrips}>
            <p className="mb-4 text-sm text-white/40">{m.footerTrips}</p>
            <ul className="space-y-3">
              {packages.map((pkg) => (
                <li key={pkg.id}>
                  <a href="#packages" className="font-semibold text-white/75 hover:text-white">
                    {pkg.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={m.footerBrowse}>
            <p className="mb-4 text-sm text-white/40">{m.footerBrowse}</p>
            <ul className="space-y-3">
              <li>
                <a href="#gods" className="font-semibold text-white/75 hover:text-white">
                  {m.godsTitle}
                </a>
              </li>
              <li>
                <a href="#places" className="font-semibold text-white/75 hover:text-white">
                  {m.placesTitle}
                </a>
              </li>
              <li>
                <a href="#season" className="font-semibold text-white/75 hover:text-white">
                  {m.seasonLabel}
                </a>
              </li>
              <li>
                <Link href="/privacy" className="font-semibold text-white/75 hover:text-white">
                  {hdr.privacyPolicy}
                </Link>
              </li>
            </ul>
          </nav>
          <p className="text-xs text-white/40 md:col-span-3">{m.notice}</p>
        </div>
      </footer>
      <div className="border-t border-star/15 bg-midnight px-4 py-12 text-center">
        <h2 className="text-2xl font-bold">{m.homePrompt}</h2>
        <Link
          href={BRAND_HREF}
          className="mt-5 inline-flex rounded-pill bg-day-sky px-6 py-3 font-bold text-ocean-ink hover:bg-sea"
        >
          {m.homeCta}
        </Link>
      </div>
    </section>
  );
}
