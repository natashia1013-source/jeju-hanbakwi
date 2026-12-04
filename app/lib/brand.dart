/// 서비스 이름과 화면 문구. 수강생이 자기 서비스로 바꿀 때 여기만 고치면 됩니다.
class Brand {
  static const String name = '제주 한 바퀴';
  static const String greeting = '어디로 한 바퀴 돌까요?';
  static const String searchHint = '가고 싶은 곳, 하고 싶은 것을 검색해 보세요';
  static const String aiCardTitle = 'AI에게 일정 맡기기';
  static const String aiCardBody = '누구와, 며칠, 어떤 여행인지만 알려 주세요.\n하루하루 코스를 짜 드려요.';
  static const String loginNeedTitle = '로그인이 필요해요';
  static const String loginNeedBody = '찜하기와 일정 저장은 로그인 후에 쓸 수 있어요.\n"내 여행" 탭에서 구글로 로그인해 주세요.';
  static const chatName = '제주신화 가이드';
  static const chatDescription = '제주 설화에서 시작해 관광지, 학습용 패키지, 나만의 여행 일정을 찾아보세요.';
  static const chatFree = '구글 계정당 질문 3회가 무료예요. 이후에는 설정에서 내 Gemini API 키를 등록해 주세요.';
  static const chatPrompts = [
    '설문대할망은 누구예요?',
    '학습용 패키지를 비교해 줘',
    '가족 4명이 2일 동안 갈 신화 여행을 짜 줘',
  ];
  static const chatItinerary = 'AI 자유 일정';
  static const chatWaiting = '제주 여행 자료를 확인하고 있어요…';
  static const chatQuestion = '여행 질문';
  static const chatSend = '보내기';
  static const chatKey = '내 Gemini API 키 설정';
  static const chatLogin = '구글로 로그인';
  static const chatLoginError = '로그인 화면을 열 수 없어요. 잠시 뒤 다시 시도해 주세요.';
  static const chatError = '챗봇 응답을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.';
  static const chatSourceError = '신화 출처를 열 수 없어요.';
  static const chatNoSpots = '등록된 관광지가 없어요.';
  static const chatNoPackage = '등록된 패키지를 찾을 수 없어요.';
  static const chatPrice = '가격 미등록 · 학습용';
  static const chatKinds = {'myth': '제주신화', 'spot': '관광지', 'package': '학습용 패키지'};
  static String chatDay(int day) => '$day일차';

  static const aiKeyDescription =
      '내 Gemini 키를 등록하면 AI 플래너와 제주신화 가이드에서 사용해요.\n'
      '키는 이 기기에 보관하고, AI 요청에 필요한 경우 서버로 보내요. 서버는 키를 저장하지 않아요.\n'
      '키는 Google AI Studio의 API keys 화면에서 만들 수 있어요.';

  static const String loginNotReady = '로그인 설정이 아직 없어요';
}
