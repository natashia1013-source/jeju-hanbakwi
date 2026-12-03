// 신화 여행 화면의 한국어 문구와 숫자 서식 함수.
// 웹의 MYTH_COPY(web/src/lib/myth-packages.ts) + MYTH_STEPS + i18n-myth.ts 의 한국어(ko) 를 한곳에 모았습니다.
// 여러 말(영어·일어 등)은 앱에서는 쓰지 않아 한국어만 옮깁니다.
// 숫자가 들어가는 문구(가격·기간 등)는 글이 아니라 함수로 둡니다.

/// 여행 흐름(steps) 한 단계.
class MythStep {
  final String title;
  final String body;
  const MythStep(this.title, this.body);
}

/// 신화 화면 문구 모음. 수업용 예시라 상품·가격은 실제가 아닙니다.
class MythText {
  const MythText._();

  static const badge = '학습용 샘플 화면';
  static const heroLines = ['일만팔천 신이 사는 섬,', '신화를 따라', '걷는 제주'];
  static const heroBody =
      '섬을 빚은 거인 여신부터 바람을 몰고 오는 바다의 여신까지.\n이야기가 시작된 자리로 찾아가는 여행을 골라 보세요.';
  static const heroCta = '신화 여행 둘러보기';
  static const heroPhoto = '한라산과 오름 능선';

  static const packagesTitle = '어떤 신화 속으로\n들어가 볼까요?';
  static const priceNote = '1인 · 예시 가격';
  static const tripCta = '이 여행 알아보기';

  static const statement = '일만팔천 신의 이야기,\n이제는 걸어서 만나요';

  static const godsTitle = '제주를 지키는 신들';
  static const godsBody = '제주에는 마을마다 신당이 있고, 신의 내력을 노래하는 본풀이가 전해집니다.';

  static const storiesTitle = '제주에 전해지는\n신화와 전설';
  static const storiesBody =
      '신의 내력을 노래하는 본풀이부터 바위와 폭포에 얽힌 전설까지. 카드를 펼쳐 이야기를 읽어 보세요.';
  static const storiesNotice =
      '이야기는 지역N문화 · 지방문화원 자료(『제주신화집 2』·『제주전설집 2』) · 나무위키 등을 읽고 수업용으로 짧게 요약했습니다. 판본마다 내용이 조금씩 다르고, 카드마다 출처를 적었습니다. 사진은 위키미디어 공용의 CC0 · 퍼블릭 도메인 사진이며, 아직 사진이 없는 곳은 사진 자리로 둡니다.';
  static const storiesEmpty = '이 종류의 이야기가 아직 없어요.';
  static const storyOpen = '이야기 펼치기';
  static const storyReadMore = '이야기 보기'; // 탐색 카드: 누르면 설화 상세로
  static const sourcesLabel = '출처';
  static const photo = '사진';
  static const aiImage = 'AI 생성 그림';
  static const place = '장소';

  static const placesTitle = '신화가 깃든 자리';
  static const placesBody = '패키지에서 들르는 장소들입니다. 이야기가 시작된 곳을 직접 걸어 봅니다.';

  static const stepsTitle = '여행은 이렇게 흘러가요';
  static const steps = [
    MythStep('신화 고르기', '마음이 가는 이야기를 하나 고릅니다.'),
    MythStep('이야기 듣기', '출발 전, 그 신의 본풀이를 짧게 읽어 봅니다.'),
    MythStep('그 자리 걷기', '이야기가 시작된 장소를 하루에 한두 곳씩 천천히 걷습니다.'),
  ];

  static const seasonLabel = '음력 2월 한정';
  static const darkTitle = '음력 2월,\n영등할망을 맞으러';
  static const darkBody =
      '바람의 여신이 머무는 보름 동안, 바닷가 마을은 굿과 함께 한 해의 풍요를 빕니다.\n이 시기에만 떠나는 여행입니다.';
  static const seasonCta = '패키지 일정 보기';
  static const seasonPhoto = '칠머리당 영등굿';

  static const footerTrips = '신화 여행';
  static const closingCta = '처음부터 다시 고르기';
  static const notice = '이 화면은 수업용 예시입니다. 상품·가격·일정은 실제로 판매하지 않습니다.';

  static const loading = '신화 여행을 불러오는 중이에요...';
  static const empty = '아직 준비된 신화 여행이 없어요.';

  // ---- 탐색(지역별 설화) 화면 ----
  static const exploreTitle = '탐색';
  static const exploreBody = '권역을 고르면 그곳에 깃든 제주의 설화와 장소를 보여 드려요.';
  static const exploreSearchHint = '관광지 이름이나 설화 관련 키워드로 찾아보세요';
  static const exploreEmptyTitle = '찾는 이야기가 없어요';
  static const exploreEmptyHint = '지역을 바꾸거나 다른 낱말로 검색해 보세요.';
  static const exploreLoading = '설화를 불러오는 중이에요...';

  /// 종류 칩(맨 앞 "전체" 포함).
  static const kindChips = ['전체', '본풀이', '전설', '민속신앙'];

  // ---- 숫자가 들어가는 문구(함수) ----

  /// 389000 → "389,000원"
  static String price(int won) => '${_thousands(won)}원';

  /// 0 → "당일", 2 → "2박 3일"
  static String period(int nights) => nights <= 0 ? '당일' : '$nights박 ${nights + 1}일';

  /// 들르는 장소 수. 3 → "장소 3곳"
  static String stops(int n) => '장소 $n곳';

  /// 1 → "1일차"
  static String day(int n) => '$n일차';

  /// 남은 이야기 수. 9 → "이야기 더 보기 (9)"
  static String moreStories(int n) => '이야기 더 보기 ($n)';

  /// 탐색 결과 개수. 7 → "이야기 7개"
  static String storyCount(int n) => '이야기 $n개';

  /// 1234567 → "1,234,567" (한국어 천 단위 구분).
  static String _thousands(int n) {
    final digits = n.abs().toString();
    final buf = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) buf.write(',');
      buf.write(digits[i]);
    }
    return n < 0 ? '-$buf' : buf.toString();
  }
}
