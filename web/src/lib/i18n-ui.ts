// 화면 공통(헤더·푸터·찜), 신화 여행 코스 빌더, 탐색(/myth-smash), 마이페이지, AI 가이드의 5개 국어 UI 문구
import { CHAT, MYTH_ADMIN } from "./brand";
import type { Lang } from "./i18n";
import { PRIVACY_CONSENT_SUMMARY } from "./privacy";

export type UiCopy = {
  header: {
    navAria: string;
    aiGuide: string;
    adminMode: string;
    adminTitle: string;
    privacyPolicy: string;
  };
  common: {
    all: string;
    bookmarkSave: string;
    bookmarkSaved: string;
    bookmarkSaveLong: string;
    bookmarkRemove: string;
    sourcePrefix: string;
    spots: (n: number) => string;
    stories: (n: number) => string;
    companions: Record<string, string>;
    chapters: Record<string, string>;
    timeSlots: Record<string, string>;
    mythThemes: Record<string, string>;
  };
  mythBuilder: {
    introBody: string;
    step1Eyebrow: string;
    step1Title: string;
    step1Hint: string;
    heroPrefix: string;
    selectedCourse: string;
    pickCourse: string;
    step2Title: string;
    arcFlow: string;
    tripTitleLabel: string;
    tripTitlePlaceholder: string;
    periodLabel: string;
    companionLabel: string;
    courseHeroPrefix: string;
    dayWithStops: (day: number, count: number) => string;
    autoFillButton: (region: string) => string;
    emptyDayHint: (day: number) => string;
    viewpointPrefix: string;
    paletteTitle: (day: number) => string;
    palettePlaceholder: string;
    addPlace: string;
    addAgain: string;
    defaultTripTitle: string;
    phoneStopsSummary: (n: number) => string;
    phoneEmptyDay: string;
    saveCourse: string;
    copyCourse: string;
    experienceInExplore: string;
    savedCoursesTitle: (n: number) => string;
    fbLoaded: (title: string) => string;
    fbAdded: (day: number, place: string) => string;
    fbAutoFilled: (region: string, period: string) => string;
    fbSaved: (title: string) => string;
    fbCopied: string;
    fbCopyFailed: string;
  };
  smash: {
    eyebrow: string;
    description: string;
    nextBadge: (threshold: number, remaining: number) => string;
    masterComplete: string;
    badgeShelfTitle: string;
    badgeShelfHint: string;
    masterTitle: string;
    badgeEarned: string;
    badgeRemaining: (n: number) => string;
    loadingStories: string;
    featuredTitle: string;
    featuredSub: string;
    clearedBadge: string;
    unplayedBadge: string;
    creativeTag: string;
    replayBtn: string;
    enterStageBtn: string;
    loreBtn: string;
    filterAll: string;
    filterUnplayed: string;
    filterCleared: string;
    searchLabel: string;
    searchPlaceholder: string;
    emptyTitle: string;
    emptyHint: string;
    protectedTag: string;
    archiveTag: string;
    creativeStageTag: string;
    storyboardTitle: string;
    storyboardComposition: string;
    recordedTag: string;
    endingPreviewTag: string;
    openArchiveBtn: string;
    playStageBtn: string;
    collapseStoryBtn: string;
    expandStoryBtn: string;
    mapNorth: string;
    mapPinCount: (n: number) => string;
    mapPlay: string;
    mapCleared: string;
    mapArchive: string;
    hofEyebrow: string;
    hofTitle: string;
    hofDesc: string;
    hofTopFavorites: string;
    hofMyTitleHeading: string;
    hofPreviewHeading: string;
    hofCanRegister: string;
    hofRemaining: (n: number) => string;
    hofPreviewLabel: string;
    hofSelectPlace: string;
    hofNicknameLabel: string;
    hofNicknamePlaceholder: string;
    hofMessageLabel: string;
    hofMessagePlaceholderMaster: string;
    hofMessagePlaceholderLocked: string;
    hofSubmitUpdate: string;
    hofSubmitNew: string;
    hofSubmitLocked: (cleared: number, total: number) => string;
    hofFeedTitle: (n: number) => string;
    hofFeedHint: string;
    hofMyBadge: string;
    hofSampleBadge: string;
    hofFavPrefix: string;
    hofErrNickname: string;
    hofErrMessage: string;
    hofSavedNotice: (title: string) => string;
    canvasNextStage: (name: string) => string;
    canvasJejuMap: string;
    canvasCreativeControl: string;
    canvasArchiveRecord: string;
    canvasRecordedScene: string;
    canvasProtectedStaging: string;
  };
  mypage: {
    subtitle: string;
    statBookmarks: string;
    statCleared: string;
    statSavedCourses: string;
    bookmarksHeading: (n: number) => string;
    bookmarksDesc: string;
    tabRegion: string;
    tabTheme: string;
    allBookmarksAiCta: string;
    emptyTitle: string;
    emptyBody: string;
    browseHomeCta: string;
    browseExploreCta: string;
    groupAiCta: (label: string) => string;
    viewInExplore: string;
    savedCoursesHeading: (n: number) => string;
    moreCoursesLink: string;
    savedCoursesEmpty: string;
    badgesHeading: (n: number) => string;
    collectBadgesLink: string;
    badgesEmpty: string;
    loginBannerTitle: string;
    loginBannerBody: string;
    loggedInAs: (name: string) => string;
    logoutBtn: string;
    loginGuideLink: string;
    aiCourseBadge: string;
    courseDetailsOpen: string;
    editCourseBtn: string;
    saveChangesBtn: string;
    cancelEditBtn: string;
    addStopPlaceholder: string;
    addStopBtn: string;
    listenTourBtn: string;
    tourModalTitle: string;
    tourPrevBtn: string;
    tourNextBtn: string;
    tourSpeakStart: string;
    tourSpeakStop: string;
    tourCloseBtn: string;
    tourStepCount: (current: number, total: number) => string;
    tourGuideNoteLabel: string;
    tourStoryLabel: string;
    tourEmptyStops: string;
  };
  guide: {
    name: string;
    description: string;
    prompts: readonly string[];
    history: string;
    you: string;
    freePlan: string;
    waiting: string;
    question: string;
    send: string;
    key: string;
    loginLoading: string;
    loginHint: string;
    loginUnavailable: string;
    login: string;
    source: string;
    details: string;
    kinds: { myth: string; spot: string; package: string };
    day: (n: number) => string;
    noSpots: string;
    bmEmptyHint: string;
    bmViewMypage: string;
    bmCardTitle: (n: number) => string;
    bmByRegion: string;
    bmByTheme: string;
    bmManageMypage: string;
    bmFillPrompt: string;
    bmCopyPrompt: string;
    bmCopiedPrompt: string;
    saveAiCourse: string;
    savedAiCourse: string;
    viewSavedInMypage: string;
    consentTitle: string;
    consentItemsLabel: string;
    consentItems: string;
    consentPurposeLabel: string;
    consentPurpose: string;
    consentRetentionLabel: string;
    consentRetention: string;
    consentRefusal: string;
    consentPolicyLink: string;
    consentCheckbox: string;
    consentRequiredHint: string;
  };
};

