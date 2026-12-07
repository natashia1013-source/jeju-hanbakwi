// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
// 다른 언어의 문구는 lib/i18n.ts 에 있습니다(한국어는 이 파일 값을 그대로 가져갑니다).
export const BRAND = {
  name: "제주섬 설화 이야기",
  tagline: "나만의 제주 여행 길잡이",
  description:
    "취향에 맞는 제주 관광지를 찾아볼 수 있어요.",
  greeting: "어디로 한 바퀴 돌까요?",
};

/** 머리말 왼쪽 서비스 이름을 누르면 가는 곳(홈). 메뉴에 홈이 없어서 이름이 홈으로 가는 길입니다.
 * 첫 주소 "/" 는 신화 여행(/myth)으로 넘어가므로(next.config.ts), 홈은 /home 에 있습니다. */
export const BRAND_HREF = "/home";
export const MYTH_SMASH_TITLE = "탐색";
export const MYTH_ADMIN = { title: "설화 관리", button: "관리 모드", href: "/admin/myth" } as const;
export const MYTH_AI = {
  title: "AI 설화 어시스턴트",
  preview: "AI 변경 예정 미리보기",
  working: "AI가 데이터를 정리하고 있습니다…",
  prompts: [
    { label: "새 항목 추가", text: "새 설화를 추가해 줘. 제목은 [설화 이름], 권역은 [권역], 낱말은 [낱말]로 넣어 줘." },
    { label: "중복 정리", text: "같은 설화인 중복 항목을 합치고, 종류별로 분류해서 제목 가나다순으로 정렬해 줘." },
    { label: "요약문 통일", text: "[설화 이름]의 요약을 초등학생도 이해하기 쉽게 두 문장으로 고쳐 줘." },
  ],
} as const;

// 머리말 가운데 메뉴. 화면을 더하면 여기에 한 줄 추가하고, 이름은 i18n.ts 의 nav 에 언어별로 적습니다.
export const NAV_ITEMS = [
  { href: "/explore", key: "explore" },
  { href: "/myth", key: "myth" },
  { href: "/myth-smash", key: "smash" },
  { href: "/mypage", key: "mypage" },
] as const;

export const CHAT = {
  nav: "AI 가이드",
  name: "제주신화 가이드",
  description: "제주 설화에서 시작해 관광지, 학습용 패키지, 나만의 여행 일정을 찾아보세요.",
  prompts: ["설문대할망은 누구예요?", "학습용 패키지를 비교해 줘", "가족 4명이 2일 동안 갈 신화 여행을 짜 줘"],
  history: "대화 기록",
  you: "나",
  freePlan: "AI 자유 일정",
  waiting: "제주 여행 자료를 확인하고 있어요…",
  question: "여행 질문",
  send: "보내기",
  key: "내 Gemini API 키",
  invalidKey: "Gemini API 키 형식을 확인해 주세요.",
  loginLoading: "로그인 상태를 확인하고 있어요…",
  loginHint: "구글로 로그인하면 질문을 3회 무료로 보낼 수 있어요.",
  loginUnavailable: "로그인 연결을 확인한 뒤 챗봇을 이용해 주세요.",
  login: "구글로 로그인",
  source: "신화 출처 보기",
  details: "상세 보기",
  kinds: { myth: "제주신화", spot: "관광지", package: "학습용 패키지" },
  day: (day: number) => `${day}일차`,
  noSpots: "등록된 관광지가 없어요.",
  noPackage: "등록된 패키지를 찾을 수 없어요.",
  price: "가격 미등록",
  back: "제주신화 가이드로 돌아가기",
} as const;
