import 'dart:async';

import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/models/itinerary.dart';
import 'package:jeju_hanbakwi/models/myth.dart';
import 'package:jeju_hanbakwi/models/spot.dart';
import 'package:jeju_hanbakwi/models/topic.dart';
import 'package:jeju_hanbakwi/models/trip.dart';
import 'package:jeju_hanbakwi/models/weather.dart';
import 'package:jeju_hanbakwi/myth_logic.dart';

import 'topics_support.dart';

export 'topics_support.dart';

/// 테스트에서 쓰는 관광지 JSON (docs/api.md 의 Spot 모양).
Map<String, dynamic> spotJson({int id = 1, String title = '성산일출봉', bool indoor = false, String? imageUrl}) => {
  'id': id,
  'title': title,
  'category': '관광지',
  'area': '동부',
  'address': '제주특별자치도 서귀포시 성산읍 일출로 284-12',
  'lat': 33.4581,
  'lng': 126.9426,
  'image_url': imageUrl,
  'overview': '긴 소개 글',
  'one_liner': '한 줄 소개',
  'theme_tags': ['오름', '바다'],
  'indoor': indoor,
};

/// 테스트에서 쓰는 신화 이야기 JSON (docs/api.md 의 MythStory 모양).
Map<String, dynamic> mythStoryJson({
  required String id,
  String? title,
  String kind = '전설',
  String hero = '주인공',
  String? place,
  String? area,
  List<String> keywords = const [],
}) => {
  'id': id,
  'title': title ?? '$id 이야기',
  'kind': kind,
  'hero': hero,
  'place': place,
  'area': area,
  'summary': '$id 요약',
  'story': '$id 본문',
  'keywords': keywords,
  'image_url': null,
  'image_alt': '그림',
};

/// 지역·종류가 고루 섞인 샘플 설화 3건(탐색 화면 테스트용).
List<MythStory> sampleMythStories() => [
  MythStory.fromJson(mythStoryJson(id: 'yongduam', title: '용두암 전설', kind: '전설', hero: '용', place: '용두암', area: '제주시', keywords: ['용암'])),
  MythStory.fromJson(mythStoryJson(id: 'seongsan', title: '성산 본풀이', kind: '본풀이', hero: '해녀', place: '성산일출봉', area: '동부', keywords: ['바다'])),
  MythStory.fromJson(mythStoryJson(id: 'yeongdeung', title: '영등할망', kind: '민속신앙', hero: '영등할망', area: null, keywords: ['바람'])),
];

Map<String, dynamic> weatherJson({bool rainy = true}) => {
  'rainy_today': rainy,
  'message': '오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.',
  'areas': [
    {
      'area': '제주시',
      'days': [
        {'date': '2026-12-01', 'label': '비', 'icon': 'rain', 'temp_min': 8.1, 'temp_max': 12.4, 'rain_prob': 80},
      ],
    },
  ],
};

/// 서버 없이 화면을 시험하기 위한 가짜 ApiClient. 어떤 조건으로 불렸는지 기록합니다.
class FakeApi extends ApiClient {
  FakeApi({this.spots = const [], this.total, this.rainy = true, this.failSpots = false, List<MythStory>? mythStories})
    : mythStories = mythStories ?? sampleMythStories(),
      super(baseUrl: 'http://fake');

  final List<Spot> spots;
  final int? total;
  final bool rainy;
  bool failSpots;

  /// 탐색 화면(지역별 설화)이 받는 이야기 목록. 기본은 지역·종류가 섞인 샘플 3건.
  final List<MythStory> mythStories;

  final List<Map<String, Object?>> spotCalls = [];

  @override
  Future<List<MythStory>> getMythStories() async {
    if (failSpots) throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    return mythStories;
  }

  @override
  Future<MythStoryPage> getMythStoryPage({
    String? area, String q = '', String? cursor, String? kind, int limit = 18, bool includeKindCounts = false,
  }) async {
    final stories = await getMythStories();
    final matches = searchStories(storiesByRegion(storiesByKind(stories, kind ?? '전체'), area), q);
    final start = cursor == null ? 0 : matches.indexWhere((story) => story.id == cursor) + 1;
    final items = matches.skip(start).take(limit).toList();
    return (
      stories: items,
      total: matches.length,
      nextCursor: start + items.length < matches.length ? items.last.id : null,
      kindCounts: includeKindCounts ? {for (final kind in mythKinds) kind: storiesByKind(stories, kind).length} : <String, int>{},
    );
  }

  // 신화 탭(getMythData)이 서버 없이도 뜨도록 패키지·신은 빈 목록을 줍니다(이야기만 샘플).
  @override
  Future<List<MythPackage>> getMythPackages() async => const [];