const ko: UiCopy = {
  header: {
    navAria: "주 메뉴",
    aiGuide: CHAT.nav,
    adminMode: MYTH_ADMIN.button,
    adminTitle: MYTH_ADMIN.title,
    privacyPolicy: "개인정보 처리방침",
  },
  common: {
    all: "전체",
    bookmarkSave: "찜",
    bookmarkSaved: "찜함",
    bookmarkSaveLong: "설화 찜하기",
    bookmarkRemove: "찜 해제",
    sourcePrefix: "출처",
    spots: (n) => `${n}곳`,
    stories: (n) => `${n}편`,
    companions: {},
    chapters: {},
    timeSlots: {},
    mythThemes: {},
  },
  mythBuilder: {
    introBody:
      "하나의 신화 이야기 흐름을 따라 제주를 걷는 코스를 추천받고, 63곳의 설화 장소를 더해 뜻깊은 나만의 여행 코스를 완성해 보세요.",
    step1Eyebrow: "STEP 01 · 이야기로 고르는 추천 신화 코스",
    step1Title: "어떤 설화의 흐름을 따라 제주를 걸어 볼까요?",
    step1Hint: "스크롤을 내리면 설화 코스가 가로로 펼쳐집니다 · 고르면 오른쪽 핸드폰 일정표에 담겨요",
    heroPrefix: "주인공",
    selectedCourse: "지금 짜고 있는 이야기",
    pickCourse: "이 이야기 따라 코스 짜기",
    step2Title: "STEP 02 · 나만의 신화 여정 다듬기",
    arcFlow: "서막 → 전개 → 절정 → 여운",
    tripTitleLabel: "나의 신화 여행 제목",
    tripTitlePlaceholder: "예: 설문대할망의 발자취를 걷는 2박 3일",
    periodLabel: "여행 기간",
    companionLabel: "함께 걷는 이",
    courseHeroPrefix: "이 코스의 주인공",
    dayWithStops: (day, count) => `${day}일차 (${count}곳)`,
    autoFillButton: (region) => `${region} 이야기 코스 자동 추천`,
    emptyDayHint: (day) => `아래 63곳 설화 장소에서 ${day}일차에 만날 이야기를 담아 보세요.`,
    viewpointPrefix: "현장에서 바라볼 포인트",
    paletteTitle: (day) => `설화가 깃든 장소 더 담기 → ${day}일차`,
    palettePlaceholder: "장소나 설화 키워드로 찾아 코스에 담기 (예: 용두암, 영실, 비양도, 폭포)…",
    addPlace: "담기",
    addAgain: "또 담기",
    defaultTripTitle: "나만의 제주 신화 여정",
    phoneStopsSummary: (n) => `총 ${n}곳의 이야기가 이어집니다`,
    phoneEmptyDay: "아직 담긴 장소가 없어요.",
    saveCourse: "코스 저장",
    copyCourse: "이야기 복사",
    experienceInExplore: "탐색에서 코스 설화 체험하기",
    savedCoursesTitle: (n) => `저장한 내 신화 코스 (${n})`,
    fbLoaded: (title) => `「${title}」 이야기 코스를 불러왔어요. 원하는 장소를 더해 나만의 여정으로 완성해 보세요!`,
    fbAdded: (day, place) => `${day}일차 이야기에 「${place}」을(를) 담았어요.`,
    fbAutoFilled: (region, period) => `${region} 설화로 ${period} 이야기 코스를 엮어 드렸어요.`,
    fbSaved: (title) => `「${title}」 코스를 저장했어요! 핸드폰 화면 아래에서 언제든 다시 꺼내 볼 수 있어요.`,
    fbCopied: "완성된 신화 이야기 코스를 클립보드에 복사했어요!",
    fbCopyFailed: "코스 복사에 실패했어요. 브라우저 권한을 확인해 주세요.",
  },
  smash: {
    eyebrow: "제주 63곳 밤바다 인터랙티브 설화 아카이브",
    description:
      "제주 전역 63곳에 깃든 설화를 캔버스에서 직접 조작해 깨우고, 마음에 드는 설화는 북마크로 찜해 마이페이지와 AI 가이드에서 여행 코스로 이어 보세요.",
    nextBadge: (threshold, remaining) => `다음 배지(${threshold}곳)까지 ${remaining}곳`,
    masterComplete: "전 설화 완주 · 마스터 등급",
    badgeShelfTitle: "도감 수집 보상 배지",
    badgeShelfHint: "10곳마다 배지 획득 · 63곳 모두 수집 시",
    masterTitle: "제주 설화 마스터",
    badgeEarned: "획득 완료",
    badgeRemaining: (n) => `${n}곳 남음`,
    loadingStories: "설화 원문과 출처 데이터를 불러오는 중이에요…",
    featuredTitle: "추천 대표 무대 · 3곳",
    featuredSub: "전체 62곳 플레이 + 해설 전용 1곳",
    clearedBadge: "★ 수집",
    unplayedBadge: "미탐험",
    creativeTag: "[창작]",
    replayBtn: "다시 플레이",
    enterStageBtn: "무대 입장",
    loreBtn: "고증 보기",
    filterAll: "전체",
    filterUnplayed: "미탐험",
    filterCleared: "수집 완료",
    searchLabel: "63곳 설화 장소 탐색",
    searchPlaceholder: "용두암, 영실, 비양도, 산방산, 정방폭포, 마라도…",
    emptyTitle: "조건에 맞는 장소가 없어요.",
    emptyHint: "검색어나 권역·수집 필터를 바꿔 보세요.",
    protectedTag: "보호 순화",
    archiveTag: "[해설 전용 아카이브]",
    creativeStageTag: "[창작 무대]",
    storyboardTitle: "장면 지시서",
    storyboardComposition: "구도",
    recordedTag: "[채록]",
    endingPreviewTag: "[채록 결말 미리보기]",
    openArchiveBtn: "해설 무대 열기",
    playStageBtn: "무대 플레이",
    collapseStoryBtn: "원문 접기",
    expandStoryBtn: "채록 원문 보기",
    mapNorth: "북 ↑",
    mapPinCount: (n) => `${n}곳 별빛 핀`,
    mapPlay: "플레이",
    mapCleared: "수집 완료",
    mapArchive: "해설 전용",
    hofEyebrow: "63곳 완주 · 마스터 전용 라운지",
    hofTitle: "제주 설화 마스터 명예의 전당",
    hofDesc: "마스터들이 가장 마음에 든 설화를 나누고, 선택한 설화에 따라 고유 호칭을 수여받는 공간입니다.",
    hofTopFavorites: "마스터 최애 설화:",
    hofMyTitleHeading: "내 마스터 호칭 & 설화 공유",
    hofPreviewHeading: "마스터 전용 호칭 미리보기",
    hofCanRegister: "등재 가능",
    hofRemaining: (n) => `${n}곳 남음`,
    hofPreviewLabel: "선택 설화 수여 호칭",
    hofSelectPlace: "가장 마음에 든 설화 고르기",
    hofNicknameLabel: "마스터 닉네임 (2~16자)",
    hofNicknamePlaceholder: "예: 한라바람",
    hofMessageLabel: "마음에 든 이유 한 줄 공유 (5~120자)",
    hofMessagePlaceholderMaster: "이 설화가 가장 기억에 남았던 순간을 남겨 주세요.",
    hofMessagePlaceholderLocked: "63곳을 모두 수집해 제주 설화 마스터가 되면 감상을 공유할 수 있어요.",
    hofSubmitUpdate: "내 호칭 · 최애 설화 업데이트",
    hofSubmitNew: "호칭 받고 명예의 전당 등재하기",
    hofSubmitLocked: (c, total) => `63곳 완주 시 등재 해금 (${c}/${total}곳)`,
    hofFeedTitle: (n) => `마스터들의 설화 이야기 (${n})`,
    hofFeedHint: "설화 배지를 누르면 지도에서 바로 열립니다",
    hofMyBadge: "내 호칭",
    hofSampleBadge: "예시 마스터",
    hofFavPrefix: "최애 설화",
    hofErrNickname: "닉네임을 2글자 이상 입력해 주세요.",
    hofErrMessage: "가장 마음에 든 이유를 5글자 이상 남겨 주세요.",
    hofSavedNotice: (title) => `「${title}」 호칭으로 명예의 전당에 등재되었습니다!`,
    canvasNextStage: (name) => `다음 무대 · ${name}`,
    canvasJejuMap: "제주 지도",
    canvasCreativeControl: "[창작 조작]",
    canvasArchiveRecord: "[해설 기록]",
    canvasRecordedScene: "[채록 장면]",
    canvasProtectedStaging: "상징·보호 연출",
  },
  mypage: {
    subtitle: "찜해 둔 관심 설화를 위치와 내용별로 모아 보고, AI 가이드에서 나만의 설화 여행 코스를 추천받으세요.",
    statBookmarks: "찜한 설화",
    statCleared: "탐색 도감",
    statSavedCourses: "저장 코스",
    bookmarksHeading: (n) => `내가 찜한 설화 (${n})`,
    bookmarksDesc: "위치(권역)나 관련 설화 주제로 분류해 보고, 마음에 드는 묶음으로 바로 여행 코스를 추천받으세요.",
    tabRegion: "위치별 분류",
    tabTheme: "설화 내용별 분류",
    allBookmarksAiCta: "찜한 전체 설화로 AI 코스 추천받기",
    emptyTitle: "아직 찜해 둔 설화가 없어요",
    emptyBody: "홈이나 탐색, 신화 여행에서 마음에 드는 설화 카드의 찜 버튼을 누르면 이곳에 위치와 주제별로 자동 정리됩니다.",
    browseHomeCta: "홈에서 설화 둘러보기",
    browseExploreCta: "탐색에서 63곳 체험하기",
    groupAiCta: (label) => `「${label}」 설화로 AI 코스 추천`,
    viewInExplore: "탐색에서 보기",
    savedCoursesHeading: (n) => `저장한 신화 여행 코스 (${n})`,
    moreCoursesLink: "코스 더 짜기 →",
    savedCoursesEmpty: "신화 여행 화면에서 나만의 이야기 코스를 저장하면 여기에서 다시 볼 수 있어요.",
    badgesHeading: (n) => `획득한 보상 배지 (${n})`,
    collectBadgesLink: "도감 모으기 →",
    badgesEmpty: "탐색에서 설화 10곳을 수집할 때마다 보상 배지가 열리고, 63곳을 모두 모으면 「제주 설화 마스터」가 됩니다.",
    loginBannerTitle: "로그인이 필요해요",
    loginBannerBody: "구글 계정으로 로그인하면 찜한 설화를 바탕으로 AI 가이드에서 맞춤 여행 코스를 바로 추천받을 수 있어요.",
    loggedInAs: (name) => `${name}님으로 로그인됨`,
    logoutBtn: "로그아웃",
    loginGuideLink: "AI 가이드로 이동 →",
    aiCourseBadge: "AI 추천",
    courseDetailsOpen: "일정 펼쳐 보기",
    editCourseBtn: "코스 수정",
    saveChangesBtn: "수정 저장",
    cancelEditBtn: "취소",
    addStopPlaceholder: "추가할 설화 장소 선택…",
    addStopBtn: "장소 추가",
    listenTourBtn: "이 코스대로 설명듣기",
    tourModalTitle: "신화 코스 설화 가이드",
    tourPrevBtn: "이전 설화",
    tourNextBtn: "다음 설화",
    tourSpeakStart: "음성으로 듣기",
    tourSpeakStop: "음성 멈추기",
    tourCloseBtn: "닫기",
    tourStepCount: (cur, total) => `${cur} / ${total} 코스`,
    tourGuideNoteLabel: "설화 핵심 요약",
    tourStoryLabel: "이 장소에 전해지는 설화 이야기",
    tourEmptyStops: "이 코스에 담긴 장소가 없어요. 코스 수정에서 장소를 추가해 보세요.",
  },
  guide: {
    name: CHAT.name,
    description: CHAT.description,
    prompts: CHAT.prompts,
    history: CHAT.history,
    you: CHAT.you,
    freePlan: CHAT.freePlan,
    waiting: CHAT.waiting,
    question: CHAT.question,
    send: CHAT.send,
    key: CHAT.key,
    loginLoading: CHAT.loginLoading,
    loginHint: CHAT.loginHint,
    loginUnavailable: CHAT.loginUnavailable,
    login: CHAT.login,
    source: CHAT.source,
    details: CHAT.details,
    kinds: CHAT.kinds,
    day: CHAT.day,
    noSpots: CHAT.noSpots,
    bmEmptyHint: "설화를 북마크로 찜해 두면 AI 가이드에서 찜한 설화 기반 맞춤 코스를 바로 추천받을 수 있어요.",
    bmViewMypage: "마이페이지 보기",
    bmCardTitle: (n) => `찜한 설화로 코스 추천받기 (${n}편)`,
    bmByRegion: "위치별",
    bmByTheme: "내용별",
    bmManageMypage: "마이페이지에서 찜 목록 정리",
    bmFillPrompt: "이 찜한 설화로 질문 채우기",
    bmCopyPrompt: "추천 질문 복사",
    bmCopiedPrompt: "질문 복사됨 (로그인 후 붙여넣기)",
    saveAiCourse: "마이페이지에 코스 저장",
    savedAiCourse: "마이페이지에 저장됨",
    viewSavedInMypage: "마이페이지에서 보기 →",
    consentTitle: PRIVACY_CONSENT_SUMMARY.title,
    consentItemsLabel: "수집 항목",
    consentItems: PRIVACY_CONSENT_SUMMARY.items,
    consentPurposeLabel: "이용 목적",
    consentPurpose: PRIVACY_CONSENT_SUMMARY.purpose,
    consentRetentionLabel: "보유 기간",
    consentRetention: PRIVACY_CONSENT_SUMMARY.retention,
    consentRefusal: PRIVACY_CONSENT_SUMMARY.refusal,
    consentPolicyLink: PRIVACY_CONSENT_SUMMARY.policyLinkLabel,
    consentCheckbox: PRIVACY_CONSENT_SUMMARY.checkboxLabel,
    consentRequiredHint: PRIVACY_CONSENT_SUMMARY.requiredHint,
  },
};

