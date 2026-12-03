import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "제주 설화",
  description: "제주 관광지에 얽힌 신화·전설 카드와, 이야기 거점을 동선으로 묶은 패키지 코스입니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
