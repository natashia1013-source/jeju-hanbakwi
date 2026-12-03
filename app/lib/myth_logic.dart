// 신화 여행 화면이 쓰는 순수 함수: 그림 경로 · 이야기 거르기 · 장소 모으기.
// 그림 파일은 앱 에셋 assets/myth/ 에 있습니다(웹 web/public/myth 를 그대로 가져옴).
// 화면 없이 테스트할 수 있게 위젯과 분리했습니다. (web/src/lib/myth-images.ts · myth-stories.ts 와 같은 규칙)

import 'models/myth.dart';

const String _base = 'assets/myth';

/// 첫 화면 그림.
const String mythHeroImage = '$_base/hero.jpg';

/// 음력 2월 그림.
const String mythSeasonImage = '$_base/season-yeongdeunggut.jpg';

/// 그림 아래·위에 적는 출처. 외부 AI 도구로 만든 그림이라 진짜 사진으로 오해하지 않게 표시합니다.
const String aiImageCredit = 'AI 생성 그림';

/// 신 id(서버의 myth_gods.id) → 그림 경로.
String godImage(String godId) => '$_base/god-$godId.jpg';

String _story(String id) => '$_base/stories/$id.jpg';

/// 패키지 일정의 장소 이름(서버의 days[].stops[].place) → 그림.
/// 키는 서버가 주는 장소 문자열과 정확히 같아야 합니다. 새 장소를 넣으면 여기에 한 줄 더하세요.
final Map<String, String> _placeImages = {
  '한라산 영실': _story('obaek-janggun'),
  '고근산·범섬': _story('gogeunsan'),
  '산방산': _story('sanbangsan'),
  '마라도': _story('marado'),
  '두럭산(김녕 앞바다)': _story('dureoksan'),
  '성산일출봉': _story('deunggyeongdol'),
  '송당리': _story('songdang'),
  '덕천리 본향당': _story('deokcheon'),
  '김녕리 궤': _story('gimnyeong-gwe'),
  '김녕리': _story('gimnyeong-gwe'),
  '와흘리 본향당': _story('wahul'),
  '토산리': _story('tosan'),
  '우도': _story('yeongdeung'),
  '용궁올레(신천·신풍)': _story('yonggung-olle'),
  '용연(용담동)': _story('yongyeon'),
  '용두암': _story('yongduam'),
  '말머리(용담동)': _story('malmeori'),
  '군산(안덕 창천)': _story('gunsan'),
  '흑돼지 식사': '$_base/places/heukdwaeji.jpg',
  '상귀리 황다리궤당(애월)': _story('hwangdari'),
  '강정 새당': _story('gangjeong'),
};

/// 장소 이름에 맞는 그림. 없으면 null(사진 자리).
String? placeImage(String place) => _placeImages[place];

/// 종류(본풀이·전설·민속신앙)로 거릅니다. "전체"면 모두 돌려줍니다.
List<MythStory> storiesByKind(List<MythStory> stories, String kind) =>
    kind == '전체' ? stories : stories.where((s) => s.kind == kind).toList();

/// 이야기 하나가 어느 지역 칩에 드는지. 권역(area)이 없으면 "섬 전체". (web 의 regionOf)
String regionOf(MythStory s) => s.area ?? '섬 전체';

/// 지역으로 거릅니다. region 이 null(아무 칩도 안 고름)이면 모두 돌려줍니다. (web 의 storiesByRegion)
List<MythStory> storiesByRegion(List<MythStory> stories, String? region) =>
    region == null ? stories : stories.where((s) => regionOf(s) == region).toList();

/// 제목·주인공·장소·낱말에 검색어가 들어 있는 이야기만 남깁니다(띄어쓰기·대소문자 무시). (web 의 searchStories)
List<MythStory> searchStories(List<MythStory> stories, String query) {
  final q = query.replaceAll(RegExp(r'\s+'), '').toLowerCase();
  if (q.isEmpty) return stories;
  bool has(String t) => t.replaceAll(RegExp(r'\s+'), '').toLowerCase().contains(q);
  return stories.where((s) => [s.title, s.hero, s.place ?? '', ...s.keywords].any(has)).toList();
}

/// 장소 카드 줄에 쓰는 장소 하나(이름 · 이야기 · 어떤 신화인지).
class MythPlace {
  final String place;
  final String story;
  final String myth;
  const MythPlace({required this.place, required this.story, required this.myth});
}

/// 모든 패키지의 들르는 장소를 처음 나온 순서대로, 겹치지 않게 모읍니다.
List<MythPlace> mythPlaces(List<MythPackage> packages) {
  final seen = <String>{};
  final places = <MythPlace>[];
  for (final pkg in packages) {
    for (final day in pkg.days) {
      for (final stop in day.stops) {
        if (seen.contains(stop.place)) continue;
        seen.add(stop.place);
        places.add(MythPlace(place: stop.place, story: stop.story, myth: pkg.myth));
      }
    }
  }
  return places;
}

/// 마무리 구역에 흐리게 깔리는 이름들: 장소 이름 사이사이에 신 이름을 앞에서부터 하나씩 끼웁니다. 겹치면 한 번만.
List<String> nameCloud(List<String> godNames, List<String> placeNames) {
  final names = <String>[];
  for (var i = 0; i < placeNames.length; i++) {
    if (i < godNames.length) names.add(godNames[i]);
    names.add(placeNames[i]);
  }
  // 순서를 지키며 중복 제거.
  final seen = <String>{};
  return [
    for (final n in names)
      if (seen.add(n)) n,
  ];
}
