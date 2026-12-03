import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../legend.dart';
import '../models/legend.dart';
import 'safe_notifier.dart';

/// 신화 여행 코스 지도 화면의 상태: 설화·패키지를 불러오고, 지금 고른 코스를 들고 있습니다.
/// 불러오기만 하고 그리기는 화면이 합니다(서버 호출은 [ApiClient] 를 통해서만).
class LegendController extends ChangeNotifier with SafeNotifier {
  LegendController({required this.api});
  final ApiClient api;

  bool loading = true;
  String? error;
  LegendGuide? data;

  /// 지금 고른 패키지 id. null 이면 "전체"(코스 선 없이 모든 설화 핀만).
  String? selectedId;

  Future<void> load() async {
    loading = true;
    error = null;
    notifyListeners();
    try {
      data = await api.getLegends();
    } on ApiException catch (e) {
      if (isDisposed) return;
      error = e.message;
    }
    if (isDisposed) return;
    loading = false;
    notifyListeners();
  }

  /// 지도에 찍을 수 있는(위치가 있는) 설화만.
  List<LegendCard> get located => locatedLegends(data?.legends ?? const []);

  List<LegendPackage> get packages => data?.packages ?? const [];

  /// 지금 고른 패키지(없으면 null). 같은 id 를 다시 누르면 선택을 풀도록 화면이 null 을 보냅니다.
  LegendPackage? get selected {
    final id = selectedId;
    if (id == null) return null;
    for (final p in packages) {
      if (p.id == id) return p;
    }
    return null;
  }

  void select(String? id) {
    selectedId = id;
    notifyListeners();
  }

  /// 고른 코스의 경유지 가운데 위치가 있는 설화만, 코스 순서대로. 지도의 선·순번에 씁니다.
  List<LegendCard> routeOf(LegendPackage pkg) {
    final byId = {for (final lg in data?.legends ?? const <LegendCard>[]) lg.id: lg};
    final out = <LegendCard>[];
    for (final stop in pkg.stops) {
      final lg = byId[stop.ref];
      if (lg != null && lg.hasLocation) out.add(lg);
    }
    return out;
  }
}
