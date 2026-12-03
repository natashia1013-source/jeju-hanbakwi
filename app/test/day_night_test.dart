import 'package:flutter/painting.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/day_night.dart';
import 'package:jeju_hanbakwi/theme.dart';

void main() {
  group('낮→밤 그라데이션', () {
    test('맨 위는 낮 하늘, 맨 아래는 자정, 위치는 위에서 아래로만 커진다', () {
      expect(dayNightStops.first.color, AppColors.daySky);
      expect(dayNightStops.first.at, 0);
      expect(dayNightStops.last.color, AppColors.midnight);
      expect(dayNightStops.last.at, 1);
      for (var i = 1; i < dayNightStops.length; i++) {
        expect(dayNightStops[i].at, greaterThan(dayNightStops[i - 1].at));
      }
    });

    test('웹과 같은 10단계, 노을 틸 이음은 46% 자리', () {
      expect(dayNightStops, hasLength(10));
      expect(dayNightStops.firstWhere((s) => s.color == AppColors.twilight).at, 0.46);
    });

    test('그라데이션의 색·위치 개수가 같고 위→아래 방향', () {
      final g = dayNightGradient();
      expect(g.colors.length, g.stops!.length);
      expect(g.begin, Alignment.topCenter);
      expect(g.end, Alignment.bottomCenter);
    });

    test('바다 틸은 새 값(#0E8F86)', () {
      expect(AppColors.secondary.toARGB32(), 0xFF0E8F86);
    });
  });

  group('별 뿌리기', () {
    test('요청한 개수만큼, 모두 밤 영역(아래 25%) 안', () {
      final stars = starField(30);
      expect(stars, hasLength(30));
      for (final s in stars) {
        expect(s.y, inInclusiveRange(starTop, 1));
        expect(s.x, inInclusiveRange(0, 1));
      }
    });

    test('같은 seed 면 같은 자리, 다른 seed 면 다른 자리', () {
      expect(starField(10, seed: 3), starField(10, seed: 3));
      expect(starField(10, seed: 3), isNot(starField(10, seed: 4)));
    });

    test('따뜻한 별빛과 찬 별빛이 섞이고, 0개면 빈 목록', () {
      final stars = starField(40);
      expect(stars.any((s) => s.warm), isTrue);
      expect(stars.any((s) => !s.warm), isTrue);
      expect(starField(0), isEmpty);
    });
  });
}