const en: UiCopy = {
  header: {
    navAria: "Main menu",
    aiGuide: "AI Guide",
    adminMode: "Admin",
    adminTitle: "Manage myths",
    privacyPolicy: "Privacy Policy",
  },
  common: {
    all: "All",
    bookmarkSave: "Save",
    bookmarkSaved: "Saved",
    bookmarkSaveLong: "Save story",
    bookmarkRemove: "Remove",
    sourcePrefix: "Source",
    spots: (n) => `${n} stops`,
    stories: (n) => `${n} stories`,
    companions: { 혼자: "Solo", "가족·아이와": "Family & Kids", 연인: "Couple", 친구: "Friends", 부모님: "With Parents" },
    chapters: { 서막: "Prologue", 전개: "Rising", 절정: "Climax", 여운: "Epilogue" },
    timeSlots: { 오전: "Morning", 점심: "Lunch", 오후: "Afternoon", 노을: "Sunset", 밤: "Night" },
    mythThemes: {
      "창세·거인": "Creation & Giants",
      "신당·본풀이": "Shrines & Bonpuri",
      "바다·바람": "Sea & Wind",
      "산·오름·폭포": "Hallasan, Oreum & Falls",
      "마을·인물 전설": "Village & Folk Legends",
    },
  },
  mythBuilder: {
    introBody:
      "Follow a Jeju myth from start to finish and add stops from 63 folktale places to craft your own meaningful story itinerary.",
    step1Eyebrow: "STEP 01 · RECOMMENDED MYTH COURSES",
    step1Title: "Which folktale journey will you walk in Jeju?",
    step1Hint: "Scroll down to glide through courses horizontally · Pick one to preview on the phone itinerary",
    heroPrefix: "Hero",
    selectedCourse: "Currently editing",
    pickCourse: "Build along this story",
    step2Title: "STEP 02 · Craft Your Myth Itinerary",
    arcFlow: "Prologue → Rising → Climax → Epilogue",
    tripTitleLabel: "Your Myth Trip Title",
    tripTitlePlaceholder: "e.g., 3 Days Following Seolmundae Halmang",
    periodLabel: "Duration",
    companionLabel: "Companion",
    courseHeroPrefix: "Story Protagonist",
    dayWithStops: (day, count) => `Day ${day} (${count})`,
    autoFillButton: (region) => `Auto-build ${region} story route`,
    emptyDayHint: (day) => `Pick places from the 63 folktale spots below to add to Day ${day}.`,
    viewpointPrefix: "What to look for on site",
    paletteTitle: (day) => `Add myth places → Day ${day}`,
    palettePlaceholder: "Search by place or myth keyword (e.g., Yongduam, Yeongsil, Biyangdo)…",
    addPlace: "Add",
    addAgain: "Add again",
    defaultTripTitle: "My Jeju Myth Journey",
    phoneStopsSummary: (n) => `${n} story stops connected`,
    phoneEmptyDay: "No stops added yet.",
    saveCourse: "Save course",
    copyCourse: "Copy story",
    experienceInExplore: "Experience stories in Explore",
    savedCoursesTitle: (n) => `My Saved Myth Courses (${n})`,
    fbLoaded: (title) => `Loaded "${title}". Add your favorite myth spots to personalize it!`,
    fbAdded: (day, place) => `Added "${place}" to Day ${day}.`,
    fbAutoFilled: (region, period) => `Created a ${period} myth route for ${region}.`,
    fbSaved: (title) => `Saved "${title}"! You can reopen it anytime below the phone preview.`,
    fbCopied: "Copied your myth itinerary to the clipboard!",
    fbCopyFailed: "Could not copy. Please check clipboard permissions.",
  },
  smash: {
    eyebrow: "JEJU 63 NIGHT-SEA INTERACTIVE FOLKTALE ARCHIVE",
    description:
      "Awaken 63 folktales across Jeju directly on the interactive canvas, bookmark your favorites, and turn them into custom trips in My Page & AI Guide.",
    nextBadge: (threshold, remaining) => `${remaining} left to next badge (${threshold})`,
    masterComplete: "All 63 collected · Master Rank",
    badgeShelfTitle: "Collection Reward Badges",
    badgeShelfHint: "Earn a badge every 10 places · Collect all 63 for",
    masterTitle: "Jeju Folktale Master",
    badgeEarned: "Unlocked",
    badgeRemaining: (n) => `${n} left`,
    loadingStories: "Loading folktale texts and sources…",
    featuredTitle: "Featured Stages · Top 3",
    featuredSub: "62 playable stages + 1 archive-only story",
    clearedBadge: "★ Collected",
    unplayedBadge: "Unexplored",
    creativeTag: "[Creative]",
    replayBtn: "Play again",
    enterStageBtn: "Enter stage",
    loreBtn: "View lore",
    filterAll: "All",
    filterUnplayed: "Unexplored",
    filterCleared: "Collected",
    searchLabel: "Browse 63 Folktale Places",
    searchPlaceholder: "Yongduam, Yeongsil, Biyangdo, Sanbangsan, Marado…",
    emptyTitle: "No matching places found.",
    emptyHint: "Try changing your search keyword or filters.",
    protectedTag: "Symbolic staging",
    archiveTag: "[Archive Commentary Only]",
    creativeStageTag: "[Creative Stage]",
    storyboardTitle: "Scene Direction",
    storyboardComposition: "Composition",
    recordedTag: "[Recorded]",
    endingPreviewTag: "[Recorded Ending Preview]",
    openArchiveBtn: "Open Archive Stage",
    playStageBtn: "Play Stage",
    collapseStoryBtn: "Hide full text",
    expandStoryBtn: "Read full story",
    mapNorth: "N ↑",
    mapPinCount: (n) => `${n} star pins`,
    mapPlay: "Playable",
    mapCleared: "Collected",
    mapArchive: "Archive",
    hofEyebrow: "ALL 63 COMPLETE · MASTER LOUNGE",
    hofTitle: "Jeju Folktale Master Hall of Fame",
    hofDesc: "Masters share their favorite Jeju myth and receive an honorific title inspired by that story.",
    hofTopFavorites: "Masters' Top Picks:",
    hofMyTitleHeading: "My Master Title & Story",
    hofPreviewHeading: "Master Honorific Preview",
    hofCanRegister: "Unlocked",
    hofRemaining: (n) => `${n} left`,
    hofPreviewLabel: "Awarded Honorific Title",
    hofSelectPlace: "Choose your favorite folktale",
    hofNicknameLabel: "Master Nickname (2–16 chars)",
    hofNicknamePlaceholder: "e.g., HallaWind",
    hofMessageLabel: "Share why you loved it (5–120 chars)",
    hofMessagePlaceholderMaster: "Share the moment that stayed with you from this story.",
    hofMessagePlaceholderLocked: "Collect all 63 places to become a Master and share your reflections.",
    hofSubmitUpdate: "Update my title & favorite",
    hofSubmitNew: "Claim title & join Hall of Fame",
    hofSubmitLocked: (c, total) => `Unlocks at 63/63 (${c}/${total})`,
    hofFeedTitle: (n) => `Masters' Folktale Notes (${n})`,
    hofFeedHint: "Click a place badge to jump to it on the map",
    hofMyBadge: "My Title",
    hofSampleBadge: "Sample",
    hofFavPrefix: "Favorite",
    hofErrNickname: "Please enter at least 2 characters for your nickname.",
    hofErrMessage: "Please write at least 5 characters.",
    hofSavedNotice: (title) => `Registered in the Hall of Fame as "${title}"!`,
    canvasNextStage: (name) => `Next Stage · ${name}`,
    canvasJejuMap: "Jeju Map",
    canvasCreativeControl: "[Creative Action]",
    canvasArchiveRecord: "[Archive Record]",
    canvasRecordedScene: "[Recorded Scene]",
    canvasProtectedStaging: "Symbolic Staging",
  },
  mypage: {
    subtitle: "Organize your bookmarked Jeju folktales by region or theme, and ask the AI Guide to craft a tailored trip.",
    statBookmarks: "Saved Tales",
    statCleared: "Archive Map",
    statSavedCourses: "Saved Trips",
    bookmarksHeading: (n) => `My Bookmarked Folktales (${n})`,
    bookmarksDesc: "Group your saved stories by region or myth theme and generate a custom itinerary in one click.",
    tabRegion: "By Region",
    tabTheme: "By Story Theme",
    allBookmarksAiCta: "Recommend AI route from all saved",
    emptyTitle: "No bookmarked folktales yet",
    emptyBody: "Tap the Save button on any story card in Home, Explore, or Myth Trips to collect them here automatically.",
    browseHomeCta: "Browse in Home",
    browseExploreCta: "Play 63 places in Explore",
    groupAiCta: (label) => `AI Route for "${label}"`,
    viewInExplore: "Open in Explore",
    savedCoursesHeading: (n) => `Saved Myth Courses (${n})`,
    moreCoursesLink: "Build more →",
    savedCoursesEmpty: "Save your custom itinerary on the Myth Trips page to view it here anytime.",
    badgesHeading: (n) => `Earned Reward Badges (${n})`,
    collectBadgesLink: "Collect in Explore →",
    badgesEmpty: "Earn a badge every 10 places collected in Explore, and unlock Jeju Folktale Master at 63.",
    loginBannerTitle: "Sign in to continue",
    loginBannerBody: "Sign in with Google to turn your bookmarked folktales into custom itineraries right inside AI Guide.",
    loggedInAs: (name) => `Signed in as ${name}`,
    logoutBtn: "Sign out",
    loginGuideLink: "Open AI Guide →",
    aiCourseBadge: "AI Pick",
    courseDetailsOpen: "View itinerary",
    editCourseBtn: "Edit course",
    saveChangesBtn: "Save changes",
    cancelEditBtn: "Cancel",
    addStopPlaceholder: "Choose a folktale stop to add…",
    addStopBtn: "Add stop",
    listenTourBtn: "Listen to guided tour",
    tourModalTitle: "Myth Course Guided Tour",
    tourPrevBtn: "Previous",
    tourNextBtn: "Next stop",
    tourSpeakStart: "Read aloud",
    tourSpeakStop: "Stop audio",
    tourCloseBtn: "Close",
    tourStepCount: (cur, total) => `Stop ${cur} / ${total}`,
    tourGuideNoteLabel: "Story Summary",
    tourStoryLabel: "Folktale of This Place",
    tourEmptyStops: "No stops in this course yet. Use Edit course to add places.",
  },
  guide: {
    name: "Jeju Myth AI Guide",
    description: "Start from Jeju folktales to discover spots, study packages, and custom itineraries.",
    prompts: [
      "Who is Seolmundae Halmang?",
      "Compare the myth study packages",
      "Plan a 2-day myth trip for a family of 4",
    ],
    history: "Chat history",
    you: "You",
    freePlan: "AI Custom Itinerary",
    waiting: "Looking up Jeju travel and myth records…",
    question: "Travel question",
    send: "Send",
    key: "My Gemini API Key",
    loginLoading: "Checking sign-in status…",
    loginHint: "Sign in with Google to ask up to 3 free questions.",
    loginUnavailable: "Please check your sign-in connection before using the chatbot.",
    login: "Sign in with Google",
    source: "View myth source",
    details: "Details",
    kinds: { myth: "Jeju Myth", spot: "Spot", package: "Study Package" },
    day: (n) => `Day ${n}`,
    noSpots: "No spots registered.",
    bmEmptyHint: "Bookmark folktales to get personalized route recommendations right here in AI Guide.",
    bmViewMypage: "Open My Page",
    bmCardTitle: (n) => `Recommend Route from Saved Tales (${n})`,
    bmByRegion: "By Region",
    bmByTheme: "By Theme",
    bmManageMypage: "Manage bookmarks in My Page",
    bmFillPrompt: "Fill prompt with these tales",
    bmCopyPrompt: "Copy prompt",
    bmCopiedPrompt: "Copied (paste after sign-in)",
    saveAiCourse: "Save course to My Page",
    savedAiCourse: "Saved to My Page",
    viewSavedInMypage: "View in My Page →",
    consentTitle: "Notice on Personal Information Collection & Use",
    consentItemsLabel: "Items",
    consentItems: "Google account ID (UID), email address, profile name",
    consentPurposeLabel: "Purpose",
    consentPurpose: "Google sign-in authentication and managing AI Guide free usage count",
    consentRetentionLabel: "Retention",
    consentRetention: "Until account deletion or end of demo service (max 1 year)",
    consentRefusal: "You may decline consent, but Google sign-in and AI Guide will be unavailable.",
    consentPolicyLink: "Read full Privacy Policy",
    consentCheckbox: "I agree to the collection and use of personal information above.",
    consentRequiredHint: "Please check the agreement box to sign in with Google.",
  },
};

