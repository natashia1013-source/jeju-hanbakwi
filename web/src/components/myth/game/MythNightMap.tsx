"use client";

import { useLang } from "@/hooks/useLang";
import { PROTOTYPE_STAGE_IDS } from "@/lib/myth-game/registry";
import type { MythStageMeta } from "@/lib/myth-game/types";

type Props = {
  stages: readonly MythStageMeta[];
  selectedId: string;
  clearedIds: ReadonlySet<string>;
  onSelect: (id: string) => void;
};

const PROTOTYPE_SET = new Set<string>(PROTOTYPE_STAGE_IDS);

function projectJeju(lng: number, lat: number) {
  const x = Math.max(5, Math.min(95, ((lng - 126.11) / 0.91) * 100));
  const y = Math.max(8, Math.min(92, ((33.6 - lat) / 0.51) * 100));
  return { x, y };
}

export function MythNightMap({ stages, selectedId, clearedIds, onSelect }: Props) {
  const s = useLang().t.ui.smash;
  const compactMode = stages.length > 16;

  return (
    <div
      aria-label="제주 설화 밤바다 지도"
      className="island-stars relative aspect-[4/3] w-full overflow-hidden rounded-card border border-sea/30 bg-linear-to-br from-midnight via-ink to-night shadow-xl shadow-midnight/60 sm:aspect-[16/9]"
    >
      {/* 밤바다 등고선·물결 장식 SVG */}
      <svg
        viewBox="0 0 800 450"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="jeju-island-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#31487c" stopOpacity="0.88" />
            <stop offset="68%" stopColor="#16233d" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0c233a" stopOpacity="0.95" />
          </radialGradient>
          <radialGradient id="hallasan-peak" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#95dbd7" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#95dbd7" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="400" cy="210" rx="355" ry="175" fill="none" stroke="#95dbd7" strokeOpacity="0.12" strokeDasharray="6 10" />
        <ellipse cx="400" cy="210" rx="315" ry="145" fill="none" stroke="#95dbd7" strokeOpacity="0.16" />

        {/* 제주 본섬 수묵 실루엣 */}
        <path
          d="M 96 270 C 110 220, 158 184, 218 158 C 282 128, 362 96, 446 92 C 538 88, 628 110, 690 146 C 724 168, 730 208, 700 238 C 652 284, 548 324, 434 332 C 328 339, 220 334, 146 312 C 110 302, 90 290, 96 270 Z"
          fill="url(#jeju-island-glow)"
          stroke="#95dbd7"
          strokeOpacity="0.45"
          strokeWidth="2"
        />

        {/* 한라산 능선 등고선 */}
        <ellipse cx="408" cy="212" rx="145" ry="58" fill="none" stroke="#c5b59b" strokeOpacity="0.16" strokeWidth="1.2" />
        <ellipse cx="408" cy="212" rx="84" ry="34" fill="url(#hallasan-peak)" stroke="#c5b59b" strokeOpacity="0.22" strokeWidth="1.2" />
        <circle cx="408" cy="212" r="14" fill="none" stroke="#e7eeff" strokeOpacity="0.28" />

        {/* 우도 · 비양도 · 차귀도 · 마라도 부속섬 */}
        <circle cx="742" cy="156" r="10" fill="#1b3556" stroke="#95dbd7" strokeOpacity="0.4" />
        <circle cx="96" cy="186" r="6" fill="#1b3556" stroke="#95dbd7" strokeOpacity="0.5" />
        <circle cx="62" cy="284" r="5" fill="#1b3556" stroke="#c5b59b" strokeOpacity="0.45" />
        <circle cx="156" cy="402" r="5" fill="#1b3556" stroke="#c5b59b" strokeOpacity="0.45" />
      </svg>

      {/* 방위 및 안내 */}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-pill bg-midnight/75 px-3 py-1 text-[11px] font-semibold text-sea backdrop-blur-sm">
        <span>{s.mapNorth}</span>
        <span className="text-star/40">|</span>
        <span className="text-star/85">{s.mapPinCount(stages.length)}</span>
      </div>

      {/* 63곳 지도 핀 */}
      {stages.map((meta) => {
        const { x, y } = projectJeju(meta.coordinates[0], meta.coordinates[1]);
        const isSelected = selectedId === meta.placeId;
        const isCleared = clearedIds.has(meta.placeId);
        const isFlagship = PROTOTYPE_SET.has(meta.placeId);
        const showLabel = isSelected || (!compactMode && stages.length <= 12) || (compactMode && isFlagship);

        return (
          <div
            key={meta.placeId}
            className="absolute"
            style={{ left: `${x}%`, top: `${y}%`, zIndex: isSelected ? 30 : isFlagship ? 20 : 10 }}
          >
            <button
              type="button"
              aria-label={`지도 핀: ${meta.placeName} (${meta.region})`}
              aria-pressed={isSelected}
              onClick={() => onSelect(meta.placeId)}
              style={{ transform: "translate(-50%, -50%)" }}
              className="group relative flex size-7 items-center justify-center rounded-full focus-visible:z-40 sm:size-8"
            >
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute size-7 rounded-full bg-sea/45 animate-ping"
                />
              )}
              <span
                aria-hidden="true"
                className={`relative flex items-center justify-center rounded-full border transition-transform group-hover:scale-125 ${
                  meta.archiveOnly
                    ? "size-3.5 border-midnight bg-cotton text-[8px] text-midnight"
                    : isCleared
                      ? "size-4 border-midnight bg-star-warm text-[9px] font-bold text-midnight shadow-md shadow-star-warm/50"
                      : isFlagship
                        ? "size-4 border-midnight bg-sea text-[9px] font-bold text-midnight shadow-md shadow-sea/60"
                        : "size-3 border-midnight/80 bg-sea/80"
                } ${isSelected ? "scale-135 ring-2 ring-star ring-offset-2 ring-offset-midnight" : ""}`}
              >
                {meta.archiveOnly ? "●" : isCleared ? "★" : isFlagship ? "◆" : ""}
              </span>
              <span
                className={`pointer-events-none absolute top-6 whitespace-nowrap rounded-pill px-2 py-0.5 text-[10px] font-semibold shadow transition ${
                  isSelected
                    ? "bg-star text-midnight opacity-100"
                    : showLabel
                      ? "border border-sea/35 bg-midnight/90 text-star opacity-95"
                      : "bg-midnight/90 text-star opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                }`}
              >
                {meta.placeName}
              </span>
            </button>
          </div>
        );
      })}

      <div className="pointer-events-none absolute bottom-2.5 right-3 flex flex-wrap items-center gap-2.5 rounded-pill bg-midnight/75 px-3 py-1 text-[10px] text-star/80 backdrop-blur-sm">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block size-2 rounded-full bg-sea" /> {s.mapPlay}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block size-2 rounded-full bg-star-warm" /> {s.mapCleared}
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block size-2 rounded-full bg-cotton" /> {s.mapArchive}
        </span>
      </div>
    </div>
  );
}
