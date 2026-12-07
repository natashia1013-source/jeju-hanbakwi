// 제주 신화 여행의 서버 응답 모양(docs/api.md 의 "신화 여행" 절)과 1:1 로 맞춥니다.
// 웹(web/src/lib)의 MythStory·MythPackage·MythGod 와 같은 모양이며,
// 서버 → 화면 변환의 방어적 기본값(web api.ts 의 toMythStory 등)을 fromJson 에 그대로 옮겼습니다.

/// 이야기 종류. DB 는 이 셋만 허락합니다.
const List<String> mythKinds = ['본풀이', '전설', '민속신앙'];

/// 권역(탐색 화면의 지역 칩). 특정 장소가 없는 이야기는 null = 섬 전체.
const List<String> mythAreas = ['제주시', '동부', '서부', '서귀포', '한라산'];

/// 탐색 화면의 지역 칩: 다섯 권역에 "섬 전체"(특정 장소가 없는 이야기)를 더합니다. (web 의 MYTH_REGIONS)
const List<String> mythRegions = [...mythAreas, '섬 전체'];

/// 이야기를 정리할 때 본 자료. 책처럼 주소가 없으면 url 이 null.
class MythSource {
  final String title;
  final String? url;

  const MythSource({required this.title, required this.url});

  factory MythSource.fromJson(Map<String, dynamic> json) =>
      MythSource(title: (json['title'] ?? '') as String, url: json['url'] as String?);
}

/// 이야기 카드 사진. 사진이 없으면 [src] 가 빈 글자 → 화면에서 "사진 자리".
class MythImage {
  final String src; // 서버 image_url. 없으면 ''
  final String alt;
  final String credit; // 저작자. "AI 생성 그림" 이면 사진이 아니라 생성 그림
  final String license; // CC0 · 퍼블릭 도메인 등
  final String? sourceUrl;

  const MythImage({
    required this.src,
    required this.alt,
    required this.credit,
    required this.license,
    required this.sourceUrl,
  });

  bool get hasImage => src.isNotEmpty;

  factory MythImage.fromJson(Map<String, dynamic> json) => MythImage(
        src: (json['image_url'] ?? '') as String,
        alt: (json['image_alt'] ?? '') as String,
        credit: (json['image_credit'] ?? '') as String,
        license: (json['image_license'] ?? '') as String,
        sourceUrl: json['image_source_url'] as String?,
      );
}

typedef MythStoryPage = ({List<MythStory> stories, int total, String? nextCursor, Map<String, int> kindCounts});

/// 신화·전설 이야기 하나(`GET /myth/stories` 의 items).
class MythStory {
  final String id;
  final String title;
  final String kind; // 본풀이 · 전설 · 민속신앙
  final String hero; // 이야기의 주인공(신·사람)
  final String? place; // 깃든 장소. 없으면 null
  final String? region; // 제주시 · 서귀포시 · null
  final String? area; // 권역. 없으면 null = 섬 전체
  final List<MythSource> sources;
  final String? caution; // 방문 예절 · 출처 논란 등. 없으면 null
  final String summary;
  final String story;
  final List<String> keywords;
  final String? publicTitle;
  final MythImage image;

  const MythStory({
    required this.id,
    required this.title,
    required this.kind,
    required this.hero,
    required this.place,
    required this.region,
    required this.area,
    required this.sources,
    required this.caution,
    required this.summary,
    required this.story,
    required this.keywords,
    required this.publicTitle,
    required this.image,
  });

