import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/myth.dart';
import 'package:jeju_hanbakwi/myth_logic.dart';
import 'package:jeju_hanbakwi/myth_text.dart';

void main() {
  group('MythStory.fromJson 방어적 기본값', () {
    test('모르는 종류는 "전설"로, 빈 사진·선택 칸은 기본값으로', () {
      final s = MythStory.fromJson({
        'id': 's1',
        'title': '설문대할망',
        'kind': '창세', // DB 에 없는 종류
        'hero': '설문대할망',
        'place': null,
        'region': '어딘가', // 제주시·서귀포시 가 아님
        'summary': '요약',
        'story': '본문',
        'keywords': ['거인', '여신'],
        'public_title': null,
        'image_url': null, // 사진 없음
        'image_alt': '그림',
        'image_credit': null,
        'image_license': null,
        'image_source_url': null,
        // area·sources·caution 은 아예 없음(옛 서버)
      });
      expect(s.kind, '전설');
      expect(s.region, isNull);
      expect(s.area, isNull);
      expect(s.sources, isEmpty);
      expect(s.caution, isNull);
      expect(s.image.hasImage, isFalse);
      expect(s.image.src, '');
      expect(s.keywords, ['거인', '여신']);
    });

    test('아는 종류·권역·지역·출처는 그대로', () {
      final s = MythStory.fromJson({
        'id': 's2',
        'title': '영등할망',
        'kind': '민속신앙',
        'hero': '영등할망',
        'place': '칠머리당',
        'region': '제주시',
        'area': '제주시',
        'sources': [
          {'title': '제주신화집', 'url': null},
          {'title': '나무위키', 'url': 'https://example.com'},
        ],
        'caution': '신당은 조용히',
        'summary': '요약',
        'story': '본문',
        'keywords': <String>[],
        'public_title': '영등굿',
        'image_url': '/x.jpg',
        'image_alt': '그림',
        'image_credit': 'AI 생성 그림',
        'image_license': '',
        'image_source_url': null,
      });
      expect(s.kind, '민속신앙');
      expect(s.region, '제주시');
      expect(s.area, '제주시');
      expect(s.sources.length, 2);
      expect(s.sources.first.url, isNull);
      expect(s.caution, '신당은 조용히');
      expect(s.image.hasImage, isTrue);
      expect(s.publicTitle, '영등굿');
    });
  });

  test('MythPackage.fromJson: season null 유지, 들름 수 계산', () {
    final p = MythPackage.fromJson({
      'id': 'p1',
      'title': '설문대할망 2박 3일',
      'myth': '설문대할망',
      'nights': 2,
      'price': 389000,
      'summary': '요약',
      'season': null,
      'days': [
        {
          'day': 1,
          'title': '첫째 날',
          'stops': [
            {'time': '10:00', 'place': '한라산 영실', 'story': '오백장군'},
            {'time': '14:00', 'place': '산방산', 'story': '산방덕'},
          ],
        },
        {
          'day': 2,
          'title': '둘째 날',
          'stops': [
            {'time': '09:00', 'place': '마라도', 'story': '마라도'},
          ],
        },
      ],
    });
    expect(p.season, isNull);
    expect(p.stopCount, 3);
    expect(p.days.first.stops.first.place, '한라산 영실');
  });

  test('MythGod.fromJson: places 기본 빈 목록', () {
    final g = MythGod.fromJson({'id': 'seolmundae', 'name': '설문대할망', 'role': '창조신', 'story': '본문'});
    expect(g.places, isEmpty);
    expect(g.id, 'seolmundae');
  });

  group('순수 로직', () {
    MythStory story(String id, String kind) => MythStory.fromJson({
          'id': id,
          'title': id,
          'kind': kind,
          'hero': 'h',
          'summary': '',
          'story': '',
          'image_alt': '',
        });

    test('storiesByKind: "전체"면 모두, 아니면 그 종류만', () {
      final list = [story('a', '본풀이'), story('b', '전설'), story('c', '본풀이')];
      expect(storiesByKind(list, '전체').length, 3);
      expect(storiesByKind(list, '본풀이').map((s) => s.id), ['a', 'c']);
      expect(storiesByKind(list, '민속신앙'), isEmpty);
    });

    MythStory rich(String id, {String? area, String? place, List<String> keywords = const [], String hero = 'h'}) =>
        MythStory.fromJson({
          'id': id,
          'title': id,
          'kind': '전설',
          'hero': hero,
          'place': place,
          'area': area,
          'keywords': keywords,
          'summary': '',
          'story': '',
          'image_alt': '',
        });

    test('regionOf: 권역이 없으면 "섬 전체"', () {
      expect(regionOf(rich('a', area: '동부')), '동부');
      expect(regionOf(rich('b')), '섬 전체');
    });

    test('storiesByRegion: null 이면 모두, 지역이면 그 권역(섬 전체 포함)만', () {
      final list = [rich('a', area: '제주시'), rich('b', area: '동부'), rich('c')];
      expect(storiesByRegion(list, null).length, 3);
      expect(storiesByRegion(list, '제주시').map((s) => s.id), ['a']);
      expect(storiesByRegion(list, '섬 전체').map((s) => s.id), ['c']);
    });

    test('searchStories: 제목·주인공·장소·낱말에서 찾고 띄어쓰기를 무시', () {
      final list = [
        rich('용두암', place: '용두암', keywords: ['용암']),
        rich('성산', place: '성산일출봉', hero: '해녀', keywords: ['바다']),
      ];
      expect(searchStories(list, '').length, 2); // 빈 검색어면 모두
      expect(searchStories(list, '바다').map((s) => s.id), ['성산']);
      expect(searchStories(list, '용 두 암').map((s) => s.id), ['용두암']); // 띄어쓰기 무시
      expect(searchStories(list, '없는낱말'), isEmpty);
    });

    test('mythPlaces: 처음 나온 순서대로 중복 없이', () {
      final pkgs = [
        MythPackage.fromJson({
          'id': 'p1',
          'title': 't',
          'myth': '설문대할망',
          'nights': 1,
          'price': 1,
          'summary': '',
          'days': [
            {
              'day': 1,
              'title': 'd1',
              'stops': [
                {'time': '', 'place': '산방산', 'story': 's1'},
                {'time': '', 'place': '마라도', 'story': 's2'},
                {'time': '', 'place': '산방산', 'story': 's1'}, // 중복
              ],
            },
          ],
        }),
      ];
      final places = mythPlaces(pkgs);
      expect(places.map((p) => p.place), ['산방산', '마라도']);
      expect(places.first.myth, '설문대할망');
    });

    test('placeImage: 아는 장소는 에셋 경로, 모르는 장소는 null', () {
      expect(placeImage('산방산'), 'assets/myth/stories/sanbangsan.jpg');
      expect(placeImage('흑돼지 식사'), 'assets/myth/places/heukdwaeji.jpg');
      expect(placeImage('없는 장소'), isNull);
    });

    test('godImage: 에셋 경로 규칙', () {
      expect(godImage('yeongdeung'), 'assets/myth/god-yeongdeung.jpg');
    });

    test('nameCloud: 장소 사이에 신 이름을 끼우고 중복 제거', () {
      expect(
        nameCloud(['설문대', '영등'], ['산방산', '산방산', '마라도']),
        ['설문대', '산방산', '영등', '마라도'],
      );
    });
  });

  group('MythText 숫자 서식', () {
    test('price: 천 단위 구분 + 원', () {
      expect(MythText.price(389000), '389,000원');
      expect(MythText.price(1234567), '1,234,567원');
      expect(MythText.price(0), '0원');
    });

    test('period: 0 은 당일, n 은 n박 n+1일', () {
      expect(MythText.period(0), '당일');
      expect(MythText.period(2), '2박 3일');
    });

    test('stops · day · moreStories · storyCount', () {
      expect(MythText.stops(3), '장소 3곳');
      expect(MythText.day(1), '1일차');
      expect(MythText.moreStories(9), '이야기 더 보기 (9)');
      expect(MythText.storyCount(7), '이야기 7개');
    });
  });
}
