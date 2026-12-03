import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/models/spot.dart';
import 'package:jeju_hanbakwi/screens/explore_screen.dart';
import 'package:jeju_hanbakwi/screens/myth/myth_screen.dart';
import 'package:jeju_hanbakwi/screens/spot_detail_screen.dart';
import 'package:jeju_hanbakwi/widgets/day_night_background.dart';

import 'support.dart';

/// 좁은 폰 화면(하단 탭 레이아웃)으로 앱을 띄웁니다.
Future<void> pumpApp(WidgetTester tester, FakeApi api) async {
  tester.view.physicalSize = const Size(400, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled()));
  await tester.pumpAndSettle();
}

List<Spot> sampleSpots(int n) => [
  for (var i = 1; i <= n; i++) Spot.fromJson(spotJson(id: i, title: '관광지 $i', indoor: true)),
];

Finder exploreText(String text) => find.descendant(of: find.byType(ExploreScreen), matching: find.text(text));

void main() {
  // 탐색(검색·필터·목록·지도)은 이제 첫 탭(홈)에서 바로 보입니다.
  testWidgets('탐색: 칩 A → 칩 B 를 누르고 B 응답이 먼저, A 응답이 나중에 와도 B 결과가 남는다', (tester) async {
    final api = GatedApi(total: 1);
    await pumpApp(tester, api);
    api.gated = true;

    await tester.tap(exploreText('바다'));
    await tester.pump();
    await tester.tap(exploreText('오름'));
    await tester.pump();
    final a = api.pending.firstWhere((c) => c.theme == '바다');
    final b = api.pending.firstWhere((c) => c.theme == '오름');

    b.done.complete(pageOf(['B결과'], total: 1));
    await tester.pump();
    a.done.complete(pageOf(['A결과'], total: 1));
    await tester.pump();

    expect(find.text('B결과'), findsOneWidget);
    expect(find.text('A결과'), findsNothing);
  });

  testWidgets('탐색: "더 보기" 요청 중 칩을 바꾸면 옛 조건의 다음 묶음이 섞이지 않는다', (tester) async {
    final api = GatedApi(spots: sampleSpots(2), total: 40);
    await pumpApp(tester, api);
    api.gated = true;

    await tester.tap(find.text('더 보기'));
    await tester.pump();
    final more = api.pending.firstWhere((c) => c.cursor == 2);

    await tester.tap(exploreText('바다'));
    await tester.pump();
    final fresh = api.pending.firstWhere((c) => c.theme == '바다');
    fresh.done.complete(pageOf(['바다첫묶음'], total: 40, nextCursor: 1));
    await tester.pump();
    more.done.complete(pageOf(['옛조건다음묶음'], total: null, nextCursor: 4, startId: 200));
    await tester.pump();

    expect(find.text('바다첫묶음'), findsOneWidget);
    expect(find.text('옛조건다음묶음'), findsNothing);
    // 버려진 "더 보기"가 로딩 상태를 남기지 않아 버튼이 다시 보인다.
    expect(find.text('더 보기'), findsOneWidget);
  });

  testWidgets('탐색: 결과가 20개를 넘으면 더 보기가 보이고 누르면 next_cursor 로 이어 불러온다', (tester) async {
    final api = FakeApi(spots: sampleSpots(20), total: 45);
    await pumpApp(tester, api);

    expect(find.text('총 45곳'), findsOneWidget);

    await tester.scrollUntilVisible(find.text('더 보기'), 400, scrollable: find.byType(Scrollable).last);
    await tester.tap(find.text('더 보기'));
    await tester.pumpAndSettle();
    expect(api.spotCalls.last, containsPair('cursor', 20));
  });

  testWidgets('탐색: 결과가 없으면 안내 문구', (tester) async {
    final api = FakeApi(spots: const []);
    await pumpApp(tester, api);

    expect(find.textContaining('조건에 맞는 곳이 없어요'), findsOneWidget);
  });

  testWidgets('홈: 낮→밤 배경이 깔리고, 오류 안내는 흰 판 위에 보인다', (tester) async {
    final api = FakeApi(spots: sampleSpots(1), failSpots: true);
    await pumpApp(tester, api);

    expect(find.descendant(of: find.byType(ExploreScreen), matching: find.byType(DayNightBackground)), findsOneWidget);
    expect(find.ancestor(of: find.text('다시 시도').last, matching: find.byType(SkyPanel)), findsOneWidget);
  });

  testWidgets('탐색: 서버 오류면 안내 문구와 다시 시도 버튼, 누르면 다시 불러온다', (tester) async {
    final api = FakeApi(spots: sampleSpots(1), failSpots: true);
    await pumpApp(tester, api);

    expect(find.textContaining('서버에 연결할 수 없어요'), findsWidgets);

    api.failSpots = false;
    await tester.tap(find.text('다시 시도').last);
    await tester.pumpAndSettle();
    expect(find.text('관광지 1'), findsOneWidget);
  });

  testWidgets('상세: 카드를 누르면 상세가 열리고, 낮→밤 배경 위 흰 판에 내용이 보인다', (tester) async {
    // 디자인(배경·흰 판)만 보는 테스트라, 지도는 그리지 않도록 위치 없는 관광지를 씁니다.
    final j = spotJson(id: 1, title: '관광지 1', indoor: true)
      ..['lat'] = null
      ..['lng'] = null;
    final api = FakeApi(spots: [Spot.fromJson(j)]);
    await pumpApp(tester, api);

    // 목록의 관광지 카드를 눌러 상세로 들어갑니다.
    await tester.tap(exploreText('관광지 1'));
    await tester.pumpAndSettle();

    final detail = find.byType(SpotDetailScreen);
    expect(detail, findsOneWidget);
    expect(find.descendant(of: detail, matching: find.byType(DayNightBackground)), findsOneWidget);
    // 긴 글이 읽히도록 흰 판(SkySheet) 위에 내용을 둡니다.
    expect(
      find.descendant(of: find.byType(SkySheet), matching: find.text('이 장소로 일정 짜기')),
      findsOneWidget,
    );
  });

  testWidgets('내 여행: Supabase 설정이 없으면 안내 문구(앱이 죽지 않음)', (tester) async {
    final api = FakeApi(spots: sampleSpots(1));
    await pumpApp(tester, api);

    await tester.tap(find.text('내 여행'));
    await tester.pumpAndSettle();
    expect(find.text('로그인 설정이 아직 없어요'), findsOneWidget);
  });

  testWidgets('넓은 화면(웹): 왼쪽 메뉴가 보이고 홈(탐색)·신화 탭이 깨지지 않는다', (tester) async {
    tester.view.physicalSize = const Size(1280, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    final api = FakeApi(spots: sampleSpots(6), rainy: false);
    await tester.pumpWidget(JejuApp(api: api, auth: AuthService.disabled()));
    await tester.pumpAndSettle();

    expect(find.byType(NavigationRail), findsOneWidget);
    expect(find.byType(NavigationBar), findsNothing);
    // 홈 탭(기본)이 탐색 화면이라 목록이 바로 보인다.
    expect(find.text('총 6곳'), findsOneWidget);
    // 신화 탭은 기존 신화 여행 화면(MythScreen).
    await tester.tap(find.text('신화'));
    await tester.pumpAndSettle();
    expect(find.byType(MythScreen), findsOneWidget);
  });

  testWidgets('플래너: 글을 쓰고 "일정 짜기"를 누르면 결과가 보이고, 글이 비어 있으면 안내만', (tester) async {
    final api = PlanApi();
    await pumpApp(tester, api);
    await tester.tap(find.text('AI 플래너').last);
    await tester.pumpAndSettle();

    await tester.tap(find.text('일정 짜기'));
    await tester.pump();
    expect(find.text('하고 싶은 여행을 적어 주세요.'), findsOneWidget);
    expect(api.planCalls, isEmpty);

    await tester.enterText(find.byType(TextField), '바다 보고 싶어요');
    await tester.tap(find.text('3일'));
    await tester.tap(find.text('연인'));
    await tester.tap(find.text('일정 짜기'));
    await tester.pumpAndSettle();

    expect(api.planCalls.single, containsPair('message', '바다 보고 싶어요'));
    expect(api.planCalls.single, containsPair('days', 3));
    expect(api.planCalls.single, containsPair('companions', '연인'));
    expect(find.text('추천이에요'), findsOneWidget);
    expect(find.text('내 여행에 저장'), findsOneWidget);
  });
}
