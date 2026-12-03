// 설화 화면의 계산. 화면 없이 테스트할 수 있게 순수 함수로 뺐습니다.
// 거리·소요시간은 직선거리로 어림한 대략값이라, 화면에서도 "약"으로 보여 줍니다.
import 'models/legend.dart';

/// 분을 "1시간 20분" · "45분"처럼. 0 이하면 빈 글자.
String driveTimeText(int minutes) {
  if (minutes <= 0) return '';
  final h = minutes ~/ 60;
  final m = minutes % 60;
  if (h == 0) return '$m분';
  if (m == 0) return '$h시간';
  return '$h시간 $m분';
}

/// 구간 한 개를 한 줄로. 배·등반 구간은 "배"·"등반"(+메모)로,
/// 그 밖에는 "직선 6.1km · 차 약 10분"으로 보여 줍니다.
String segmentLabel(LegendSegment seg) {
  final mode = seg.mode;
  if (mode != null && mode.isNotEmpty) {
    return (seg.note != null && seg.note!.isNotEmpty) ? '$mode · ${seg.note}' : mode;
  }
  final parts = <String>[];
  if (seg.straightKm != null) parts.add('직선 ${seg.straightKm}km');
  if (seg.driveEstMin != null) parts.add('차 약 ${driveTimeText(seg.driveEstMin!)}');
  final line = parts.join(' · ');
  if (seg.note != null && seg.note!.isNotEmpty) return line.isEmpty ? seg.note! : '$line · ${seg.note}';
  return line;
}

/// 패키지의 이동 합계를 한 줄로. 배·등반뿐인 코스는 차로 합계가 0 이라 메모만 보여 줍니다.
String totalLabel(LegendTotal total) {
  if (total.driveEstMin <= 0) return total.note;
  return '차로 합계 약 ${driveTimeText(total.driveEstMin)} · 직선 ${total.straightKm}km';
}

/// 지도에 그릴 수 있는 설화만(위치가 둘 다 있는 것).
List<LegendCard> locatedLegends(List<LegendCard> legends) => legends.where((lg) => lg.hasLocation).toList();

/// 설화에 나오는 지역 목록(중복 없이, 처음 나온 순서대로).
List<String> legendRegions(List<LegendCard> legends) {
  final seen = <String>[];
  for (final lg in legends) {
    if (!seen.contains(lg.region)) seen.add(lg.region);
  }
  return seen;
}
