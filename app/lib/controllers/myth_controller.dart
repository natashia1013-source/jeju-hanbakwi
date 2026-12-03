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
  int _limit = pageSize;

  List<MythStory> get _stories => data?.stories ?? const [];

  /// 지금 종류로 거른 이야기 전부.
  List<MythStory> get filteredStories => storiesByKind(_stories, kind);

  /// 화면에 실제로 보여 줄 이야기(더 보기 전까지 잘라서).
  List<MythStory> get visibleStories {
    final list = filteredStories;
    return list.length <= _limit ? list : list.sublist(0, _limit);
  }

  /// 종류 칩에 붙일 개수.
  int countOfKind(String k) => storiesByKind(_stories, k).length;

  /// 아직 더 보여 줄 이야기가 있는지, 몇 개 남았는지.
  int get remaining => (filteredStories.length - _limit).clamp(0, filteredStories.length);
  bool get hasMore => remaining > 0;

  Future<void> load() async {
    final mine = ++_seq;
    loading = true;
    error = null;
    notifyListeners();
    try {
      final value = await api.getMythData();
      if (isDisposed || mine != _seq) return;
      data = value;
    } on ApiException catch (e) {
      if (isDisposed || mine != _seq) return;
      error = e.message;
    }
    loading = false;
    notifyListeners();
  }

  /// 종류를 바꾸면 목록이 달라지므로 "더 보기"를 처음으로 되돌립니다.
  void setKind(String value) {
    if (value == kind) return;
    kind = value;
    _limit = pageSize;
    notifyListeners();
  }

  void showMore() {
    _limit += pageSize;
    notifyListeners();
  }
}