  factory MythStory.fromJson(Map<String, dynamic> json) {
    // 모르는 종류가 오면 종류 칩에서 빠지지 않게 "전설"로 둡니다(DB 는 세 종류만 허락하므로 드문 일).
    final rawKind = (json['kind'] ?? '') as String;
    final kind = mythKinds.contains(rawKind) ? rawKind : '전설';
    final rawRegion = json['region'] as String?;
    final region = (rawRegion == '제주시' || rawRegion == '서귀포시') ? rawRegion : null;
    // 모르는 권역이 오면 "섬 전체"(null)로 둡니다.
    final rawArea = json['area'] as String?;
    final area = (rawArea != null && mythAreas.contains(rawArea)) ? rawArea : null;
    return MythStory(
      id: json['id'] as String,
      title: (json['title'] ?? '') as String,
      kind: kind,
      hero: (json['hero'] ?? '') as String,
      place: json['place'] as String?,
      region: region,
      area: area,
      sources: [for (final e in (json['sources'] as List?) ?? const []) MythSource.fromJson(e as Map<String, dynamic>)],
      caution: json['caution'] as String?,
      summary: (json['summary'] ?? '') as String,
      story: (json['story'] ?? '') as String,
      keywords: ((json['keywords'] ?? const []) as List).cast<String>(),
      publicTitle: json['public_title'] as String?,
      image: MythImage.fromJson(json),
    );
  }
}

/// 일정의 한 들름(시간 · 장소 · 그곳 이야기).
class MythStop {
  final String time;
  final String place;
  final String story;

  const MythStop({required this.time, required this.place, required this.story});

  factory MythStop.fromJson(Map<String, dynamic> json) => MythStop(
        time: (json['time'] ?? '') as String,
        place: (json['place'] ?? '') as String,
        story: (json['story'] ?? '') as String,
      );
}

/// 하루 일정(몇 일차 · 제목 · 들름들).
class MythDay {
  final int day;
  final String title;
  final List<MythStop> stops;

  const MythDay({required this.day, required this.title, required this.stops});

  factory MythDay.fromJson(Map<String, dynamic> json) => MythDay(
        day: (json['day'] as num).toInt(),
        title: (json['title'] ?? '') as String,
        stops: [for (final e in (json['stops'] as List?) ?? const []) MythStop.fromJson(e as Map<String, dynamic>)],
      );
}

/// 신화 여행 패키지 하나(`GET /myth/packages`).
class MythPackage {
  final String id;
  final String title;
  final String myth; // 어떤 신화인지(예: "설문대할망")
  final int nights; // 몇 박. 0 이면 당일
  final int price; // 예시 가격(원)
  final String summary;
  final String? season; // 기간 한정 없으면 null
  final List<MythDay> days;

  const MythPackage({
    required this.id,
    required this.title,
    required this.myth,
    required this.nights,
    required this.price,
    required this.summary,
    required this.season,
    required this.days,
  });

  /// 일정 전체에 들르는 장소 수.
  int get stopCount => days.fold(0, (sum, d) => sum + d.stops.length);

  factory MythPackage.fromJson(Map<String, dynamic> json) => MythPackage(
        id: json['id'] as String,
        title: (json['title'] ?? '') as String,
        myth: (json['myth'] ?? '') as String,
        nights: (json['nights'] as num).toInt(),
        price: (json['price'] as num).toInt(),
        summary: (json['summary'] ?? '') as String,
        season: json['season'] as String?,
        days: [for (final e in (json['days'] as List?) ?? const []) MythDay.fromJson(e as Map<String, dynamic>)],
      );
}

/// 제주를 지키는 신 하나(`GET /myth/gods`).
/// [id] 는 서버의 myth_gods.id 이고, 신 그림 파일 이름(god-&lt;id&gt;.jpg)에도 씁니다.
class MythGod {
  final String id;
  final String name;
  final String role;
  final String story;
  final List<String> places;

  const MythGod({
    required this.id,
    required this.name,
    required this.role,
    required this.story,
    required this.places,
  });

  factory MythGod.fromJson(Map<String, dynamic> json) => MythGod(
        id: json['id'] as String,
        name: (json['name'] ?? '') as String,
        role: (json['role'] ?? '') as String,
        story: (json['story'] ?? '') as String,
        places: ((json['places'] ?? const []) as List).cast<String>(),
      );
}

/// 신화 화면이 한꺼번에 받는 세 가지(이야기 · 패키지 · 신).
class MythData {
  final List<MythStory> stories;
  final List<MythPackage> packages;
  final List<MythGod> gods;
  final String? nextStoryCursor;
  final Map<String, int> storyKindCounts;

  const MythData({
    required this.stories, required this.packages, required this.gods,
    this.nextStoryCursor, this.storyKindCounts = const {},
  });
}
