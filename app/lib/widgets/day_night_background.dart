// 화면 뒤에 까는 낮→밤 배경과 밤 영역의 별. 별은 성능을 위해 소수만, 깜빡이지 않게 그립니다(docs/design.md).
import 'package:flutter/material.dart';

import '../day_night.dart';
import '../theme.dart';

class DayNightBackground extends StatelessWidget {
  const DayNightBackground({super.key, required this.child});

  final Widget child;

  static final _stars = starField(24);

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(gradient: dayNightGradient()),
      child: CustomPaint(
        painter: _StarPainter(_stars),
        child: child,
      ),
    );
  }
}

class _StarPainter extends CustomPainter {
  _StarPainter(this.stars);

  final List<Star> stars;

  @override
  void paint(Canvas canvas, Size size) {
    final cold = Paint()..color = AppColors.star.withValues(alpha: 0.8);
    final warm = Paint()..color = AppColors.starWarm.withValues(alpha: 0.9);
    for (final s in stars) {
      canvas.drawCircle(Offset(s.x * size.width, s.y * size.height), s.radius, s.warm ? warm : cold);
    }
  }

  // 별 자리는 바뀌지 않으므로 다시 그릴 필요가 없습니다.
  @override
  bool shouldRepaint(_StarPainter old) => false;
}

/// 배경 색이 어느 높이에 걸려도 글자가 읽히도록 까는 흰 판(낮 카드).
class SkyPanel extends StatelessWidget {
  const SkyPanel({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(4), // 안에 든 안내 위젯이 이미 넉넉한 여백을 가집니다.
      decoration: BoxDecoration(
        color: AppColors.surface.withValues(alpha: 0.92),
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      // 안내 위젯들은 안에서 Center 로 남은 높이를 다 차지하려 해서, 세로만 풀어 내용 높이만큼만 판이 되게 합니다.
      child: UnconstrainedBox(constrainedAxis: Axis.horizontal, child: child),
    );
  }
}

/// 긴 읽기 화면(상세 등)용 흰 판. 남은 높이를 다 채워, 안의 긴 글이 배경색 위에서도 늘 읽히게 합니다.
/// 둘레 여백만큼 낮→밤 배경이 테두리처럼 비쳐, 흰 판이 바다 위에 뜬 듯 보입니다.
class SkySheet extends StatelessWidget {
  const SkySheet({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(AppRadius.card),
        child: ColoredBox(
          color: AppColors.surface.withValues(alpha: 0.96),
          child: child,
        ),
      ),
    );
  }
}
