"use client";

// 제목이 화면에 들어오면 낱말이 하나씩 차례로 올라오며 나타납니다(토스의 낱말 단위 등장).
// 줄바꿈(\n)은 그대로 지키고, "움직임 줄이기"를 켠 사람에게는 처음부터 다 보여 줍니다(motion-safe).
// 자바스크립트가 돌기 전에는 숨기지 않습니다(useRevealOnScroll).
import { Fragment } from "react";
import { useRevealOnScroll } from "@/hooks/useRevealOnScroll";

const WORD_DELAY_MS = 70; // 낱말 사이 시간차

export function WordReveal({
  text,
  as: Tag = "h2",
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
}) {
  // 제목 태그(h1·h2·p)마다 요소 타입이 달라서, 감시는 감싸는 div 에 겁니다.
  const { ref, hidden } = useRevealOnScroll<HTMLDivElement>(0.3);

  // 줄마다 낱말로 나누고, 낱말 순서(order)로 시간차를 줍니다.
  let order = 0;
  const lines = text.split("\n").map((line) => line.split(" ").map((word) => ({ word, order: order++ })));

  return (
    <div ref={ref}>
      <Tag className={className} aria-label={text.replace(/\n/g, " ")}>
        {lines.map((words, li) => (
          <span key={li} className="block" aria-hidden>
            {words.map(({ word, order: n }) => (
              // 낱말 사이 공백은 span 밖에 둬야 좁은 화면에서 낱말 단위로 줄이 바뀝니다.
              <Fragment key={n}>
                <span
                  style={{ transitionDelay: `${n * WORD_DELAY_MS}ms` }}
                  className={`inline-block motion-safe:transition motion-safe:duration-500 motion-safe:ease-out ${
                    hidden ? "motion-safe:translate-y-4 motion-safe:opacity-0" : ""
                  }`}
                >
                  {word}
                </span>{" "}
              </Fragment>
            ))}
          </span>
        ))}
      </Tag>
    </div>
  );
}
