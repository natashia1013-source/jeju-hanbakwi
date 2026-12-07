import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/auth/myth_bookmark_store.dart';
import 'package:jeju_hanbakwi/i18n.dart';

import 'support.dart';

void main() {
  test('MythBookmarkStore: 찜 추가·분류(위치/주제)·프롬프트 생성', () {
    final store = MythBookmarkStore();
    final stories = sampleMythStories();

    expect(store.toggleStory(stories[0]), isTrue); // 용두암 (제주시, 바다·바람)
    expect(store.toggleStory(stories[1]), isTrue); // 성산일출봉 (동부, 신당·본풀이)
    expect(store.count, 2);

    final byRegion = store.groupByRegion();
    expect(byRegion.map((g) => g.label), ['제주시', '동부']);

    final byTheme = store.groupByTheme();
    expect(byTheme.map((g) => g.label), containsAll(['바다·바람', '신당·본풀이']));

    final prompt = MythBookmarkStore.buildPrompt(store.items, groupLabel: '제주시');
    expect(prompt, contains('[제주시]'));
    expect(prompt, contains('용두암'));

    expect(store.toggleStory(stories[0]), isFalse);
    expect(store.count, 1);
  });

  test('AppStrings: 5개 국어 모두 탭·권역·주제·로그인 안내 문구가 채워져 있다', () {
    for (final lang in AppLang.values) {
      final s = AppStrings.of(lang);
      expect(s.tabLabels.length, 6);
      expect(s.brandName, isNotEmpty);
      expect(s.loginNeedTitle, isNotEmpty);
      expect(s.regionLabel('제주시'), isNotEmpty);
      expect(s.themeLabel('바다·바람'), isNotEmpty);
    }
    expect(AppStrings.of(AppLang.en).tabLabels.first, 'Home');
    expect(AppStrings.of(AppLang.ja).regionLabel('제주시'), '済州市');
  });

  testWidgets('탐색에서 설화를 찜하면 내 여행(마이페이지)에서 위치별·내용별로 보인다', (tester) async {
    tester.view.physicalSize = const Size(420, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(JejuApp(api: FakeApi(), auth: AuthService.disabled()));
    await tester.pumpAndSettle();

    await tester.tap(find.text('탐색'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('찜').first);
    await tester.pumpAndSettle();
    expect(find.text('찜함'), findsOneWidget);

    await tester.tap(find.text('내 여행'));
    await tester.pumpAndSettle();

    expect(find.text('로그인이 필요해요'), findsOneWidget);
    expect(find.text('내가 찜한 설화 (1)'), findsOneWidget);
    expect(find.text('용두암'), findsOneWidget);

    await tester.tap(find.text('설화 내용별'));
    await tester.pumpAndSettle();
    expect(find.text('바다·바람 (1)'), findsOneWidget);
  });
}
