import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/home_controller.dart';
import '../i18n.dart';
import '../models/myth.dart';
import '../theme.dart';
import '../widgets/spot_card.dart';
import '../widgets/state_views.dart';
import 'spot_detail_screen.dart';

/// 홈 화면: 인사 + 검색 → 지역으로 찾기(탐색) → 신화 여행 입구(검정 배너) → "지금 가기 좋은 곳".
/// 웹 /home 화면을 앱으로 옮긴 것으로, 이 서비스의 주제인 신화 여행으로 들어가는 입구를 가운데에 둡니다.
/// 불러오기는 [HomeController] 가 하고, 이 화면은 그리기만 합니다.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _search = TextEditingController();
  late final HomeController _controller;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로, 처음 한 번만 여기서 불러옵니다.
    if (_started) return;
    _started = true;
    _controller = HomeController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _controller.dispose();
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return SafeArea(
      child: ListenableBuilder(
        listenable: Listenable.merge([_controller, scope.lang]),
        builder: (context, _) {
          final s = scope.lang.t;
          return _controller.loading
              ? const LoadingView()
              : _controller.error != null
              ? ErrorView(message: _controller.error!, onRetry: _controller.load)
              : RefreshIndicator(
                  onRefresh: _controller.load,
                  child: CenteredBody(
                    child: ListView(
                      children: [
                        DecoratedBox(
                          decoration: const BoxDecoration(color: AppColors.daySky),
                          child: Padding(
                            padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.end,
                                  children: [LangMenuButton(controller: scope.lang)],
                                ),
                                Center(child: Image.asset('assets/myth/badangi.png', width: 168, height: 86)),
                                const SizedBox(height: 8),
                                Text(s.tagline, style: const TextStyle(color: AppColors.ink, fontWeight: FontWeight.w600)),
                                const SizedBox(height: 6),
                                Text(
                                  s.greeting,
                                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w800),
                                ),
                                const SizedBox(height: 8),
                                Text(s.description, style: const TextStyle(fontSize: 15, height: 1.5, color: AppColors.ink)),
                                const SizedBox(height: 16),
                                SearchPill(
                                  controller: _search,
                                  hint: s.searchHint,
                                  onSubmitted: (text) => scope.shell.goExplore(q: text),
                                ),
                                const SizedBox(height: 28),
                                Text(
                                  s.regionsTitle,
                                  style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800),
                                ),
                                const SizedBox(height: 12),
                                _regionChips(scope, s),
                                const SizedBox(height: 28),
                                _mythBanner(scope, s),
                                const SizedBox(height: 28),
                                Text(
                                  s.recommendedTitle,
                                  style: Theme.of(context).textTheme.titleLarge?.copyWith(
                                    fontWeight: FontWeight.w800,
                                    color: AppColors.ink,
                                  ),
                                ),
                                const SizedBox(height: 12),
                                _spotList(),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
        },
      ),
    );
  }

  /// 지역 칩을 누르면 탐색 탭으로 가서 그 권역의 설화를 보여 줍니다.
  Widget _regionChips(AppScope scope, AppStrings s) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final r in mythRegions)
          ActionChip(label: Text(s.regionLabel(r)), onPressed: () => scope.shell.goExplore(region: r)),
      ],
    );
  }

  /// 이 서비스의 주제인 신화 여행으로 들어가는 입구. 신화 화면 첫 장면과 같은 문장·검정 바탕입니다.
  Widget _mythBanner(AppScope scope, AppStrings s) {
    return Material(
      color: AppColors.midnight,
      borderRadius: BorderRadius.circular(28),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: () => scope.shell.goTab(2),
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(s.mythBannerEyebrow,
                  style: const TextStyle(color: AppColors.starWarm, fontWeight: FontWeight.w600, fontSize: 13)),
              const SizedBox(height: 10),
              Text(
                s.heroTitleJoined,
                style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800, height: 1.3, color: Colors.white),
              ),
              const SizedBox(height: 12),
              Text(s.heroBody, style: TextStyle(fontSize: 14, height: 1.5, color: Colors.white.withValues(alpha: 0.75))),
              const SizedBox(height: 20),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 11),
                decoration: BoxDecoration(color: AppColors.isle, borderRadius: BorderRadius.circular(AppRadius.pill)),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(s.heroCta, style: const TextStyle(color: AppColors.ink, fontWeight: FontWeight.w700)),
                    const SizedBox(width: 6),
                    const Icon(Icons.arrow_forward, size: 18, color: AppColors.ink),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _spotList() {
    if (_controller.spots.isEmpty) {
      return const Padding(
        padding: EdgeInsets.symmetric(vertical: 24),
        child: Text('아직 보여 드릴 곳이 없어요.', style: TextStyle(color: AppColors.muted)),
      );
    }
    return SizedBox(
      height: SpotCard.height,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: _controller.spots.length,
        separatorBuilder: (_, __) => const SizedBox(width: 12),
        itemBuilder: (context, i) {
          final spot = _controller.spots[i];
          return SizedBox(
            width: 230,
            child: SpotCard(
              spot: spot,
              onTap: () => SpotDetailScreen.open(context, spotId: spot.id, initial: spot),
            ),
          );
        },
      ),
    );
  }
}