const ja: UiCopy = {
  header: {
    navAria: "メインメニュー",
    aiGuide: "AIガイド",
    adminMode: "管理モード",
    adminTitle: "説話管理",
    privacyPolicy: "プライバシーポリシー",
  },
  common: {
    all: "すべて",
    bookmarkSave: "保存",
    bookmarkSaved: "保存済",
    bookmarkSaveLong: "説話を保存",
    bookmarkRemove: "保存解除",
    sourcePrefix: "出典",
    spots: (n) => `${n}か所`,
    stories: (n) => `${n}編`,
    companions: { 혼자: "ひとり旅", "가족·아이와": "家族・子どもと", 연인: "カップル", 친구: "友人と", 부모님: "親と" },
    chapters: { 서막: "序幕", 전개: "展開", 절정: "絶頂", 여운: "余韻" },
    timeSlots: { 오전: "午前", 점심: "昼", 오후: "午後", 노을: "夕暮れ", 밤: "夜" },
    mythThemes: {
      "창세·거인": "創世・巨人",
      "신당·본풀이": "神堂・ポンプリ",
      "바다·바람": "海・風",
      "산·오름·폭포": "山・オルム・滝",
      "마을·인물 전설": "村・人物伝説",
    },
  },
  mythBuilder: {
    introBody: "ひとつの神話の流れに沿って済州を歩くコースを選び、63か所の説話スポットを加えて自分だけの旅を作りましょう。",
    step1Eyebrow: "STEP 01 · 物語で選ぶおすすめ神話コース",
    step1Title: "どの説話の流れに沿って済州を歩きましょうか？",
    step1Hint: "下にスクロールするとコースが横に広がります · 選ぶと右のスマホ日程に反映されます",
    heroPrefix: "主人公",
    selectedCourse: "編集中の物語",
    pickCourse: "この物語でコースを作る",
    step2Title: "STEP 02 · 自分だけの神話ルートを仕上げる",
    arcFlow: "序幕 → 展開 → 絶頂 → 余韻",
    tripTitleLabel: "マイ神話旅のタイトル",
    tripTitlePlaceholder: "例：ソルムンデハルマンの足跡をたどる2泊3日",
    periodLabel: "旅行期間",
    companionLabel: "同行者",
    courseHeroPrefix: "このコースの主人公",
    dayWithStops: (day, count) => `${day}日目 (${count}か所)`,
    autoFillButton: (region) => `${region}の物語コースを自動提案`,
    emptyDayHint: (day) => `下の63か所の説話スポットから${day}日目の物語を追加してみてください。`,
    viewpointPrefix: "現地での見どころ",
    paletteTitle: (day) => `説話の場所を追加 → ${day}日目`,
    palettePlaceholder: "場所や説話のキーワードで検索（例：龍頭岩、霊室、飛揚島）…",
    addPlace: "追加",
    addAgain: "再追加",
    defaultTripTitle: "私だけの済州神話の旅",
    phoneStopsSummary: (n) => `全${n}か所の物語がつながります`,
    phoneEmptyDay: "まだ場所が追加されていません。",
    saveCourse: "コース保存",
    copyCourse: "物語をコピー",
    experienceInExplore: "探すでコースの説話を体験",
    savedCoursesTitle: (n) => `保存した神話コース (${n})`,
    fbLoaded: (title) => `「${title}」を読み込みました。好きな場所を加えて完成させましょう！`,
    fbAdded: (day, place) => `${day}日目に「${place}」を追加しました。`,
    fbAutoFilled: (region, period) => `${region}の説話で${period}コースを作成しました。`,
    fbSaved: (title) => `「${title}」を保存しました！スマホ画面の下からいつでも開けます。`,
    fbCopied: "完成した神話コースをクリップボードにコピーしました！",
    fbCopyFailed: "コピーに失敗しました。ブラウザ権限をご確認ください。",
  },
  smash: {
    eyebrow: "済州63か所・夜海インタラクティブ説話アーカイブ",
    description: "済州全土63か所の説話をキャンバス操作で呼び覚まし、お気に入りを保存してマイページやAIガイドで旅コースにつなげましょう。",
    nextBadge: (threshold, remaining) => `次のバッジ(${threshold}か所)まであと${remaining}か所`,
    masterComplete: "全説話制覇 · マスター等級",
    badgeShelfTitle: "図鑑収集リワードバッジ",
    badgeShelfHint: "10か所ごとに獲得 · 全63か所収集で",
    masterTitle: "済州説話マスター",
    badgeEarned: "獲得済み",
    badgeRemaining: (n) => `あと${n}か所`,
    loadingStories: "説話の原文と出典データを読み込み中…",
    featuredTitle: "おすすめ代表ステージ · 3か所",
    featuredSub: "全62か所プレイ + 解説専用1か所",
    clearedBadge: "★ 収集済",
    unplayedBadge: "未探索",
    creativeTag: "[創作]",
    replayBtn: "もう一度プレイ",
    enterStageBtn: "ステージ開始",
    loreBtn: "考証を見る",
    filterAll: "すべて",
    filterUnplayed: "未探索",
    filterCleared: "収集完了",
    searchLabel: "63か所の説話スポット検索",
    searchPlaceholder: "龍頭岩、霊室、飛揚島、山房山、馬羅島…",
    emptyTitle: "条件に合う場所がありません。",
    emptyHint: "キーワードやフィルターを変えてみてください。",
    protectedTag: "保護・象徴演出",
    archiveTag: "[解説専用アーカイブ]",
    creativeStageTag: "[創作ステージ]",
    storyboardTitle: "場面指示書",
    storyboardComposition: "構図",
    recordedTag: "[採録]",
    endingPreviewTag: "[採録結末プレビュー]",
    openArchiveBtn: "解説ステージを開く",
    playStageBtn: "ステージをプレイ",
    collapseStoryBtn: "原文を閉じる",
    expandStoryBtn: "採録原文を読む",
    mapNorth: "北 ↑",
    mapPinCount: (n) => `${n}か所の星ピン`,
    mapPlay: "プレイ",
    mapCleared: "収集完了",
    mapArchive: "解説専用",
    hofEyebrow: "63か所制覇 · マスター専用ラウンジ",
    hofTitle: "済州説話マスター殿堂",
    hofDesc: "マスター同士がお気に入りの説話を共有し、選んだ説話にちなんだ称号を受け取る場所です。",
    hofTopFavorites: "マスター人気説話:",
    hofMyTitleHeading: "マイ称号＆説話シェア",
    hofPreviewHeading: "マスター称号プレビュー",
    hofCanRegister: "登録可能",
    hofRemaining: (n) => `あと${n}か所`,
    hofPreviewLabel: "授与される称号",
    hofSelectPlace: "一番好きな説話を選ぶ",
    hofNicknameLabel: "マスターニックネーム（2〜16文字）",
    hofNicknamePlaceholder: "例：ハルラ風",
    hofMessageLabel: "気に入った理由をひとこと（5〜120文字）",
    hofMessagePlaceholderMaster: "この説話で一番印象に残った場面を共有してください。",
    hofMessagePlaceholderLocked: "63か所すべて収集してマスターになると感想を投稿できます。",
    hofSubmitUpdate: "称号・お気に入りを更新",
    hofSubmitNew: "称号を受け取り殿堂入り",
    hofSubmitLocked: (c, total) => `63か所制覇で解放 (${c}/${total})`,
    hofFeedTitle: (n) => `マスターたちの説話トーク (${n})`,
    hofFeedHint: "バッジを押すと地図上でその場所を開きます",
    hofMyBadge: "マイ称号",
    hofSampleBadge: "サンプル",
    hofFavPrefix: "推し説話",
    hofErrNickname: "ニックネームは2文字以上入力してください。",
    hofErrMessage: "理由は5文字以上入力してください。",
    hofSavedNotice: (title) => `「${title}」の称号で殿堂入りしました！`,
    canvasNextStage: (name) => `次のステージ · ${name}`,
    canvasJejuMap: "済州マップ",
    canvasCreativeControl: "[創作操作]",
    canvasArchiveRecord: "[解説記録]",
    canvasRecordedScene: "[採録場面]",
    canvasProtectedStaging: "象徴・保護演出",
  },
  mypage: {
    subtitle: "保存した説話を地域別・テーマ別に整理し、AIガイドでオリジナルの旅コースを提案してもらえます。",
    statBookmarks: "保存した説話",
    statCleared: "探索図鑑",
    statSavedCourses: "保存コース",
    bookmarksHeading: (n) => `保存した説話 (${n})`,
    bookmarksDesc: "地域や説話テーマごとに分けて、そのままAIガイドへコース相談ができます。",
    tabRegion: "地域別",
    tabTheme: "説話テーマ別",
    allBookmarksAiCta: "保存した全説話でAIコース相談",
    emptyTitle: "まだ保存した説話がありません",
    emptyBody: "ホーム・探す・神話の旅で気になる説話の「保存」ボタンを押すと、ここに自動で整理されます。",
    browseHomeCta: "ホームで説話を見る",
    browseExploreCta: "探すで63か所を体験",
    groupAiCta: (label) => `「${label}」でAIコース相談`,
    viewInExplore: "探すで見る",
    savedCoursesHeading: (n) => `保存した神話コース (${n})`,
    moreCoursesLink: "もっと作る →",
    savedCoursesEmpty: "神話の旅ページでコースを保存するとここに表示されます。",
    badgesHeading: (n) => `獲得したリワードバッジ (${n})`,
    collectBadgesLink: "図鑑を集める →",
    badgesEmpty: "探すで10か所集めるごとにバッジが解放され、63か所で「済州説話マスター」になります。",
    loginBannerTitle: "ログインのご案内",
    loginBannerBody: "Googleでログインすると、保存した説話をもとにAIガイドですぐに旅コースを提案してもらえます。",
    loggedInAs: (name) => `${name} でログイン中`,
    logoutBtn: "ログアウト",
    loginGuideLink: "AIガイドへ →",
    aiCourseBadge: "AI提案",
    courseDetailsOpen: "日程を開く",
    editCourseBtn: "コース編集",
    saveChangesBtn: "変更を保存",
    cancelEditBtn: "キャンセル",
    addStopPlaceholder: "追加する説話スポットを選択…",
    addStopBtn: "場所を追加",
    listenTourBtn: "このコースの解説を聞く",
    tourModalTitle: "神話コース説話ガイド",
    tourPrevBtn: "前の説話",
    tourNextBtn: "次の説話",
    tourSpeakStart: "音声で聞く",
    tourSpeakStop: "音声停止",
    tourCloseBtn: "閉じる",
    tourStepCount: (cur, total) => `${cur} / ${total} か所目`,
    tourGuideNoteLabel: "説話のあらすじ",
    tourStoryLabel: "この場所に伝わる説話",
    tourEmptyStops: "このコースにはまだ場所がありません。コース編集から追加してみてください。",
  },
  guide: {
    name: "済州神話AIガイド",
    description: "済州の説話から観光地・学習パッケージ・オリジナル日程まで提案します。",
    prompts: ["ソルムンデハルマンとは？", "学習パッケージを比較して", "家族4人で2日間の神話旅を組んで"],
    history: "会話履歴",
    you: "あなた",
    freePlan: "AIおすすめ日程",
    waiting: "済州の旅と説話資料を確認しています…",
    question: "旅の質問",
    send: "送信",
    key: "マイ Gemini API キー",
    loginLoading: "ログイン状態を確認中…",
    loginHint: "Googleでログインすると無料で3回まで質問できます。",
    loginUnavailable: "ログイン接続を確認してからチャットをご利用ください。",
    login: "Googleでログイン",
    source: "神話の出典を見る",
    details: "詳細を見る",
    kinds: { myth: "済州神話", spot: "観光地", package: "学習パッケージ" },
    day: (n) => `${n}日目`,
    noSpots: "登録された観光地がありません。",
    bmEmptyHint: "説話を保存しておくと、AIガイドで保存済みの説話をもとにコース提案を受けられます。",
    bmViewMypage: "マイページを見る",
    bmCardTitle: (n) => `保存した説話でコース相談 (${n}編)`,
    bmByRegion: "地域別",
    bmByTheme: "テーマ別",
    bmManageMypage: "マイページで保存一覧を整理",
    bmFillPrompt: "この説話で質問を入力",
    bmCopyPrompt: "質問をコピー",
    bmCopiedPrompt: "コピー済み（ログイン後に貼り付け）",
    saveAiCourse: "マイページにコース保存",
    savedAiCourse: "マイページに保存済み",
    viewSavedInMypage: "マイページで見る →",
    consentTitle: "個人情報の収集・利用に関するご案内",
    consentItemsLabel: "収集項目",
    consentItems: "Googleアカウント識別子(UID)、メールアドレス、プロフィール名",
    consentPurposeLabel: "利用目的",
    consentPurpose: "Googleログイン認証およびAIガイド無料利用回数の管理",
    consentRetentionLabel: "保有期間",
    consentRetention: "退会またはデモサービス終了まで（最長1年）",
    consentRefusal: "同意を拒否できますが、その場合はGoogleログインとAIガイドをご利用いただけません。",
    consentPolicyLink: "プライバシーポリシー全文を見る",
    consentCheckbox: "上記の個人情報の収集・利用に同意します。",
    consentRequiredHint: "Googleログインには同意チェックが必要です。",
  },
};

