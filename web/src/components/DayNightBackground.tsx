// 홈 뒤에 화면 폭 끝까지 까는 낮→밤 배경과 밤 영역의 별. 내용(글자) 뒤에만 그려지고 누를 수 없습니다.
import { dayNightGradient, starField } from "@/lib/dayNight";

const STARS = starField(36);

export function DayNightBackground() {
  return (
    <div
      aria-hidden="true"
      // main 의 위·아래 여백(pt-6, pb-24/md:pb-12)까지 덮어야 맨 아래가 모래색으로 끊기지 않습니다.
      className="pointer-events-none absolute -top-6 -bottom-24 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden md:-bottom-12"
      style={{ backgroundImage: dayNightGradient() }}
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
