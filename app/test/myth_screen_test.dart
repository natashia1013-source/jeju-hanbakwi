import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/models/myth.dart';
import 'package:jeju_hanbakwi/theme.dart';

import 'support.dart';

/// 서버 없이 신화 화면을 시험하기 위한 가짜 API. 샘플 신화 데이터를 돌려줍니다.
class MythFakeApi extends FakeApi {
  MythFakeApi({this.fail = false});
  final bool fail;

  @override
  Future<List<MythStory>> getMythStories() async => (await getMythData()).stories;

  @override
  Future<MythData> getMythData() async {
    if (fail) throw ApiException('서버에 연결할 수 없어요.');
    return MythData(
      stories: [
        for (final (id, kind) in [('cheonjiwang', '본풀이'), ('seolmundae', '전설'), ('sanbangsan', '전설')])
          MythStory.fromJson({
            'id': id,
            'title': '$id 이야기',
            'kind': kind,
            'hero': '주인공 $id',
            'place': '장소 $id',
            'summary': '$id 요약',
            'story': '$id 본문',
            'image_url': null,
            'image_alt': '그림',
          }),
      ],
      packages: [
        MythPackage.fromJson({
          'id': 'p1',
          'title': '설문대할망 2박 3일',
          'myth': '설문대할망',
          'nights': 2,
          'price': 389000,
          'summary': '거인 여신의 자취를 따라.',
          'season': null,
          'days': [
            {
              'day': 1,
              'title': '첫째 날',
              'stops': [
                {'time': '10:00', 'place': '산방산', 'story': '산방덕 이야기'},
              ],
            },
          ],
        }),
      ],
      gods: [
        MythGod.fromJson({
          'id': 'seolmundae',
          'name': '설문대할망',
          'role': '창조신',
          'story': '섬을 빚은 거인 여신.',
          'places': ['한라산'],
        }),
      ],
    );
  }
}

Future<void> openMythTab(WidgetTester tester, {bool fail = false}) async {
  tester.view.physicalSize = const Size(400, 1800);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: MythFakeApi(fail: fail), auth: AuthService.disabled()));
  await tester.pumpAndSettle();
  await tester.tap(find.text('신화'));
  await tester.pumpAndSettle();
}

/// 세로 목록을 아래로 밀어 [finder] 가 화면에 들어오게 합니다(지연 렌더링이라 미리 스크롤).
Future<void> scrollTo(WidgetTester tester, Finder finder) async {
  await tester.scrollUntilVisible(finder, 400, scrollable: find.byType(Scrollable).first);
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('신화 탭: 어두운 구역에서 메뉴 글자가 밝아지고 홈에서 돌아온다', (tester) async {
    await openMythTab(tester);
    final gods = find.text('제주를 지키는 신들');
    await scrollTo(tester, gods);
    final position = tester.state<ScrollableState>(find.byType(Scrollable).first).position;
    final menuTop = tester.getTopLeft(find.byType(NavigationBar)).dy;
    position.jumpTo(position.pixels + tester.getCenter(gods).dy - menuTop + 12);
    await tester.pumpAndSettle();

    NavigationBarThemeData menuTheme() =>
        NavigationBarTheme.of(tester.element(find.byType(NavigationBar)));
    expect(menuTheme().labelTextStyle?.resolve({})?.color, AppColors.star);
    await tester.tap(find.text('홈'));
    await tester.pumpAndSettle();
    expect(menuTheme().backgroundColor, AppColors.daySky);
  });

  testWidgets('신화 탭: 구역 제목·패키지·신·종류 칩이 보인다', (tester) async {
    await openMythTab(tester);

    // 첫 화면 문장 · 패키지 · 신들 구역(위쪽)
    expect(find.textContaining('걷는 제주'), findsWidgets);
    expect(find.text('설문대할망 2박 3일'), findsOneWidget);
    expect(find.text('389,000원'), findsOneWidget);
    expect(find.text('제주를 지키는 신들'), findsOneWidget);

    // 종류 칩(아래쪽): 전체 3 · 본풀이 1 · 전설 2
    await scrollTo(tester, find.text('전체 3'));
    expect(find.text('전체 3'), findsOneWidget);
    expect(find.text('본풀이 1'), findsOneWidget);
    expect(find.text('전설 2'), findsOneWidget);
  });

  testWidgets('신화 탭: 종류 칩을 누르면 그 종류만 남는다', (tester) async {
    await openMythTab(tester);

    await scrollTo(tester, find.text('전설 2'));
    // 처음엔 본풀이 이야기 카드가 보임
    expect(find.text('cheonjiwang 이야기'), findsOneWidget);
    // "전설" 칩을 누르면 본풀이 카드는 사라짐
    await tester.tap(find.text('전설 2'));
    await tester.pumpAndSettle();
    expect(find.text('cheonjiwang 이야기'), findsNothing);
    expect(find.text('seolmundae 이야기'), findsOneWidget);
  });

  testWidgets('신화 탭: 서버 오류면 다시 시도 단추가 나온다', (tester) async {
    await openMythTab(tester, fail: true);
    expect(find.text('다시 시도'), findsOneWidget);
  });
}
