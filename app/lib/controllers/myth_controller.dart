import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/myth.dart';
import '../myth_logic.dart';
import 'safe_notifier.dart';

/// 신화 화면의 상태: 세 가지 데이터를 한꺼번에 불러오고, 이야기 종류 칩과 "더 보기"를 들고 있습니다.
/// (기업 주제의 _Loader 와 같은 로딩·오류·값 틀을 쓰되, 종류 필터가 있어 따로 둡니다.)
class MythController extends ChangeNotifier with SafeNotifier {
  MythController({required this.api});
  final ApiClient api;

  bool loading = true;
  String? error;
  MythData? data;
  int _seq = 0; // 요청 번호. 빠른 재요청 때 늦게 온 옛 응답이 덮어쓰지 못하게.

  /// 선택된 이야기 종류 칩(전체 · 본풀이 · 전설 · 민속신앙).
  String kind = '전체';

  /// 이야기 카드를 처음 몇 개 보여 줄지. "더 보기" 로 9개씩 늘립니다.
  static const int pageSize = 9;
  List<MythStory> visibleStories = const [];
  String? _cursor;
  int _storySeq = 0;
  bool storiesLoading = false;
  String? storiesError;

  int countOfKind(String k) {
    final current = data;
    if (current == null) return 0;
    if (current.storyKindCounts.isEmpty) return storiesByKind(current.stories, k).length;
    if (k == '전체') return current.storyKindCounts.values.fold(0, (sum, count) => sum + count);
    return current.storyKindCounts[k] ?? 0;
  }

  int get remaining => (countOfKind(kind) - visibleStories.length).clamp(0, countOfKind(kind));
  bool get hasMore => _cursor != null;

  Future<void> load() async {
    final mine = ++_seq;
    _storySeq++;
    loading = true;
    error = null;
    notifyListeners();
    try {
      final value = await api.getMythData();
      if (isDisposed || mine != _seq) return;
      data = value;
      kind = '전체';
      visibleStories = value.stories;
      _cursor = value.nextStoryCursor;
      storiesLoading = false;
      storiesError = null;
    } on ApiException catch (e) {
      if (isDisposed || mine != _seq) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  /// 종류를 바꾸면 목록이 달라지므로 "더 보기"를 처음으로 되돌립니다.
  Future<void> setKind(String value) async {
    if (value == kind) return;
    kind = value;
    await _loadStories();
  }

  Future<void> showMore() async {
    if (storiesLoading || !hasMore) return;
    await _loadStories(cursor: _cursor);
  }

  Future<void> retryStories() => _loadStories(cursor: _cursor);

  Future<void> _loadStories({String? cursor}) async {
    final mine = ++_storySeq;
    if (cursor == null) {
      visibleStories = const [];
      _cursor = null;
    }
    storiesError = null;
    storiesLoading = true;
    notifyListeners();
    try {
      final page = await api.getMythStoryPage(kind: kind == '전체' ? null : kind, cursor: cursor, limit: pageSize);
      if (isDisposed || mine != _storySeq) return;
      final existing = visibleStories.map((story) => story.id).toSet();
      visibleStories = [...visibleStories, ...page.stories.where((story) => existing.add(story.id))];
      _cursor = page.nextCursor;
    } on ApiException catch (e) {
      if (isDisposed || mine != _storySeq) return;
      storiesError = e.message;
    }
    storiesLoading = false;
    notifyListeners();
  }
}
