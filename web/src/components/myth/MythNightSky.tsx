// 신화 밤 구역(제주의 신들·마무리)의 배경: 짙은 남색(night→midnight) + 정적인 별.
// 글자 뒤에만 깔리고 누를 수 없습니다. 색은 globals.css 의 토큰만 가리킵니다(규정: docs/design.md — 신화의 밤바다).
import { starField, STAR_TOP } from "@/lib/dayNight";

// 밤 구역은 전체가 밤이라, 아래 25%에 몰려 있는 starField 의 y 를 높이 전체(0~100%)로 펼칩니다.
// seed 를 홈(7)과 다르게 둬 홈 배경과 다른 별자리가 되게 합니다.
const STARS = starField(44, 11).map((s) => ({
  ...s,
  y: ((s.y - STAR_TOP) / (100 - STAR_TOP)) * 100,
}));

export function MythNightSky() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{ backgroundImage: "linear-gradient(to bottom, var(--color-night), var(--color-midnight))" }}
    >
      {STARS.map((s, i) => (
        <span
          key={i}
          className={`absolute animate-twinkle rounded-full ${s.warm ? "bg-star-warm" : "bg-star"}`}
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  );
}