const zh: UiCopy = {
  header: {
    navAria: "主菜单",
    aiGuide: "AI向导",
    adminMode: "管理模式",
    adminTitle: "传说管理",
    privacyPolicy: "隐私政策",
  },
  common: {
    all: "全部",
    bookmarkSave: "收藏",
    bookmarkSaved: "已收藏",
    bookmarkSaveLong: "收藏传说",
    bookmarkRemove: "取消收藏",
    sourcePrefix: "出处",
    spots: (n) => `${n}处`,
    stories: (n) => `${n}篇`,
    companions: { 혼자: "独自出行", "가족·아이와": "亲子家庭", 연인: "情侣", 친구: "朋友", 부모님: "带父母" },
    chapters: { 서막: "序幕", 전개: "展开", 절정: "高潮", 여운: "余韵" },
    timeSlots: { 오전: "上午", 점심: "午餐", 오후: "下午", 노을: "日落", 밤: "夜晚" },
    mythThemes: {
      "창세·거인": "创世·巨人",
      "신당·본풀이": "神堂·本解",
      "바다·바람": "大海·海风",
      "산·오름·폭포": "山·火山丘·瀑布",
      "마을·인물 전설": "村落·人物传说",
    },
  },
  mythBuilder: {
    introBody: "沿着一段神话故事脉络漫步济州，并自由加入63处传说地标，打造专属你的深度故事路线。",
    step1Eyebrow: "STEP 01 · 按故事挑选推荐神话路线",
    step1Title: "想沿着哪段传说脉络漫步济州？",
    step1Hint: "向下滚动可横向浏览路线 · 选择后会在右侧手机行程中展开",
    heroPrefix: "主角",
    selectedCourse: "正在编辑的故事",
    pickCourse: "按此故事定制路线",
    step2Title: "STEP 02 · 打磨我的神话旅程",
    arcFlow: "序幕 → 展开 → 高潮 → 余韵",
    tripTitleLabel: "我的神话旅行标题",
    tripTitlePlaceholder: "例：追寻雪门台婆婆足迹3天2晚",
    periodLabel: "旅行天数",
    companionLabel: "同行伙伴",
    courseHeroPrefix: "本路线主角",
    dayWithStops: (day, count) => `第${day}天 (${count}处)`,
    autoFillButton: (region) => `自动推荐${region}故事路线`,
    emptyDayHint: (day) => `从下方63处传说地标中挑选加入第${day}天行程吧。`,
    viewpointPrefix: "现场看点",
    paletteTitle: (day) => `添加传说地标 → 第${day}天`,
    palettePlaceholder: "按地名或传说关键词搜索添加（例：龙头岩、灵室、飞扬岛）…",
    addPlace: "添加",
    addAgain: "再添加",
    defaultTripTitle: "我的济州神话之旅",
    phoneStopsSummary: (n) => `共串联${n}处故事地点`,
    phoneEmptyDay: "尚未添加地点。",
    saveCourse: "保存路线",
    copyCourse: "复制故事",
    experienceInExplore: "前往探索体验路线传说",
    savedCoursesTitle: (n) => `已保存的神话路线 (${n})`,
    fbLoaded: (title) => `已载入「${title}」故事路线，快加入喜欢的地点吧！`,
    fbAdded: (day, place) => `已将「${place}」添加到第${day}天。`,
    fbAutoFilled: (region, period) => `已用${region}传说为你生成${period}故事路线。`,
    fbSaved: (title) => `已保存「${title}」！随时可在手机预览下方重新打开。`,
    fbCopied: "已将完整神话行程复制到剪贴板！",
    fbCopyFailed: "复制失败，请检查浏览器权限。",
  },
  smash: {
    eyebrow: "济州63处夜海互动传说档案",
    description: "在画布上亲手唤醒济州全岛63处传说，收藏喜欢的故事并在“我的”与AI向导中一键生成旅行路线。",
    nextBadge: (threshold, remaining) => `距下一徽章(${threshold}处)还差${remaining}处`,
    masterComplete: "全传说收集完成 · 大师等级",
    badgeShelfTitle: "图鉴收集奖励徽章",
    badgeShelfHint: "每收集10处解锁徽章 · 集齐63处获得",
    masterTitle: "济州传说大师",
    badgeEarned: "已获得",
    badgeRemaining: (n) => `还差${n}处`,
    loadingStories: "正在加载传说原文与出处资料…",
    featuredTitle: "精选代表舞台 · 3处",
    featuredSub: "62处可游玩 + 1处解说档案",
    clearedBadge: "★ 已收集",
    unplayedBadge: "未探索",
    creativeTag: "[创作]",
    replayBtn: "再次游玩",
    enterStageBtn: "进入舞台",
    loreBtn: "查看考证",
    filterAll: "全部",
    filterUnplayed: "未探索",
    filterCleared: "已收集",
    searchLabel: "探索63处传说地标",
    searchPlaceholder: "龙头岩、灵室、飞扬岛、山房山、马罗岛…",
    emptyTitle: "没有符合条件的地点。",
    emptyHint: "请更换关键词或筛选条件。",
    protectedTag: "保护象征演绎",
    archiveTag: "[解说专用档案]",
    creativeStageTag: "[创作舞台]",
    storyboardTitle: "场景说明",
    storyboardComposition: "构图",
    recordedTag: "[采录]",
    endingPreviewTag: "[采录结局预览]",
    openArchiveBtn: "打开解说舞台",
    playStageBtn: "游玩舞台",
    collapseStoryBtn: "收起原文",
    expandStoryBtn: "阅读采录原文",
    mapNorth: "北 ↑",
    mapPinCount: (n) => `${n}处星光标记`,
    mapPlay: "游玩",
    mapCleared: "已收集",
    mapArchive: "解说专用",
    hofEyebrow: "63处全制霸 · 大师专属殿堂",
    hofTitle: "济州传说大师名人堂",
    hofDesc: "大师们分享最喜爱的济州传说，并根据所选故事获得专属荣誉称号。",
    hofTopFavorites: "大师人气传说:",
    hofMyTitleHeading: "我的称号与故事分享",
    hofPreviewHeading: "大师称号预览",
    hofCanRegister: "可登记",
    hofRemaining: (n) => `还差${n}处`,
    hofPreviewLabel: "授予荣誉称号",
    hofSelectPlace: "选择最喜欢的传说",
    hofNicknameLabel: "大师昵称（2~16字）",
    hofNicknamePlaceholder: "例：汉拿清风",
    hofMessageLabel: "分享喜欢的原因（5~120字）",
    hofMessagePlaceholderMaster: "分享这段传说最打动你的瞬间吧。",
    hofMessagePlaceholderLocked: "集齐63处成为大师后即可分享感言。",
    hofSubmitUpdate: "更新我的称号与最爱传说",
    hofSubmitNew: "领取称号并登上名人堂",
    hofSubmitLocked: (c, total) => `集齐63处解锁 (${c}/${total})`,
    hofFeedTitle: (n) => `大师们的传说故事 (${n})`,
    hofFeedHint: "点击地标徽章即可在地图中定位",
    hofMyBadge: "我的称号",
    hofSampleBadge: "示例",
    hofFavPrefix: "最爱传说",
    hofErrNickname: "昵称请至少输入2个字。",
    hofErrMessage: "原因请至少输入5个字。",
    hofSavedNotice: (title) => `已以「${title}」称号登上名人堂！`,
    canvasNextStage: (name) => `下一舞台 · ${name}`,
    canvasJejuMap: "济州地图",
    canvasCreativeControl: "[创作交互]",
    canvasArchiveRecord: "[解说记录]",
    canvasRecordedScene: "[采录场景]",
    canvasProtectedStaging: "象征保护演绎",
  },
  mypage: {
    subtitle: "按地区与故事主题整理你收藏的济州传说，并一键让AI向导为你定制旅行路线。",
    statBookmarks: "收藏传说",
    statCleared: "探索图鉴",
    statSavedCourses: "保存路线",
    bookmarksHeading: (n) => `我收藏的传说 (${n})`,
    bookmarksDesc: "按地区或故事主题分组查看，直接用喜欢的合集向AI咨询路线。",
    tabRegion: "按地区分类",
    tabTheme: "按故事内容分类",
    allBookmarksAiCta: "用全部收藏获取AI路线推荐",
    emptyTitle: "还没有收藏的传说",
    emptyBody: "在首页、探索或神话之旅点击传说卡片的「收藏」按钮，就会自动按地区与主题整理在这里。",
    browseHomeCta: "去首页浏览传说",
    browseExploreCta: "去探索体验63处",
    groupAiCta: (label) => `用「${label}」推荐AI路线`,
    viewInExplore: "在探索中查看",
    savedCoursesHeading: (n) => `已保存的神话路线 (${n})`,
    moreCoursesLink: "继续定制 →",
    savedCoursesEmpty: "在神话之旅页面保存路线后，可随时在这里查看。",
    badgesHeading: (n) => `已获奖励徽章 (${n})`,
    collectBadgesLink: "收集图鉴 →",
    badgesEmpty: "在探索每收集10处解锁一枚徽章，集齐63处成为「济州传说大师」。",
    loginBannerTitle: "请先登录",
    loginBannerBody: "使用 Google 登录后，可直接根据收藏的传说在 AI 向导中获取专属旅行路线推荐。",
    loggedInAs: (name) => `已登录：${name}`,
    logoutBtn: "退出登录",
    loginGuideLink: "前往 AI 向导 →",
    aiCourseBadge: "AI推荐",
    courseDetailsOpen: "展开行程",
    editCourseBtn: "编辑路线",
    saveChangesBtn: "保存修改",
    cancelEditBtn: "取消",
    addStopPlaceholder: "选择要添加的传说地标…",
    addStopBtn: "添加地点",
    listenTourBtn: "按路线听导览讲解",
    tourModalTitle: "神话路线传说导览",
    tourPrevBtn: "上一站",
    tourNextBtn: "下一站",
    tourSpeakStart: "语音朗读",
    tourSpeakStop: "停止语音",
    tourCloseBtn: "关闭",
    tourStepCount: (cur, total) => `第 ${cur} / ${total} 站`,
    tourGuideNoteLabel: "传说概要",
    tourStoryLabel: "流传于此地的传说故事",
    tourEmptyStops: "该路线暂无地点，请点击编辑路线添加。",
  },
  guide: {
    name: "济州神话AI向导",
    description: "从济州传说出发，为你推荐景点、学习行程包与专属自由行路线。",
    prompts: ["雪门台婆婆是谁？", "对比一下学习行程包", "为4口之家规划2天神话之旅"],
    history: "对话记录",
    you: "我",
    freePlan: "AI自由行程",
    waiting: "正在查询济州旅行与传说资料…",
    question: "旅行提问",
    send: "发送",
    key: "我的 Gemini API Key",
    loginLoading: "正在检查登录状态…",
    loginHint: "使用 Google 登录后可免费提问3次。",
    loginUnavailable: "请检查登录连接后再使用聊天功能。",
    login: "使用 Google 登录",
    source: "查看神话出处",
    details: "查看详情",
    kinds: { myth: "济州神话", spot: "景点", package: "学习行程" },
    day: (n) => `第${n}天`,
    noSpots: "暂无登记景点。",
    bmEmptyHint: "收藏感兴趣的传说后，可在此直接根据收藏列表生成AI定制路线。",
    bmViewMypage: "查看我的页面",
    bmCardTitle: (n) => `根据收藏传说推荐路线 (${n}篇)`,
    bmByRegion: "按地区",
    bmByTheme: "按主题",
    bmManageMypage: "在我的页面整理收藏",
    bmFillPrompt: "用这些收藏填入提问",
    bmCopyPrompt: "复制推荐提问",
    bmCopiedPrompt: "已复制（登录后粘贴）",
    saveAiCourse: "保存路线到我的页面",
    savedAiCourse: "已保存到我的页面",
    viewSavedInMypage: "前往我的页面查看 →",
    consentTitle: "个人信息收集与使用说明",
    consentItemsLabel: "收集项目",
    consentItems: "Google 账号标识(UID)、电子邮箱、个人资料名称",
    consentPurposeLabel: "使用目的",
    consentPurpose: "Google 登录认证及 AI 向导免费次数管理",
    consentRetentionLabel: "保留期限",
    consentRetention: "注销账号或演示服务结束为止（最长1年）",
    consentRefusal: "您有权拒绝同意，但拒绝后将无法使用 Google 登录与 AI 向导。",
    consentPolicyLink: "查看隐私政策全文",
    consentCheckbox: "我同意上述个人信息的收集与使用。",
    consentRequiredHint: "请勾选同意框后再使用 Google 登录。",
  },
};

