import type { Metadata } from "next";
import { MyPageContent } from "@/components/MyPageContent";

export const metadata: Metadata = {
  title: "마이페이지",
  description: "찜한 제주 설화를 위치와 주제별로 모아 보고, AI 가이드에서 맞춤 여행 코스를 추천받으세요.",
};

export default function MyPage() {
  return <MyPageContent />;
}
