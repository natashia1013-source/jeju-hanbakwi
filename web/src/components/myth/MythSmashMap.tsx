import { stageForPlace, type SmashPlace } from "@/lib/myth-smash";

export default function MythSmashMap({ places, selected, onSelect }: {
  places: SmashPlace[]; selected: string; onSelect: (id: string) => void;
}) {
  return (
    <div aria-label="제주 지도" className="relative aspect-[2/1] min-h-48 overflow-hidden rounded-card border border-sea/25 bg-linear-to-br from-ocean-ink to-midnight">
      <div aria-hidden className="absolute inset-[7%] rounded-[50%] border border-sea/20" />
      <div aria-hidden className="absolute inset-0 bg-linear-to-br from-sea via-isle to-secondary [clip-path:polygon(8%_72%,11%_61%,18%_56%,24%_49%,27%_42%,36%_32%,43%_21%,53%_17%,63%_15%,71%_10%,80%_16%,87%_22%,92%_28%,89%_38%,84%_44%,81%_53%,73%_61%,65%_70%,57%_76%,46%_84%,36%_86%,29%_81%,23%_87%,17%_84%,14%_91%,9%_85%)]" />
      <span aria-hidden className="absolute left-3 top-3 text-xs text-sea">북 ↑</span>
      {places.map((place) => {
        const { id, name, coordinates } = place;
        const stage = stageForPlace(place);
        if (!coordinates) return null;
        const [lng, lat] = coordinates;
        // 제주 도심에 가까운 두 핀이 작은 화면에서도 개별적으로 눌리도록 손잡이만 벌립니다.
        const shift = id === "yongduam" ? -17 : id === "samseonghyeol" ? 17 : 0;
        return (
          <div key={id} className="absolute z-10"
            style={{ left: `${(lng - 126.12) / 0.93 * 100}%`, top: `${(33.60 - lat) / 0.44 * 100}%` }}>
            {shift !== 0 && <span aria-hidden className="absolute top-0 h-px bg-star" style={{ left: Math.min(0, shift), width: Math.abs(shift) }} />}
            <button type="button" aria-label={`지도: ${name}`} aria-pressed={selected === id} onClick={() => onSelect(id)}
              style={{ left: shift }}
              className="absolute grid size-9 -translate-1/2 place-items-center rounded-full text-base text-midnight aria-pressed:z-20 aria-pressed:bg-star hover:z-20 focus-visible:z-20">
              <span className={`rounded-full border border-midnight px-1.5 text-sm shadow ${stage ? "bg-sea" : "bg-cotton"}`} aria-hidden>{stage ? "◆" : "●"}</span>
              <span className="pointer-events-none absolute top-7 whitespace-nowrap rounded bg-midnight/90 px-1 text-[10px] text-white">{name}</span>
            </button>
          </div>
        );
      })}
      <p className="absolute bottom-2 right-3 text-[10px] text-star">거점 개략도 · ◆ 플레이 · ● 해설 · <a className="underline" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></p>
    </div>
  );
}

