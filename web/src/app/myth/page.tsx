// 제주 신화 여행 패키지 소개 화면(/myth).
// 토스 첫 화면 구성 분석 문서에서 함께 고른 내용을 반영했습니다:
//   A 고정 첫 화면 → B 패키지(글 스크롤 + 고정 휴대폰) → C 가운데 큰 문장(낱말이 밝아짐, 바탕이 검정으로)
//   → E 제주의 신들(어두운 긴 고정 구역) → 신화·전설 20개 사진 카드(종류 칩으로 거르기) → D 장소 카드 줄(가로로 흐름) → 여행 흐름 → 음력 2월 한정
//   → F 마무리(첫 문장을 다시 말함) + 바닥글
// 구역마다 바탕색(흰색 · 모래색 · 검정)을 번갈아 쓰고, 강조색(주황)은 가격과 패키지 버튼에만 씁니다.
// 넓은 화면에서만 고정 구역을 쓰고, 좁은 화면에서는 내용을 차례대로 쌓습니다.
// 사진은 받기 전까지 단색 "사진 자리"(PhotoSlot)로 둡니다.
// 이야기·패키지·신 데이터는 서버에서 받아 옵니다. 본문은 브라우저에서 돌아야 해서 MythContent 로 나눴습니다.
import type { Metadata } from "next";
import { MythContent } from "@/components/myth/MythContent";

export const metadata: Metadata = { title: "제주 신화 여행" };

export default function MythPage() {
  return <MythContent />;
}
