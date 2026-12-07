import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/controllers/explore_controller.dart';
import 'package:jeju_hanbakwi/models/myth.dart';

import '../support.dart';

void main() {
  test('load: 설화를 받아 전체를 보여 준다', () async {
    final c = ExploreController(api: FakeApi());
    expect(c.loading, true);

    await c.load();

    expect(c.loading, false);
    expect(c.error, isNull);
    expect(c.visible.length, 3);
  });

  test('커서로 다음 설화를 붙이고 새 검색은 첫 페이지부터 받는다', () async {
    final stories = List.generate(21, (i) => MythStory.fromJson({
      'id': 'story-$i', 'title': i == 20 ? '바다 별' : '바다 이야기', 'kind': '전설', 'hero': '바다',
    }));
    final c = ExploreController(api: FakeApi(mythStories: stories));
    await c.load();
    expect(c.visible.length, 18);
    expect(c.total, 21);
    expect(c.hasMore, true);
    await c.showMore();
    expect(c.visible.map((story) => story.id).toSet().length, 21);
    expect(c.hasMore, false);
    await c.search('바다 별');
    expect(c.visible.single.id, 'story-20');
    expect(c.total, 1);
  });

  test('지역 권역으로 거른다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.setRegion('제주시');
    expect(c.visible.map((s) => s.id), ['yongduam']);

    await c.setRegion('동부');
    expect(c.visible.map((s) => s.id), ['seongsan']);
  });

  test('"섬 전체"는 특정 장소(권역)가 없는 이야기만 보여 준다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.setRegion('섬 전체');
    expect(c.visible.map((s) => s.id), ['yeongdeung']);
  });

  test('같은 지역을 다시 눌러 선택을 풀면(null) 전체로 돌아온다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.setRegion('제주시');
    expect(c.visible.length, 1);
    await c.setRegion(null);
    expect(c.visible.length, 3);
  });

  test('검색은 제목·주인공·장소·낱말에서 찾고, 띄어쓰기를 무시한다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.search('바다'); // seongsan 의 낱말
    expect(c.visible.map((s) => s.id), ['seongsan']);

    await c.search('용 두 암'); // 용두암 전설(제목) — 띄어쓰기 무시
    expect(c.visible.map((s) => s.id), ['yongduam']);

    await c.search('');
    expect(c.visible.length, 3);
  });

  test('지역과 검색을 함께 걸러 둘 다 맞는 것만 남는다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.setRegion('제주시'); // yongduam 만
    await c.search('바다'); // 제주시에는 바다 이야기가 없음
    expect(c.visible, isEmpty);
  });

  test('applyRequest: 홈이 보낸 지역·검색으로 거른다', () async {
    final c = ExploreController(api: FakeApi());
    await c.load();

    await c.applyRequest(region: '동부');
    expect(c.region, '동부');
    expect(c.visible.map((s) => s.id), ['seongsan']);

    await c.applyRequest(q: '바람');
    expect(c.region, isNull); // 지역은 비우고 새 검색
    expect(c.query, '바람');
    expect(c.visible.map((s) => s.id), ['yeongdeung']);
  });

  test('불러오기에 실패하면 오류 문구를 갖고, 다시 불러오면 지워진다', () async {
    final api = FakeApi(failSpots: true);
    final c = ExploreController(api: api);
    await c.load();

    expect(c.error, contains('서버에 연결할 수 없어요'));
    expect(c.loading, false);
    expect(c.visible, isEmpty);

    api.failSpots = false;
    await c.load();
    expect(c.error, isNull);
    expect(c.visible.length, 3);
  });
}
