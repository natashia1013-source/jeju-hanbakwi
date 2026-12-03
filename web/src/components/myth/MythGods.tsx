"use client";

// 패턴 E · 어두운 긴 고정 구역.
// 넓은 화면: 검은 바탕이 고정된 채, 스크롤하면 왼쪽 신 소개와 오른쪽 사진 자리가 한 명씩 바뀝니다(신 한 명에 화면 하나 길이).
// 좁은 화면: 고정하지 않고 신들을 차례대로 쌓습니다. 신 목록은 서버에서 받아 넘겨받습니다.
import { useRef } from "react";
import { MYTH_CONTAINER } from "@/components/MythSection";
import { MythNightSky } from "@/components/myth/MythNightSky";
import { MythImage } from "@/components/MythImage";
import { Reveal } from "@/components/Reveal";
import { useLang } from "@/hooks/useLang";
import { useIsDesktop } from "@/hooks/useIsDesktop";
import { useScrollProgress } from "@/hooks/useScrollProgress";
import { godImage } from "@/lib/myth-images";
import type { MythGod } from "@/lib/myth-packages";
import { stepIndex } from "@/lib/scroll";

export function MythGods({ gods }: { gods: MythGod[] }) {
  const m = useLang().t.mythPage; // 고른 언어의 신화 화면 문구
  const ref = useRef<HTMLElement>(null);
  const desktop = useIsDesktop();
  const progress = useScrollProgress(ref, "pinned");
  const active = stepIndex(progress, gods.length);

  return (
    <section
      id="gods"
      ref={ref}
      // 신 한 명당 화면 0.5개 + 처음 들어올 때 여유. 신이 8명이라 한 명당 길게 잡으면 구역이 너무 길어집니다.
      style={desktop ? { height: `${gods.length * 50 + 60}vh` } : undefined}
      // 현무암 검정 대신 몽환 밤바다(night→midnight)+별. 글은 밤 배경 위에 둡니다.
      className="relative scroll-mt-14 text-white"
    >
      <MythNightSky />
      <div className="py-24 md:sticky md:top-14 md:flex md:h-[calc(100vh-3.5rem)] md:items-center md:py-0">
        <div className={MYTH_CONTAINER}>
          <p className="text-sm font-semibold text-white/50">{m.godsTitle}</p>
          <p className="mt-2 max-w-xl text-white/60">{m.godsBody}</p>

          {desktop ? (
            <div className="mt-10 grid grid-cols-2 items-center gap-12">
              {/* 신들을 겹쳐 두고 지금 신만 보이게 합니다. 나가는 신은 0.2초 만에 사라지고,
                  들어오는 신은 그 뒤에 올라오며 나타나서 두 이름이 반쯤 겹쳐 보이지 않습니다. */}
              <div className="relative min-h-72">
                {gods.map((god, i) => (
                  <div
                    key={god.name}
                    aria-hidden={i !== active}
                    className={`absolute inset-0 transition ${swap(i === active)}`}
                  >
                    <GodText god={god} index={i} total={gods.length} />
                  </div>
                ))}
              </div>
              <div className="relative aspect-[4/5] max-h-[60vh] overflow-hidden rounded-[28px]">
                {gods.map((god, i) => (
                  <MythImage
                    key={god.id}
                    src={godImage(god.id)}
                    alt={`${god.name} — ${god.role}`}
                    label={`${god.name} · ${god.places[0] ?? god.role}`}
                    tone="dark"
                    className={`absolute inset-0 h-full w-full transition ${swap(i === active)}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <ol className="mt-10 space-y-14">
              {gods.map((god, i) => (
                <Reveal as="li" key={god.name} className="space-y-5">
                  <MythImage
                    src={godImage(god.id)}
                    alt={`${god.name} — ${god.role}`}
                    label={`${god.name} · ${god.places[0] ?? god.role}`}
                    tone="dark"
                    className="aspect-[4/5] w-full rounded-[24px]"
                  />
                  <GodText god={god} index={i} total={gods.length} />
                </Reveal>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

/** 신이 바뀔 때: 들어오는 쪽은 나가는 쪽이 사라진 뒤(0.2초) 올라오며 나타납니다. */
function swap(isActive: boolean): string {
  return isActive
    ? "translate-y-0 opacity-100 delay-200 duration-500"
    : "pointer-events-none translate-y-3 opacity-0 delay-0 duration-200";
}

function GodText({ god, index, total }: { god: MythGod; index: number; total: number }) {
  return (
    <div className="space-y-4">
      <p className="text-sm font-semibold text-white/50">
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} · {god.role}
      </p>
      <h3 className="text-3xl font-bold md:text-5xl">{god.name}</h3>
      <p className="text-white/75 md:text-lg">{god.story}</p>
      <p className="text-sm text-white/50">{god.places.join(" · ")}</p>
    </div>
  );
}
