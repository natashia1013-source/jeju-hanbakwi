import type { Metadata } from "next";

// 화면 파일(page.tsx)이 "use client" 라서, 제목·설명은 이 layout 에서 지정합니다.
export const metadata: Metadata = {
  title: "홈",
  description: "검색어와 테마로 제주 관광지를 찾아보세요.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // 폭 제한은 화면마다 정합니다(app/layout.tsx 참고). 탐색·상세는 가운데 정렬된 기본 폭을 씁니다.
  return (
    <div className="island-explore bg-island-sky">
      <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 md:pt-16 lg:px-12">{children}</div>
    </div>
  );
}
