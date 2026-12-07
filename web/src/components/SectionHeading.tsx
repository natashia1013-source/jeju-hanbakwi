"use client";

// 구역 머리: 작은 회색 이름표 → 크고 굵은 제목 → 회색 설명.
// 신화 여행 화면의 제목 크기·간격·등장 효과를 홈·탐색에서도 똑같이 쓰려고 하나로 모았습니다.
// level 1 은 화면 제목(h1, 가장 큼): 화면을 열면 낱말이 하나씩 올라옵니다(CSS 등장 효과).
// level 2 는 화면 안 구역 제목(h2): 스크롤해서 들어오면 낱말이 하나씩 올라옵니다(WordReveal).
import { Fragment } from "react";
import { Reveal } from "@/components/Reveal";
import { WordReveal } from "@/components/WordReveal";

type Props = {
  eyebrow?: string;
  title: string;
  body?: string;
  level?: 1 | 2;
  className?: string;
};

const TITLE = {
  1: "text-4xl font-bold leading-tight md:text-6xl",
  2: "text-2xl font-bold leading-snug md:text-4xl",
};

/** 낱말 사이 시간차(ms). WordReveal 과 같게 둡니다. */
export const WORD_DELAY_MS = 70;

export function SectionHeading({ eyebrow, title, body, level = 2, className = "" }: Props) {
  const words = title.split(" ");
  // 제목 낱말이 다 나온 뒤에 설명이 나오도록 설명의 시작 시간을 미룹니다.
  const bodyDelay = 150 + words.length * WORD_DELAY_MS;

  return (
    <div className={`space-y-3 ${className}`}>
      {eyebrow && (
        <Reveal intro>
          <p className="text-sm font-semibold text-ocean-ink/80">{eyebrow}</p>
        </Reveal>
      )}
      {level === 1 ? (
        <h1 className={TITLE[1]} aria-label={title}>
          {words.map((word, i) => (
            // 낱말 사이 공백은 span 밖에 둬야 좁은 화면에서 낱말 단위로 줄이 바뀝니다.
            <Fragment key={i}>
              <span
                aria-hidden
                style={{ animationDelay: `${100 + i * WORD_DELAY_MS}ms` }}
                className="inline-block motion-safe:animate-intro"
              >
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </h1>
      ) : (
        <WordReveal text={title} className={TITLE[2]} />
      )}
      {body && (
        <Reveal intro delay={bodyDelay}>
          <p className="max-w-xl whitespace-pre-line text-ocean-ink/85 md:text-lg">{body}</p>
        </Reveal>
      )}
    </div>
  );
}
