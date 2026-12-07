import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../controllers/explore_controller.dart';
import '../i18n.dart';
import '../models/myth.dart';
import '../myth_logic.dart';
import '../myth_text.dart';
import '../theme.dart';
import '../widgets/load_more_footer.dart';
import '../widgets/state_views.dart';
import '../widgets/story_card.dart';
import 'story_detail_screen.dart';

/// 탐색 화면: 제주의 권역을 고르거나 검색하면, 그곳에 깃든 설화를 사진 카드로 보여 줍니다.
/// [ExploreController]가 검색 조건에 맞는 설화를 서버에서 페이지별로 받습니다.
/// (웹 /explore 화면을 앱으로 옮긴 것입니다.)
class ExploreScreen extends StatefulWidget {
  const ExploreScreen({super.key});

  @override
  State<ExploreScreen> createState() => _ExploreScreenState();
}

class _ExploreScreenState extends State<ExploreScreen> {
  final _search = TextEditingController();
  late final ExploreController _controller;
  late final ShellController _shell;
  ExploreRequest? _lastRequest;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // AppScope 는 initState 에서 못 꺼내므로, 처음 한 번만 여기서 준비합니다.
    if (_started) return;
    _started = true;
    final scope = AppScope.of(context);
    _controller = ExploreController(api: scope.api)..load();
    _shell = scope.shell..addListener(_onShellChanged);
  }

  @override
  void dispose() {
    _shell.removeListener(_onShellChanged);
    _controller.dispose();
    _search.dispose();
    super.dispose();
  }

  /// 홈에서 "이 지역으로 찾아 줘" 하고 보낸 요청이 오면 검색어·지역을 맞춰 다시 거릅니다.
  void _onShellChanged() {
    final request = _shell.exploreRequest;
    if (request == null || identical(request, _lastRequest)) return;
    _lastRequest = request;
    _search.text = request.q ?? '';
    _controller.applyRequest(q: request.q, region: request.region);
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return SafeArea(
      child: CenteredBody(
        child: ListenableBuilder(
          listenable: Listenable.merge([_controller, scope.lang]),
          builder: (context, _) {
            final s = scope.lang.t;
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _header(scope, s),
                Expanded(child: _body(s)),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _header(AppScope scope, AppStrings s) {
    final c = _controller;
    return Container(
      color: AppColors.daySky,
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(s.exploreTitle,
                    style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, color: AppColors.ink)),
              ),
              LangMenuButton(controller: scope.lang),
            ],
          ),
          const SizedBox(height: 8),
          Text(s.exploreBody, style: const TextStyle(fontSize: 15, height: 1.5, color: AppColors.ink)),
          const SizedBox(height: 16),
          SearchPill(controller: _search, hint: s.exploreSearchHint, onSubmitted: c.search),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final r in mythRegions)
                ChoiceChip(
                  label: Text(s.regionLabel(r)),
                  selected: c.region == r,
                  // 같은 지역을 다시 누르면 선택을 풀어 전체를 봅니다.
                  onSelected: (on) => c.setRegion(on ? r : null),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _body(AppStrings s) {
    final c = _controller;
    if (c.loading) return const LoadingView(message: MythText.exploreLoading);
    if (c.error != null) return ErrorView(message: c.error!, onRetry: c.load);
    final stories = c.visible;
    if (stories.isEmpty) {
      return const EmptyView(message: '${MythText.exploreEmptyTitle}\n${MythText.exploreEmptyHint}');
    }
    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(16, 4, 16, 24),
      itemCount: stories.length + 1 + (c.hasMore ? 1 : 0),
      separatorBuilder: (_, __) => const SizedBox(height: 16),
      itemBuilder: (context, i) {
        if (i == 0) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 4),
            child: Text(s.storyCount(c.total), style: const TextStyle(color: AppColors.muted)),
          );
        }
        if (i == stories.length + 1) {
          return Column(
            children: [
              if (c.moreError case final message?) Text(message),
              LoadMoreFooter(hasMore: c.hasMore, loadingMore: c.loadingMore, onPressed: c.showMore),
            ],
          );
        }
        final story = stories[i - 1];
        return StoryCard(
          story: story,
          placeFirst: true,
          regionLabel: regionOf(story),
          onOpen: () => StoryDetailScreen.open(context, story),
        );
      },
    );
  }
}
