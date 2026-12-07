import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../models/myth.dart';
import 'safe_notifier.dart';

/// 탐색 화면의 검색 조건과 서버에서 받은 설화 페이지를 관리합니다.
/// 위젯을 쓰지 않으므로 화면 없이 단위 테스트할 수 있습니다.
class ExploreController extends ChangeNotifier with SafeNotifier {
  ExploreController({required this.api});

  final ApiClient api;

  // ---- 받은 데이터 ----
  List<MythStory> _stories = const [];
  bool loading = true;
  bool loadingMore = false;
  String? error;
  String? moreError;
  String? _cursor;
  int total = 0;
  int _seq = 0; // 요청 번호. 빠른 재요청 때 늦게 온 옛 응답이 덮어쓰지 못하게.

  // ---- 거르는 조건 ----
  String query = '';
  String? region; // null = 아무 지역도 안 고름(전체)

  List<MythStory> get visible => _stories;
  bool get hasMore => _cursor != null;

  Future<void> load() => _loadPage();

  Future<void> showMore() async {
    if (loading || loadingMore || _cursor == null) return;
    await _loadPage(cursor: _cursor);
  }

  Future<void> _loadPage({String? cursor}) async {
    final mine = ++_seq;
    final append = cursor != null;
    if (!append) {
      _stories = const [];
      _cursor = null;
      total = 0;
      error = null;
    }
    loading = !append;
    loadingMore = append;
    moreError = null;
    notifyListeners();
    try {
      final value = await api.getMythStoryPage(area: region, q: query, cursor: cursor);
      if (isDisposed || mine != _seq) return;
      final existing = _stories.map((story) => story.id).toSet();
      _stories = [..._stories, ...value.stories.where((story) => existing.add(story.id))];
      _cursor = value.nextCursor;
      total = value.total;
    } on ApiException catch (e) {
      if (isDisposed || mine != _seq) return;
      if (append) {
        moreError = e.message;
      } else {
        error = e.message;
      }
    }
    loading = false;
    loadingMore = false;
    notifyListeners();
  }

  Future<void> search(String text) {
    query = text;
    return load();
  }

  /// 같은 지역을 다시 누르면 선택을 풀어 전체를 보여 줍니다(null).
  Future<void> setRegion(String? value) {
    region = value;
    return load();
  }

  /// 홈에서 "이 조건으로 찾아 줘" 하고 보낸 요청(검색어 · 지역)을 받아 화면을 거릅니다.
  Future<void> applyRequest({String? q, String? region}) {
    query = q ?? '';
    this.region = region;
    return load();
  }
}
