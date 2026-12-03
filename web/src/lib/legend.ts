// 설화 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 뺐습니다.
// 거리·소요시간은 직선거리 기반의 대략값이라, 화면에서도 "약" · "대략"으로 보여 줍니다.
import type { LegendCard, LegendSegment, LegendTotal } from "./types";

/** 분을 "1시간 20분" · "45분"처럼. 0 이하면 빈 글자. */
export function driveTimeText(minutes: number): string {
  if (minutes <= 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

/**
 * 구간 한 개를 한 줄로. 배·등반 구간은 차로 이동이 아니라 "배"·"등반"(+메모)로,
 * 그 밖에는 "직선 6.1km · 차 약 10분"으로 보여 줍니다.
 */
export function segmentLabel(seg: LegendSegment): string {
  if (seg.mode) return seg.note ? `${seg.mode} · ${seg.note}` : seg.mode;
  const parts: string[] = [];
  if (seg.straight_km != null) parts.push(`직선 ${seg.straight_km}km`);
  if (seg.drive_est_min != null) parts.push(`차 약 ${driveTimeText(seg.drive_est_min)}`);
  const line = parts.join(" · ");
  return seg.note ? (line ? `${line} · ${seg.note}` : seg.note) : line;
}

/**
 * 패키지의 이동 합계를 한 줄로. 배·등반뿐인 코스는 차로 합계가 0 이라 메모(note)만 보여 줍니다.
 */
export function totalLabel(total: LegendTotal): string {
  if (total.drive_est_min <= 0) return total.note;
  return `차로 합계 약 ${driveTimeText(total.drive_est_min)} · 직선 ${total.straight_km}km`;
}

/** 카드에 실제로 찍을 위치가 있는지(지도에 그릴 수 있는지). lat · lng 가 둘 다 있어야 합니다. */
export function hasLocation(card: Pick<LegendCard, "lat" | "lng">): boolean {
  return card.lat != null && card.lng != null;
}

/** 설화에 나오는 지역 목록(중복 없이, 처음 나온 순서대로). 지역별로 거를 때 칩으로 씁니다. */
export function legendRegions(legends: LegendCard[]): string[] {
  const seen: string[] = [];
  for (const lg of legends) {
    if (!seen.includes(lg.region)) seen.push(lg.region);
  }
  return seen;
}

/** 지역으로 거릅니다. 빈 글자("")면 모두. 받은 순서는 그대로 둡니다. */
export function filterLegendsByRegion(legends: LegendCard[], region: string): LegendCard[] {
  return region ? legends.filter((lg) => lg.region === region) : legends;
}
