"use client";

// 구역이 화면에 들어올 때 글이 아래에서 살짝 올라오며 나타나게 합니다(토스의 등장 효과).
// - 스크롤해서 들어오는 것: 화면 아래에 있다가 들어오면 올라옵니다(useRevealOnScroll).
// - 화면을 열 때 이미 보이는 것: intro 를 켜면 CSS 등장 효과(animate-intro)로 차례로 올라옵니다.
// delay(ms)로 여러 개가 차례로 나오게 할 수 있습니다(카드 줄 등).
// "움직임 줄이기"를 켠 사람에게는 처음부터 그대로 보여 줍니다(motion-safe).
// 자바스크립트가 돌기 전에는 숨기지 않습니다.
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  intro?: boolean;
  as?: "div" | "li";
};

export function Reveal({ children, className = "", delay = 0, intro = false, as: Tag = "div" }: Props) {
  const { ref, state } = useRevealOnScroll<HTMLDivElement & HTMLLIElement>();

  // 처음부터 화면 안에 있던 것(static)은 intro 일 때만 CSS 등장 효과를 씁니다.
  if (state === "static") {
    return (
      <Tag
        ref={ref}
        style={intro ? { animationDelay: `${delay}ms` } : undefined}
        className={`${intro ? "motion-safe:animate-intro" : ""} ${className}`}
      >
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`motion-safe:transition motion-safe:duration-700 motion-safe:ease-out ${
        state === "hidden" ? "motion-safe:translate-y-8 motion-safe:opacity-0" : ""
      } ${className}`}
    >
      {children}
    </Tag>
  );
}