const es: UiCopy = {
  header: {
    navAria: "Menú principal",
    aiGuide: "Guía IA",
    adminMode: "Admin",
    adminTitle: "Gestión de mitos",
    privacyPolicy: "Política de privacidad",
  },
  common: {
    all: "Todo",
    bookmarkSave: "Guardar",
    bookmarkSaved: "Guardado",
    bookmarkSaveLong: "Guardar leyenda",
    bookmarkRemove: "Quitar",
    sourcePrefix: "Fuente",
    spots: (n) => `${n} lugares`,
    stories: (n) => `${n} historias`,
    companions: { 혼자: "Solo", "가족·아이와": "Familia", 연인: "Pareja", 친구: "Amigos", 부모님: "Con padres" },
    chapters: { 서막: "Prólogo", 전개: "Desarrollo", 절정: "Clímax", 여운: "Epílogo" },
    timeSlots: { 오전: "Mañana", 점심: "Mediodía", 오후: "Tarde", 노을: "Atardecer", 밤: "Noche" },
    mythThemes: {
      "창세·거인": "Creación y gigantes",
      "신당·본풀이": "Santuarios y bonpuri",
      "바다·바람": "Mar y viento",
      "산·오름·폭포": "Montañas, oreum y cascadas",
      "마을·인물 전설": "Leyendas de pueblos",
    },
  },
  mythBuilder: {
    introBody: "Sigue el hilo de un mito de Jeju y añade paradas entre 63 lugares legendarios para diseñar tu propio itinerario.",
    step1Eyebrow: "STEP 01 · RUTAS MÍTICAS RECOMENDADAS",
    step1Title: "¿Qué historia quieres seguir por Jeju?",
    step1Hint: "Desplázate hacia abajo para deslizar las rutas · Elige una para verla en el móvil",
    heroPrefix: "Protagonista",
    selectedCourse: "Editando ahora",
    pickCourse: "Crear ruta con esta historia",
    step2Title: "STEP 02 · Personaliza tu viaje mítico",
    arcFlow: "Prólogo → Desarrollo → Clímax → Epílogo",
    tripTitleLabel: "Título de mi viaje mítico",
    tripTitlePlaceholder: "Ej.: 3 días tras las huellas de Seolmundae",
    periodLabel: "Duración",
    companionLabel: "Compañía",
    courseHeroPrefix: "Protagonista de la ruta",
    dayWithStops: (day, count) => `Día ${day} (${count})`,
    autoFillButton: (region) => `Autocompletar ruta de ${region}`,
    emptyDayHint: (day) => `Elige lugares de las 63 leyendas de abajo para el Día ${day}.`,
    viewpointPrefix: "Qué observar en el lugar",
    paletteTitle: (day) => `Añadir lugares míticos → Día ${day}`,
    palettePlaceholder: "Busca por lugar o palabra clave (Yongduam, Yeongsil, Biyangdo)…",
    addPlace: "Añadir",
    addAgain: "Añadir otra vez",
    defaultTripTitle: "Mi viaje mítico por Jeju",
    phoneStopsSummary: (n) => `${n} paradas conectadas en tu historia`,
    phoneEmptyDay: "Aún no hay lugares añadidos.",
    saveCourse: "Guardar ruta",
    copyCourse: "Copiar historia",
    experienceInExplore: "Vivir las leyendas en Explorar",
    savedCoursesTitle: (n) => `Mis rutas guardadas (${n})`,
    fbLoaded: (title) => `Se cargó "${title}". ¡Añade tus paradas favoritas!`,
    fbAdded: (day, place) => `Se añadió "${place}" al Día ${day}.`,
    fbAutoFilled: (region, period) => `Se generó una ruta de ${period} en ${region}.`,
    fbSaved: (title) => `¡"${title}" guardada! Puedes abrirla debajo del móvil.`,
    fbCopied: "¡Itinerario mítico copiado al portapapeles!",
    fbCopyFailed: "No se pudo copiar. Revisa los permisos del navegador.",
  },
  smash: {
    eyebrow: "ARCHIVO INTERACTIVO NOCTURNO · 63 LEYENDAS DE JEJU",
    description: "Despierta 63 leyendas de Jeju en el lienzo interactivo, guarda tus favoritas y conviértelas en rutas en Mi página y Guía IA.",
    nextBadge: (threshold, remaining) => `Faltan ${remaining} para la insignia (${threshold})`,
    masterComplete: "63/63 completas · Rango Maestro",
    badgeShelfTitle: "Insignias de colección",
    badgeShelfHint: "1 insignia cada 10 lugares · Completa 63 para",
    masterTitle: "Maestro de Leyendas de Jeju",
    badgeEarned: "Obtenida",
    badgeRemaining: (n) => `Faltan ${n}`,
    loadingStories: "Cargando textos y fuentes de leyendas…",
    featuredTitle: "Escenarios destacados · 3",
    featuredSub: "62 jugables + 1 archivo comentado",
    clearedBadge: "★ Completado",
    unplayedBadge: "Sin explorar",
    creativeTag: "[Creativo]",
    replayBtn: "Volver a jugar",
    enterStageBtn: "Entrar al escenario",
    loreBtn: "Ver fuentes",
    filterAll: "Todo",
    filterUnplayed: "Sin explorar",
    filterCleared: "Completados",
    searchLabel: "Explorar 63 lugares legendarios",
    searchPlaceholder: "Yongduam, Yeongsil, Biyangdo, Sanbangsan, Marado…",
    emptyTitle: "No hay lugares que coincidan.",
    emptyHint: "Prueba con otra búsqueda o filtro.",
    protectedTag: "Escena simbólica",
    archiveTag: "[Solo archivo]",
    creativeStageTag: "[Escenario creativo]",
    storyboardTitle: "Guion visual",
    storyboardComposition: "Composición",
    recordedTag: "[Registro]",
    endingPreviewTag: "[Vista previa del final]",
    openArchiveBtn: "Abrir archivo",
    playStageBtn: "Jugar escenario",
    collapseStoryBtn: "Ocultar texto",
    expandStoryBtn: "Leer texto completo",
    mapNorth: "N ↑",
    mapPinCount: (n) => `${n} estrellas`,
    mapPlay: "Jugar",
    mapCleared: "Completado",
    mapArchive: "Archivo",
    hofEyebrow: "63 COMPLETADAS · SALÓN MAESTRO",
    hofTitle: "Salón de la Fama de Maestros",
    hofDesc: "Los maestros comparten su leyenda favorita y reciben un título honorífico único.",
    hofTopFavorites: "Favoritas de maestros:",
    hofMyTitleHeading: "Mi título y leyenda favorita",
    hofPreviewHeading: "Vista previa del título",
    hofCanRegister: "Disponible",
    hofRemaining: (n) => `Faltan ${n}`,
    hofPreviewLabel: "Título otorgado",
    hofSelectPlace: "Elige tu leyenda favorita",
    hofNicknameLabel: "Apodo de maestro (2–16)",
    hofNicknamePlaceholder: "Ej.: BrisaHalla",
    hofMessageLabel: "Comparte por qué te gustó (5–120)",
    hofMessagePlaceholderMaster: "Cuenta qué momento de esta leyenda te marcó más.",
    hofMessagePlaceholderLocked: "Completa los 63 lugares para compartir tu reseña.",
    hofSubmitUpdate: "Actualizar título y favorita",
    hofSubmitNew: "Recibir título y registrarme",
    hofSubmitLocked: (c, total) => `Se desbloquea al 63/63 (${c}/${total})`,
    hofFeedTitle: (n) => `Notas de los Maestros (${n})`,
    hofFeedHint: "Pulsa una insignia para abrir el lugar en el mapa",
    hofMyBadge: "Mi título",
    hofSampleBadge: "Ejemplo",
    hofFavPrefix: "Favorita",
    hofErrNickname: "Escribe al menos 2 caracteres para tu apodo.",
    hofErrMessage: "Escribe al menos 5 caracteres.",
    hofSavedNotice: (title) => `¡Registrado en el Salón de la Fama como "${title}"!`,
    canvasNextStage: (name) => `Siguiente · ${name}`,
    canvasJejuMap: "Mapa de Jeju",
    canvasCreativeControl: "[Acción creativa]",
    canvasArchiveRecord: "[Archivo]",
    canvasRecordedScene: "[Escena registrada]",
    canvasProtectedStaging: "Escena simbólica",
  },
  mypage: {
    subtitle: "Organiza tus leyendas guardadas por zona o tema y pide a la Guía IA un itinerario a medida.",
    statBookmarks: "Guardadas",
    statCleared: "Colección",
    statSavedCourses: "Rutas",
    bookmarksHeading: (n) => `Mis leyendas guardadas (${n})`,
    bookmarksDesc: "Agrupa tus leyendas por zona o temática y pide una ruta personalizada con un clic.",
    tabRegion: "Por zona",
    tabTheme: "Por temática",
    allBookmarksAiCta: "Pedir ruta IA con todas",
    emptyTitle: "Aún no has guardado leyendas",
    emptyBody: "Pulsa Guardar en cualquier tarjeta de Inicio, Explorar o Viaje mítico para organizarlas aquí.",
    browseHomeCta: "Ver en Inicio",
    browseExploreCta: "Explorar 63 lugares",
    groupAiCta: (label) => `Ruta IA con "${label}"`,
    viewInExplore: "Ver en Explorar",
    savedCoursesHeading: (n) => `Rutas míticas guardadas (${n})`,
    moreCoursesLink: "Crear más →",
    savedCoursesEmpty: "Guarda tus itinerarios en Viaje mítico para consultarlos aquí.",
    badgesHeading: (n) => `Insignias obtenidas (${n})`,
    collectBadgesLink: "Ir a Explorar →",
    badgesEmpty: "Gana una insignia cada 10 lugares en Explorar y obtén el título Maestro al llegar a 63.",
    loginBannerTitle: "Inicia sesión para continuar",
    loginBannerBody: "Inicia sesión con Google para crear rutas personalizadas con tus leyendas guardadas en la Guía IA.",
    loggedInAs: (name) => `Sesión iniciada como ${name}`,
    logoutBtn: "Cerrar sesión",
    loginGuideLink: "Ir a Guía IA →",
    aiCourseBadge: "Ruta IA",
    courseDetailsOpen: "Ver itinerario",
    editCourseBtn: "Editar ruta",
    saveChangesBtn: "Guardar cambios",
    cancelEditBtn: "Cancelar",
    addStopPlaceholder: "Elige un lugar legendario…",
    addStopBtn: "Añadir lugar",
    listenTourBtn: "Escuchar guía de la ruta",
    tourModalTitle: "Guía de leyendas de la ruta",
    tourPrevBtn: "Anterior",
    tourNextBtn: "Siguiente",
    tourSpeakStart: "Escuchar voz",
    tourSpeakStop: "Detener voz",
    tourCloseBtn: "Cerrar",
    tourStepCount: (cur, total) => `Parada ${cur} / ${total}`,
    tourGuideNoteLabel: "Resumen de la leyenda",
    tourStoryLabel: "Leyenda de este lugar",
    tourEmptyStops: "Aún no hay paradas en esta ruta. Usa Editar ruta para añadir lugares.",
  },
  guide: {
    name: "Guía IA de Mitos de Jeju",
    description: "Descubre lugares, paquetes de estudio e itinerarios personalizados a partir de las leyendas de Jeju.",
    prompts: [
      "¿Quién es Seolmundae Halmang?",
      "Compara los paquetes de estudio",
      "Planifica un viaje mítico de 2 días para 4 personas",
    ],
    history: "Historial de chat",
    you: "Tú",
    freePlan: "Itinerario IA",
    waiting: "Consultando datos de Jeju y sus leyendas…",
    question: "Pregunta de viaje",
    send: "Enviar",
    key: "Mi clave API de Gemini",
    loginLoading: "Comprobando inicio de sesión…",
    loginHint: "Inicia sesión con Google para enviar hasta 3 preguntas gratis.",
    loginUnavailable: "Comprueba la conexión de inicio de sesión antes de usar el chat.",
    login: "Iniciar sesión con Google",
    source: "Ver fuente del mito",
    details: "Ver detalles",
    kinds: { myth: "Mito de Jeju", spot: "Lugar", package: "Paquete" },
    day: (n) => `Día ${n}`,
    noSpots: "No hay lugares registrados.",
    bmEmptyHint: "Guarda leyendas favoritas para recibir recomendaciones de ruta en la Guía IA.",
    bmViewMypage: "Ir a Mi página",
    bmCardTitle: (n) => `Ruta recomendada con tus guardadas (${n})`,
    bmByRegion: "Por zona",
    bmByTheme: "Por tema",
    bmManageMypage: "Gestionar en Mi página",
    bmFillPrompt: "Usar estas leyendas",
    bmCopyPrompt: "Copiar pregunta",
    bmCopiedPrompt: "Copiado (pega tras iniciar sesión)",
    saveAiCourse: "Guardar ruta en Mi página",
    savedAiCourse: "Guardado en Mi página",
    viewSavedInMypage: "Ver en Mi página →",
    consentTitle: "Aviso de recopilación y uso de datos personales",
    consentItemsLabel: "Datos",
    consentItems: "ID de cuenta Google (UID), correo electrónico y nombre de perfil",
    consentPurposeLabel: "Finalidad",
    consentPurpose: "Autenticación con Google y control del uso gratuito de la Guía IA",
    consentRetentionLabel: "Conservación",
    consentRetention: "Hasta la baja o fin del servicio de demostración (máx. 1 año)",
    consentRefusal: "Puedes rechazar el consentimiento, pero no podrás usar el inicio de sesión ni la Guía IA.",
    consentPolicyLink: "Ver Política de privacidad completa",
    consentCheckbox: "Acepto la recopilación y el uso de datos personales indicados.",
    consentRequiredHint: "Marca la casilla de consentimiento para iniciar sesión con Google.",
  },
};

export const UI_COPY: Record<Lang, UiCopy> = { ko, en, ja, zh, es };

export function translateValue(map: Record<string, string>, value: string): string {
  return map[value] ?? value;
}
