// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "제주 한 바퀴",
  tagline: "AI와 함께 짜는 나만의 제주 여행",
  description:
    "날씨와 취향에 맞는 제주 관광지를 찾고, AI가 일자별 여행 일정을 짜 드려요.",
  greeting: "어디로 한 바퀴 돌까요?",
};

// 기업 주제 화면 맨 위에 늘 보이는 표시. 서버(brief.notice)가 같은 글을 주지만, 서버를 못 불러와도 보여야 해서 여기에도 둡니다.
export const LEARNING_NOTICE = "학습용 결과물입니다. 공식 안내가 아닙니다.";

// 상단 메뉴·하단 탭에서 함께 쓰는 메뉴 목록
export const NAV_ITEMS = [
  { href: "/", label: "홈", icon: "home" },
  { href: "/explore", label: "탐색", icon: "compass" },
  { href: "/planner", label: "AI 플래너", icon: "sparkles" },
  { href: "/topics", label: "기업 주제", icon: "building" },
  { href: "/my", label: "내 여행", icon: "heart" },
] as const;

// 관리자(/me 의 is_admin)에게만 메뉴 끝에 더해 보이는 항목. 숨기는 것은 편의일 뿐, 막는 일은 서버가 합니다.
export const ADMIN_NAV_ITEM = { href: "/admin", label: "관리자", icon: "shield" } as const;
export const CHAT = {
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
