import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/models/myth.dart';
import 'package:jeju_hanbakwi/screens/story_detail_screen.dart';
import 'package:jeju_hanbakwi/theme.dart';

/// 설화 상세 화면은 AppScope 없이도 떠야 합니다(이야기 하나만 받아 보여 주는 읽기 화면).
Future<void> pumpDetail(WidgetTester tester, MythStory story) async {
  tester.view.physicalSize = const Size(400, 1200);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(MaterialApp(theme: buildTheme(), home: StoryDetailScreen(story: story)));
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('장소가 있는 이야기: 권역·종류·주인공, 제목, 본문 전체, 낱말, 주의, 출처가 보인다', (tester) async {
    final story = MythStory.fromJson({
      'id': 'yongduam',
      'title': '용두암 전설',
      'kind': '전설',
      'hero': '용',
      'place': '용두암',
      'area': '제주시',
      'summary': '용이 되려다 굳어 버린 바위',
      'story': '옛날 한 마리 용이 하늘로 오르려다 돌이 되었다.',
      'keywords': ['용암', '바다'],
      'caution': '파도가 센 날은 바위에 가까이 가지 마세요.',
      'sources': [
        {'title': '나무위키', 'url': 'https://example.com'},
      ],
      'image_url': null,
      'image_alt': '그림',
    });
    await pumpDetail(tester, story);

    expect(find.textContaining('제주시 · 전설 · 용'), findsOneWidget); // 권역 · 종류 · 주인공
    expect(find.text('용두암 전설'), findsOneWidget); // 이야기 제목(장소 아래)
    expect(find.text('옛날 한 마리 용이 하늘로 오르려다 돌이 되었다.'), findsOneWidget); // 본문 전체
    expect(find.text('#용암'), findsOneWidget); // 낱말 칩
    expect(find.textContaining('파도가 센 날'), findsOneWidget); // 주의 안내
    expect(find.textContaining('나무위키'), findsOneWidget); // 출처
  });

  testWidgets('장소가 없는 이야기(섬 전체): 제목을 큰 제목으로, 권역은 "섬 전체"', (tester) async {
    final story = MythStory.fromJson({
      'id': 'yeongdeung',
      'title': '영등할망',
      'kind': '민속신앙',
      'hero': '영등할망',
      'summary': '바람을 몰고 오는 바다의 여신',
      'story': '음력 이월, 영등할망이 섬에 머문다.',
      'image_alt': '그림',
    });
    await pumpDetail(tester, story);

    expect(find.text('영등할망'), findsOneWidget); // 장소가 없으니 제목이 큰 제목
    expect(find.textContaining('섬 전체 · 민속신앙'), findsOneWidget); // 권역 없으면 섬 전체
    expect(find.text('음력 이월, 영등할망이 섬에 머문다.'), findsOneWidget);
  });
}