  @override
  Future<List<MythGod>> getMythGods() async => const [];

  @override
  Future<Meta> getMeta() async => const Meta(themes: ['바다', '오름'], areas: ['제주시', '동부'], categories: ['관광지']);

  @override
  Future<Weather> getWeather() async => Weather.fromJson(weatherJson(rainy: rainy));

  // 기업 주제: 화면 테스트가 서버 없이 돌도록 샘플 응답을 줍니다.
  @override
  Future<List<Topic>> getTopics() async => [for (final j in topicsJson()) Topic.fromJson(j)];

  @override
  Future<CoastTour> getCoastTour() async => CoastTour.fromJson(coastJson());

  @override
  Future<GlobalGuide> getGlobalGuide({String lang = 'en'}) async => GlobalGuide.fromJson(globalJson(lang: lang));

  @override
  Future<LocalGuide> getLocalGuide({int? month}) async => LocalGuide.fromJson(localJson(month: month ?? 11));

  @override
  Future<SpotPage> getSpots({
    String? q,
    String? theme,
    String? area,
    String? category,
    bool? indoor,
    int? cursor,
    int size = 20,
  }) async {
    spotCalls.add({'q': q, 'theme': theme, 'area': area, 'indoor': indoor, 'cursor': cursor, 'size': size});
    if (failSpots) throw const ApiException('서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
    // 진짜 서버처럼: total 은 첫 묶음(cursor 없음)에서만, 아직 남았으면 next_cursor 를 줍니다.
    final all = total ?? spots.length;
    final received = (cursor ?? 0) + spots.length;
    return SpotPage(
      items: spots,
      nextCursor: received < all ? received : null,
      total: cursor == null ? all : null,
      size: size,
    );
  }
}

/// 응답 시점을 테스트가 정하는 API. gated 를 켜면 getSpots 가 Completer 가 풀릴 때까지 기다립니다.
class GatedApi extends FakeApi {
  GatedApi({super.spots, super.total});
  bool gated = false;
  final pending = <({String? theme, int? cursor, Completer<SpotPage> done})>[];

  @override
  Future<SpotPage> getSpots({
    String? q,
    String? theme,
    String? area,
    String? category,
    bool? indoor,
    int? cursor,
    int size = 20,
  }) {
    if (!gated) {
      return super.getSpots(q: q, theme: theme, area: area, category: category, indoor: indoor, cursor: cursor, size: size);
    }
    final done = Completer<SpotPage>();
    pending.add((theme: theme, cursor: cursor, done: done));
    return done.future;
  }
}

/// 테스트용 묶음. 첫 묶음(기본)은 total 이 숫자, 이어지는 묶음은 total 을 null 로 줍니다.
SpotPage pageOf(List<String> titles, {int? total = 2, int? nextCursor, int startId = 100}) => SpotPage(
  items: [for (var i = 0; i < titles.length; i++) Spot.fromJson(spotJson(id: startId + i, title: titles[i]))],
  nextCursor: nextCursor,
  total: total,
  size: 20,
);

const planDay = ItineraryDay(
  day: 1,
  date: null,
  weather: null,
  items: [ItineraryItem(time: '오전', spotId: 1, title: '성산일출봉', reason: '일출')],
);

/// 일정 짜기·저장만 흉내 내는 가짜 서버. 불린 내용을 기록합니다.
class PlanApi extends FakeApi {
  bool failPlan = false;
  bool failSave = false;

  /// true 면 서버가 일정을 자동으로 저장해 준 것처럼 답합니다(로그인한 채로 짠 경우).
  bool autoSaved = false;
  final planCalls = <Map<String, Object?>>[];
  final saveCalls = <String>[];

  @override
  Future<PlanResult> plan({required String message, int days = 2, String? companions, String? startDate}) async {
    planCalls.add({'message': message, 'days': days, 'companions': companions, 'startDate': startDate});
    if (failPlan) throw const ApiException('지금은 이 기능을 쓸 수 없어요.', statusCode: 503);
    return PlanResult(
      mode: 'ai',
      answer: '추천이에요',
      itinerary: const [planDay],
      sources: const [],
      savedTrip: autoSaved ? (id: 7, title: message) : null,
    );
  }

  @override
  Future<Trip> saveTrip({required String title, required List<ItineraryDay> itinerary}) async {
    saveCalls.add(title);
    if (failSave) throw const ApiException('로그인이 필요해요.', statusCode: 401);
    return Trip(id: 1, title: title, itinerary: itinerary, createdAt: '');
  }
}
