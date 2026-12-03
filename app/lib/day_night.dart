// 몽환 제주의 시그니처 배경 — 화면 위는 낮, 아래로 갈수록 노을을 지나 별이 뜨는 밤바다.
// 색 값은 theme.dart 에만 있고, 여기서는 "어느 높이에 어느 색"인지와 별 자리만 정합니다(웹 lib/dayNight.ts 와 같은 규칙).
import 'package:flutter/painting.dart';

import 'theme.dart';

/// 그라데이션 한 칸: 색과 위에서부터의 위치(0~1).
typedef Stop = ({Color color, double at});

/// 위(0)에서 아래(1)로. 낮과 밤 사이에 twilight 구간을 넉넉히 둬서 경계가 끊기지 않게 합니다.
const List<Stop> dayNightStops = [
  (color: AppColors.daySky, at: 0.00),
  (color: AppColors.daySky2, at: 0.11),
  (color: AppColors.sea, at: 0.22),
  (color: AppColors.secondary, at: 0.33),
  (color: AppColors.twilight, at: 0.46),
  (color: AppColors.duskDeep, at: 0.58),
  (color: AppColors.nightSea, at: 0.70),
  (color: AppColors.night, at: 0.82),
  (color: AppColors.nightDeep, at: 0.92),
  (color: AppColors.midnight, at: 1.00),
];

/// 화면 배경으로 쓰는 세로 그라데이션.
LinearGradient dayNightGradient() => LinearGradient(
      begin: Alignment.topCenter,
      end: Alignment.bottomCenter,
      colors: [for (final s in dayNightStops) s.color],
      stops: [for (final s in dayNightStops) s.at],
    );

/// 별 하나: 위치(0~1 비율), 반지름(논리 픽셀), 따뜻한 별빛인지.
typedef Star = ({double x, double y, double radius, bool warm});

/// 별이 뜨기 시작하는 높이(비율). 밤 영역(아래 약 25%)에만 뜹니다.
const double starTop = 0.75;

/// 밤 영역에 뿌릴 별 목록. 같은 seed 면 늘 같은 자리라 다시 그려도 별이 튀지 않습니다(Random 을 쓰지 않는 이유).
/// 앱은 성능을 위해 별을 소수만, 깜빡이지 않게 둡니다(docs/design.md).
List<Star> starField(int count, {int seed = 7}) {
  var state = seed & 0xFFFFFFFF;
  if (state == 0) state = 1;
  // 간단한 의사난수(xorshift 32비트). 0 이상 1 미만.
  double next() {
    state ^= (state << 13) & 0xFFFFFFFF;
    state ^= state >> 17;
    state ^= (state << 5) & 0xFFFFFFFF;
    return state / 4294967296;
  }

  return [
    for (var i = 0; i < count; i++)
      (
        x: next(),
        y: starTop + next() * (1 - starTop),
        radius: next() < 0.2 ? 1.5 : 1.0,
        warm: next() < 0.25,
      ),
  ];
}
