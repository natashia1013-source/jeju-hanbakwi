"use client";

// 사진이 들어갈 자리. 사진을 받기 전까지 단색 빈 화면과 작은 이름표("사진 자리 · 장소")만 보여 줍니다.
// 사진이 생기면 이 컴포넌트 안에 <img> 를 넣으면 됩니다. 자리 크기와 모서리는 부르는 쪽 className 이 정합니다.

import { useLang } from "@/hooks/useLang";

const TONES = {
  light: "bg-line text-muted", // 밝은 바탕 위
  dark: "bg-white/10 text-white/50", // 검은 바탕 위
  brand: "bg-secondary text-white/60", // 첫 화면 큰 카드
} as const;

export function PhotoSlot({
  label,
  tone = "light",
  labelAt = "bottom",
  className = "",
}: {
  label: string;
  tone?: keyof typeof TONES;
  /** 이름표 위치. 위에 글이 겹쳐 놓이는 큰 카드는 "top" */
  labelAt?: "top" | "bottom";
  className?: string;
}) {
  const slot = useLang().t.photoSlot; // "사진 자리" (고른 언어)
  const align = labelAt === "top" ? "items-start justify-end" : "items-end";
  return (
    // 위치(position)는 부르는 쪽이 정하도록 비워 둡니다(absolute inset-0 으로 배경처럼 깔 때가 있음).
    <div role="img" aria-label={`${slot}: ${label}`} className={`flex p-4 ${align} ${TONES[tone]} ${className}`}>
      <span className="text-xs font-medium">{slot} · {label}</span>
    </div>
  );
}
