import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/legend_controller.dart';
import '../legend.dart';
import '../models/legend.dart';
import '../theme.dart';
import '../widgets/legend_map.dart';
import '../widgets/state_views.dart';

/// 신화 여행 코스 지도: 제주 관광지에 얽힌 설화를 지도에 찍고,
/// 코스를 고르면 경유지를 선으로 이어 보여 줍니다. (불러오기는 [LegendController])
class LegendMapScreen extends StatefulWidget {
  const LegendMapScreen({super.key});

  @override
  State<LegendMapScreen> createState() => _LegendMapScreenState();
}

class _LegendMapScreenState extends State<LegendMapScreen> {
  late final LegendController _controller;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _controller = LegendController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: CenteredBody(
        child: ListenableBuilder(
          listenable: _controller,
          builder: (context, _) {
            final c = _controller;
            if (c.loading) return const LoadingView();
            if (c.error != null) return ErrorView(message: c.error!, onRetry: c.load);
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _header(context),
                _packageChips(c),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(AppRadius.card),
                      child: LegendMap(
                        legends: c.located,
                        route: c.selected == null ? const [] : c.routeOf(c.selected!),
                        onTap: (lg) => _showLegendSheet(context, lg),
                      ),
                    ),
                  ),
                ),
                if (c.selected != null) _coursePanel(context, c),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _header(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            '신화 여행 코스',
            style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 2),
          const Text(
            '관광지에 얽힌 설화를 지도에서 둘러보세요. 코스를 고르면 동선이 이어집니다.',
            style: TextStyle(color: AppColors.muted, fontSize: 13),
          ),
        ],
      ),
    );
  }

  // "전체" + 패키지별 칩. 고른 코스를 다시 누르면 전체로 돌아갑니다.
  Widget _packageChips(LegendController c) {
    return SizedBox(
      height: 48,
      child: ListView(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        children: [
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: ChoiceChip(
              label: const Text('전체'),
              selected: c.selectedId == null,
              onSelected: (_) => c.select(null),
            ),
          ),
          for (final p in c.packages)
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(p.theme.isNotEmpty ? p.theme : p.title),
                selected: c.selectedId == p.id,
                // 같은 칩을 다시 누르면 선택 해제(전체로)
                onSelected: (on) => c.select(on ? p.id : null),
              ),
            ),
        ],
      ),
    );
  }

  // 고른 코스의 경유지·구간·합계. 지도를 가리지 않게 화면 아래 일부만 차지하고 안에서 스크롤합니다.
  Widget _coursePanel(BuildContext context, LegendController c) {
    final pkg = c.selected!;
    return Container(
      constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * 0.34),
      width: double.infinity,
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(top: BorderSide(color: AppColors.line)),
      ),
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(pkg.title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 2),
            Text('${pkg.region} · ${pkg.duration}', style: const TextStyle(color: AppColors.secondary, fontSize: 13)),
            const SizedBox(height: 6),
            Text(pkg.story, style: const TextStyle(color: AppColors.muted, fontSize: 13)),
            const SizedBox(height: 12),
            for (var i = 0; i < pkg.stops.length; i++) _stopRow(pkg, i),
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(AppRadius.card)),
              child: Text(totalLabel(pkg.landTotal), style: const TextStyle(color: AppColors.muted, fontSize: 12)),
            ),
          ],
        ),
      ),
    );
  }

  Widget _stopRow(LegendPackage pkg, int i) {
    final stop = pkg.stops[i];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 24,
              height: 24,
              margin: const EdgeInsets.only(top: 1),
              decoration: const BoxDecoration(color: AppColors.secondary, shape: BoxShape.circle),
              alignment: Alignment.center,
              child: Text('${i + 1}', style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700)),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(stop.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                  Text('${stop.subtitle} · ${stop.type}', style: const TextStyle(color: AppColors.muted, fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
        // 다음 경유지로 가는 구간(거리·시간 또는 배·등반)
        if (i < pkg.segments.length)
          Padding(
            padding: const EdgeInsets.only(left: 11, top: 2, bottom: 2),
            child: Row(
              children: [
                const Icon(Icons.arrow_downward, size: 14, color: AppColors.muted),
                const SizedBox(width: 8),
                Expanded(child: Text(segmentLabel(pkg.segments[i]), style: const TextStyle(color: AppColors.muted, fontSize: 12))),
              ],
            ),
          ),
      ],
    );
  }

  // 핀을 누르면 그 설화를 사진 속 카드 양식(① 위치 ② 관람 포인트 ③ 이어지는 곳)으로 보여 줍니다.
  void _showLegendSheet(BuildContext context, LegendCard lg) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      showDragHandle: true,
      builder: (sheetContext) => DraggableScrollableSheet(
        expand: false,
        initialChildSize: 0.6,
        minChildSize: 0.3,
        maxChildSize: 0.9,
        builder: (context, scrollController) => ListView(
          controller: scrollController,
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
          children: [
            // 설화 삽화(있으면). 일부는 외부 도구로 만든 AI 그림이라 출처를 함께 밝힙니다.
            if (lg.image != null && lg.image!.isNotEmpty) ...[
              ClipRRect(
                borderRadius: BorderRadius.circular(AppRadius.card),
                child: AspectRatio(
                  aspectRatio: 16 / 9,
                  child: Image.network(
                    lg.image!,
                    fit: BoxFit.cover,
                    loadingBuilder: (c, child, p) => p == null ? child : _imageFallback(lg),
                    errorBuilder: (c, e, s) => _imageFallback(lg),
                  ),
                ),
              ),
              if (lg.imageCredit != null && lg.imageCredit!.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 4),
                  child: Text('그림: ${lg.imageCredit}', style: const TextStyle(color: AppColors.muted, fontSize: 11)),
                ),
              const SizedBox(height: 12),
            ],
            Row(
              children: [
                if (lg.badge.isNotEmpty)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                    decoration: BoxDecoration(color: AppColors.secondary, borderRadius: BorderRadius.circular(AppRadius.pill)),
                    child: Text(lg.badge, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700)),
                  ),
                const SizedBox(width: 8),
                Expanded(child: Text('${lg.region} · ${lg.type}', style: const TextStyle(color: AppColors.secondary, fontSize: 13))),
              ],
            ),
            const SizedBox(height: 8),
            Text(lg.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
            if (lg.subtitle.isNotEmpty) Text(lg.subtitle, style: const TextStyle(color: AppColors.muted)),
            const SizedBox(height: 10),
            if (lg.oneline.isNotEmpty) Text(lg.oneline, style: const TextStyle(fontWeight: FontWeight.w600)),
            const SizedBox(height: 6),
            if (lg.body.isNotEmpty) Text(lg.body, style: const TextStyle(color: AppColors.muted, height: 1.5)),
            const SizedBox(height: 14),
            _sheetBlock('① 위치와 장소', [
              if (lg.location.isNotEmpty) lg.location,
              if (lg.addr != null && lg.addr!.isNotEmpty) lg.addr!,
              if (lg.coordApprox) '※ 관광지와 짝이 없어 위치는 대략값입니다.',
            ]),
            _sheetBlock('② 관람 포인트', lg.viewPoints),
            if (lg.next.isNotEmpty)
              _sheetBlock('③ 이어지는 곳 · 다른 이야기', [for (final n in lg.next) '${n.place} — ${n.why}']),
            const SizedBox(height: 6),
            if (lg.source.isNotEmpty) Text('출처: ${lg.source}', style: const TextStyle(color: AppColors.muted, fontSize: 12)),
          ],
        ),
      ),
    );
  }

  // 삽화를 못 받을 때(네트워크 실패·없음) 깔아 두는 테마 색 대체 그림. 태그로 바다·오름·그 밖을 나눕니다.
  Widget _imageFallback(LegendCard lg) {
    final sea = lg.tags.contains('바다');
    final green = lg.tags.contains('오름') || lg.tags.contains('숲') || lg.tags.contains('한라산');
    final colors = sea
        ? const [Color(0xFFCCEFEA), Color(0xFF7CC8BF)]
        : green
            ? const [Color(0xFFDDEFD2), Color(0xFF9CCB8A)]
            : const [Color(0xFFFFE4CF), Color(0xFFF3D7B5)];
    final icon = sea
        ? Icons.waves
        : green
            ? Icons.park
            : Icons.landscape;
    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight, colors: colors),
      ),
      child: Center(child: Icon(icon, size: 36, color: AppColors.ink.withValues(alpha: 0.35))),
    );
  }

  Widget _sheetBlock(String title, List<String> lines) {
    if (lines.isEmpty) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.secondary)),
          const SizedBox(height: 4),
          for (final line in lines)
            Padding(
              padding: const EdgeInsets.only(bottom: 2),
              child: Text('· $line', style: const TextStyle(color: AppColors.muted, height: 1.4)),
            ),
        ],
      ),
    );
  }
}
