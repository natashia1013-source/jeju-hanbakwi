// 제주 신화 여행 화면(웹 /myth 를 앱으로 옮김).
// 웹은 넓은 화면에서 스크롤 고정 효과를 쓰지만, 앱(모바일)은 구역을 위에서 아래로 차례로 쌓습니다.
// 구역 순서: 첫 화면 → 패키지 → 큰 문장 → 신들 → 이야기 → 장소 → 여행 흐름 → 음력 2월 → 마무리.
// 밝은 구역은 하늘색으로 연결하고, 신들의 이야기에는 밤바다 색을 씁니다.

import 'package:flutter/material.dart';

import '../../app_scope.dart';
import '../../controllers/myth_controller.dart';
import '../../i18n.dart';
import '../../models/myth.dart';
import '../../myth_logic.dart';
import '../../myth_text.dart';
import '../../theme.dart';
import '../../widgets/myth_image.dart';
import '../../widgets/state_views.dart';
import '../../widgets/story_card.dart';
import '../chat_screen.dart';

class MythScreen extends StatefulWidget {
  const MythScreen({super.key, this.onNavigationContrastChanged});

  final ValueChanged<bool>? onNavigationContrastChanged;

  @override
  State<MythScreen> createState() => _MythScreenState();
}

class _MythScreenState extends State<MythScreen> {
  late final MythController _c;
  bool _started = false;

  // CTA 로 특정 구역으로 부드럽게 이동하기 위한 자리표.
  final _packagesKey = GlobalKey();
  final _closingKey = GlobalKey();
  final _viewportKey = GlobalKey();
  final _statementKey = GlobalKey();
  final _godsKey = GlobalKey();
  final _closingSectionKey = GlobalKey();
  bool _contrastScheduled = false;
  bool _darkNavigation = false;

  void _scheduleNavigationContrast() {
    if (_contrastScheduled || widget.onNavigationContrastChanged == null) return;
    _contrastScheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _contrastScheduled = false;
      if (!mounted) return;
      final viewport = _viewportKey.currentContext?.findRenderObject() as RenderBox?;
      if (viewport == null || !viewport.hasSize) return;
      // 하단 메뉴 바로 위에 보이는 구역의 밝기를 따릅니다.
      final edge = viewport.localToGlobal(Offset(0, viewport.size.height - 1)).dy;
      final dark = [_statementKey, _godsKey, _closingSectionKey].any((key) {
        final section = key.currentContext?.findRenderObject() as RenderBox?;
        if (section == null || !section.hasSize) return false;
        final top = section.localToGlobal(Offset.zero).dy;
        return top <= edge && edge < top + section.size.height;
      });
      if (dark == _darkNavigation) return;
      _darkNavigation = dark;
      widget.onNavigationContrastChanged?.call(dark);
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _c = MythController(api: AppScope.of(context).api)..load();
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  void _scrollTo(GlobalKey key) {
    final ctx = key.currentContext;
    if (ctx != null) {
      Scrollable.ensureVisible(ctx, duration: const Duration(milliseconds: 500), curve: Curves.easeInOut);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      key: _viewportKey,
      color: AppColors.daySky,
      child: ListenableBuilder(
        listenable: _c,
        builder: (context, _) {
          if (_c.loading && _c.data == null) return const LoadingView(message: MythText.loading);
          if (_c.error != null && _c.data == null) return ErrorView(message: _c.error!, onRetry: _c.load);
          final data = _c.data!;
          _scheduleNavigationContrast();
          return NotificationListener<ScrollMetricsNotification>(
            onNotification: (event) {
              if (event.depth == 0) _scheduleNavigationContrast();
              return false;
            },
            child: NotificationListener<ScrollNotification>(
              onNotification: (event) {
                if (event.depth == 0) _scheduleNavigationContrast();
                return false;
              },
              child: ListView(
                padding: EdgeInsets.zero,
                children: [
                  _HeroSection(onCta: () => _scrollTo(_packagesKey)),
                  Container(key: _packagesKey),
                  _PackagesSection(packages: data.packages, onTripCta: () => _scrollTo(_closingKey)),
                  KeyedSubtree(key: _statementKey, child: const _StatementSection()),
                  if (data.gods.isNotEmpty)
                    KeyedSubtree(key: _godsKey, child: _GodsSection(gods: data.gods)),
                  _StoriesSection(controller: _c),
                  _PlacesSection(packages: data.packages),
                  const _StepsSection(),
                  const _SeasonSection(),
                  Container(key: _closingKey),
                  KeyedSubtree(
                    key: _closingSectionKey,
                    child: _ClosingSection(
                      packages: data.packages,
                      gods: data.gods,
                      onCta: () => _scrollTo(_packagesKey),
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
}

// ---- 공통 작은 조각 ----

/// 구역 제목(줄바꿈 포함). ink 또는 흰 글자.
class _SectionTitle extends StatelessWidget {
  const _SectionTitle(this.text, {this.color = AppColors.ink});
  final String text;
  final Color color;

  @override
  Widget build(BuildContext context) =>
      Text(text, style: TextStyle(fontSize: 28, fontWeight: FontWeight.w800, height: 1.25, color: color));
}

/// 작은 "학습용" 배지.
class _Badge extends StatelessWidget {
  const _Badge(this.text, {this.onDark = false});
  final String text;
  final bool onDark;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: onDark ? Colors.white.withValues(alpha: 0.15) : AppColors.ink.withValues(alpha: 0.06),
        borderRadius: BorderRadius.circular(AppRadius.pill),
      ),
      child: Text(text, style: TextStyle(fontSize: 12, color: onDark ? Colors.white : AppColors.muted)),
    );
  }
}

const _pad = EdgeInsets.symmetric(horizontal: 20, vertical: 40);

// ---- (1) 첫 화면 ----

class _HeroSection extends StatelessWidget {
  const _HeroSection({required this.onCta});
  final VoidCallback onCta;

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 768;
    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 24, 20, 40),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(32),
        child: AspectRatio(
          aspectRatio: wide ? 16 / 9 : 3 / 4,
          child: Stack(
            fit: StackFit.expand,
            children: [
              const MythPhoto.asset(mythHeroImage, label: MythText.heroPhoto, tone: MythTone.brand),
              // 글자가 잘 보이게 아래·왼쪽을 어둡게 덮습니다.
              DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.bottomCenter,
                    end: Alignment.topCenter,
                    colors: [AppColors.ink.withValues(alpha: 0.85), AppColors.ink.withValues(alpha: 0.05)],
                  ),
                ),
              ),
              Positioned(
                top: 16,
                right: 16,
                child: _Badge(MythText.aiImage, onDark: true),
              ),
              Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.end,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _Badge(MythText.badge, onDark: true),
                    const SizedBox(height: 16),
                    Text(
                      MythText.heroLines.join('\n'),
                      style: const TextStyle(fontSize: 34, fontWeight: FontWeight.w800, height: 1.25, color: Colors.white),
                    ),
                    const SizedBox(height: 16),
                    Text(
                      MythText.heroBody,
                      style: TextStyle(fontSize: 15, height: 1.5, color: Colors.white.withValues(alpha: 0.85)),
                    ),
                    const SizedBox(height: 20),
                    FilledButton(
                      onPressed: onCta,
                      style: FilledButton.styleFrom(backgroundColor: AppColors.isle, foregroundColor: AppColors.midnight),
                      child: const Text(MythText.heroCta),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ---- (2) 패키지 (가로 스크롤 신화 코스 카드 + 주인공 배너 + 핸드폰 일정표) ----

String _heroAssetForPackage(MythPackage pkg) {
  final text = '${pkg.myth} ${pkg.title}';
  if (text.contains('설문대')) return 'assets/myth/god-seolmundae.jpg';
  if (text.contains('송당') || text.contains('금백주')) return 'assets/myth/god-samseong.jpg';
  if (text.contains('영등') || text.contains('바다')) return 'assets/myth/god-yeongdeung.jpg';
  if (text.contains('용') || text.contains('백마')) return 'assets/myth/stories/yongyeon.jpg';
  return 'assets/myth/stories/sanbangdeok.jpg';
}

class _PackagesSection extends StatefulWidget {
  const _PackagesSection({required this.packages, required this.onTripCta});
  final List<MythPackage> packages;
  final VoidCallback onTripCta;

  @override
  State<_PackagesSection> createState() => _PackagesSectionState();
}

class _PackagesSectionState extends State<_PackagesSection> {
  int _selectedIndex = 0;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return ListenableBuilder(
      listenable: scope.lang,
      builder: (context, _) {
        final s = scope.lang.t;
        final packages = widget.packages;
        final safeIndex = packages.isEmpty ? 0 : _selectedIndex.clamp(0, packages.length - 1);
        final activePkg = packages.isNotEmpty ? packages[safeIndex] : null;
        return Container(
          width: double.infinity,
          color: AppColors.daySky,
          padding: const EdgeInsets.symmetric(vertical: 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Expanded(child: _SectionTitle(MythText.packagesTitle)),
                        LangMenuButton(controller: scope.lang),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      s.mythCourseHint,
                      style: const TextStyle(fontSize: 13, color: AppColors.ink, fontWeight: FontWeight.w500),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),
              if (packages.isEmpty)
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 20),
                  child: EmptyView(message: MythText.empty, icon: Icons.auto_stories_outlined),
                )
              else ...[
                // 줄바꿈 없는 가로 스크롤 추천 신화 코스 카드 + 주인공 일러스트 배너
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 20),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      for (var i = 0; i < packages.length; i++) ...[
                        SizedBox(
                          width: 256,
                          child: _CourseRailCard(
                            pkg: packages[i],
                            selected: i == safeIndex,
                            onSelect: () => setState(() => _selectedIndex = i),
                          ),
                        ),
                        if (i < packages.length - 1) const SizedBox(width: 12),
                      ],
                    ],
                  ),
                ),
                if (activePkg != null) ...[
                  const SizedBox(height: 16),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          s.mythCourseArc,
                          style: const TextStyle(color: AppColors.secondary, fontSize: 12, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${activePkg.myth} · ${activePkg.title}',
                          style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink),
                        ),
                        const SizedBox(height: 10),
                        _ItineraryPhone(pkg: activePkg, onTripCta: widget.onTripCta),
                        const SizedBox(height: 10),
                        SizedBox(
                          width: double.infinity,
                          child: OutlinedButton.icon(
                            onPressed: () => ChatScreen.open(
                              context,
                              initialPrompt: '「${activePkg.title}」(${activePkg.myth}) 신화 코스를 따라 걷는 나만의 여행 일정을 자세히 추천해 줘.',
                            ),
                            icon: const Icon(Icons.auto_awesome, size: 16),
                            label: Text(s.mythCourseGuideCta),
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ],
          ),
        );
      },
    );
  }
}

class _CourseRailCard extends StatelessWidget {
  const _CourseRailCard({required this.pkg, required this.selected, required this.onSelect});
  final MythPackage pkg;
  final bool selected;
  final VoidCallback onSelect;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surface,
      borderRadius: BorderRadius.circular(AppRadius.card),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onSelect,
        child: Container(
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(
              color: selected ? AppColors.ink : AppColors.line,
              width: selected ? 2 : 1,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                height: 108,
                width: double.infinity,
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    MythPhoto.asset(_heroAssetForPackage(pkg), label: pkg.myth),
                    DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.bottomCenter,
                          end: Alignment.topCenter,
                          colors: [AppColors.ink.withValues(alpha: 0.78), Colors.transparent],
                        ),
                      ),
                    ),
                    Positioned(
                      left: 10,
                      bottom: 8,
                      right: 10,
                      child: Text(
                        '${pkg.myth} · ${MythText.period(pkg.nights)} · ${MythText.stops(pkg.stopCount)}',
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      pkg.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: AppColors.ink),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      pkg.summary,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(fontSize: 12, height: 1.45, color: AppColors.muted),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      MythText.price(pkg.price),
                      style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: AppColors.secondary),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 휴대폰 목업 안에 일정을 보여 줍니다.
class _ItineraryPhone extends StatelessWidget {
  const _ItineraryPhone({required this.pkg, required this.onTripCta});
  final MythPackage pkg;
  final VoidCallback onTripCta;

  @override
  Widget build(BuildContext context) {
    final firstPlace = pkg.days.isNotEmpty && pkg.days.first.stops.isNotEmpty ? pkg.days.first.stops.first.place : null;
    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: AppColors.ink, width: 6),
        borderRadius: BorderRadius.circular(40),
        color: AppColors.surface,
      ),
      padding: const EdgeInsets.all(8),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(32),
        child: Column(
          children: [
            SizedBox(
              height: 150,
              width: double.infinity,
              child: firstPlace != null
                  ? MythPhoto.asset(placeImage(firstPlace) ?? mythHeroImage, label: firstPlace)
                  : const PhotoSlot(label: '일정'),
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  for (final day in pkg.days) ...[
                    Text(MythText.day(day.day), style: const TextStyle(color: AppColors.secondary, fontSize: 12)),
                    const SizedBox(height: 2),
                    Text(day.title, style: const TextStyle(fontWeight: FontWeight.w700, color: AppColors.ink)),
                    const SizedBox(height: 8),
                    for (final stop in day.stops)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Padding(
                              padding: EdgeInsets.only(top: 2, right: 8),
                              child: Icon(Icons.place_outlined, size: 16, color: AppColors.primary),
                            ),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text('${stop.time}  ${stop.place}',
                                      style: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.ink, fontSize: 13)),
                                  if (stop.story.isNotEmpty)
                                    Text(stop.story, style: const TextStyle(color: AppColors.muted, fontSize: 12)),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    const SizedBox(height: 8),
                  ],
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(onPressed: onTripCta, child: const Text(MythText.tripCta)),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ---- (3) 큰 문장 ----

class _StatementSection extends StatelessWidget {
  const _StatementSection();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      color: AppColors.twilight,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 72),
      child: Text(
        MythText.statement,
        textAlign: TextAlign.center,
        style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, height: 1.4, color: Colors.white),
      ),
    );
  }
}

// ---- (4) 신들 ----

class _GodsSection extends StatelessWidget {
  const _GodsSection({required this.gods});
  final List<MythGod> gods;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      decoration: const BoxDecoration(gradient: AppGradients.night),
      padding: _pad,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const _SectionTitle(MythText.godsTitle, color: Colors.white),
          const SizedBox(height: 12),
          Text(MythText.godsBody, style: TextStyle(fontSize: 15, height: 1.5, color: Colors.white.withValues(alpha: 0.8))),
          const SizedBox(height: 28),
          for (var i = 0; i < gods.length; i++) ...[
            _GodItem(god: gods[i], index: i, total: gods.length),
            const SizedBox(height: 28),
          ],
        ],
      ),
    );
  }
}

class _GodItem extends StatelessWidget {
  const _GodItem({required this.god, required this.index, required this.total});
  final MythGod god;
  final int index;
  final int total;

  @override
  Widget build(BuildContext context) {
    final num = (index + 1).toString().padLeft(2, '0');
    final tot = total.toString().padLeft(2, '0');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(28),
          child: AspectRatio(
            aspectRatio: 4 / 5,
            child: MythPhoto.asset(godImage(god.id), label: god.name, tone: MythTone.dark),
          ),
        ),
        const SizedBox(height: 14),
        Text('$num / $tot · ${god.role}', style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 13)),
        const SizedBox(height: 4),
        Text(god.name, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800, color: Colors.white)),
        const SizedBox(height: 8),
        Text(god.story, style: TextStyle(fontSize: 15, height: 1.5, color: Colors.white.withValues(alpha: 0.85))),
        if (god.places.isNotEmpty) ...[
          const SizedBox(height: 8),
          Text(god.places.join(' · '), style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 13)),
        ],
      ],
    );
  }
}

// ---- (5) 이야기 ----

class _StoriesSection extends StatelessWidget {
  const _StoriesSection({required this.controller});
  final MythController controller;

  @override
  Widget build(BuildContext context) {
    final c = controller;
    return Container(
      width: double.infinity,
      color: AppColors.daySky,
      padding: _pad,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const _SectionTitle(MythText.storiesTitle),
          const SizedBox(height: 12),
          Text(MythText.storiesBody, style: const TextStyle(fontSize: 15, height: 1.5, color: AppColors.ink)),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final k in MythText.kindChips)
                ChoiceChip(
                  label: Text('$k ${c.countOfKind(k)}'),
                  selected: c.kind == k,
                  onSelected: (_) => c.setKind(k),
                ),
            ],
          ),
          const SizedBox(height: 20),
          if (c.storiesLoading && c.visibleStories.isEmpty)
            const LoadingView()
          else if (c.visibleStories.isEmpty && c.storiesError == null)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 24),
              child: Text(MythText.storiesEmpty, style: TextStyle(color: AppColors.muted)),
            )
          else
            for (final s in c.visibleStories) ...[
              StoryCard(story: s),
              const SizedBox(height: 16),
            ],
          if (c.storiesError case final message?)
            ErrorView(message: message, onRetry: c.retryStories)
          else if (c.hasMore)
            Center(
              child: OutlinedButton(
                onPressed: c.storiesLoading ? null : c.showMore,
                child: Text(c.storiesLoading ? MythText.exploreLoading : MythText.moreStories(c.remaining)),
              ),
            ),
          const SizedBox(height: 20),
          Text(MythText.storiesNotice, style: const TextStyle(color: AppColors.muted, fontSize: 12, height: 1.5)),
        ],
      ),
    );
  }
}

// ---- (6) 장소 ----

class _PlacesSection extends StatelessWidget {
  const _PlacesSection({required this.packages});
  final List<MythPackage> packages;

  @override
  Widget build(BuildContext context) {
    final places = mythPlaces(packages);
    if (places.isEmpty) return const SizedBox.shrink();
    return Container(
      width: double.infinity,
      color: AppColors.daySky,
      padding: const EdgeInsets.symmetric(vertical: 40),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _SectionTitle(MythText.placesTitle),
                SizedBox(height: 12),
                Text(MythText.placesBody, style: TextStyle(fontSize: 15, height: 1.5, color: AppColors.ink)),
              ],
            ),
          ),
          const SizedBox(height: 20),
          SizedBox(
            height: 220,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              itemCount: places.length,
              separatorBuilder: (_, __) => const SizedBox(width: 12),
              itemBuilder: (context, i) => _PlaceCard(place: places[i]),
            ),
          ),
        ],
      ),
    );
  }
}

class _PlaceCard extends StatelessWidget {
  const _PlaceCard({required this.place});
  final MythPlace place;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 256,
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.card),
        border: Border.all(color: AppColors.line),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            height: 120,
            width: double.infinity,
            child: MythPhoto.asset(placeImage(place.place) ?? mythHeroImage, label: place.place),
          ),
          Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(place.myth, style: const TextStyle(color: AppColors.muted, fontSize: 12)),
                const SizedBox(height: 2),
                Text(place.place, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: AppColors.ink)),
                const SizedBox(height: 4),
                Text(place.story,
                    maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(color: AppColors.ink, fontSize: 13)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ---- (7) 여행 흐름 ----

class _StepsSection extends StatelessWidget {
  const _StepsSection();

  static const _icons = [Icons.auto_awesome, Icons.menu_book, Icons.directions_walk];

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      color: AppColors.daySky,
      padding: _pad,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const _SectionTitle(MythText.stepsTitle),
          const SizedBox(height: 24),
          for (var i = 0; i < MythText.steps.length; i++) ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: const BoxDecoration(color: AppColors.isle, shape: BoxShape.circle),
                  child: Icon(_icons[i], color: AppColors.midnight, size: 22),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('STEP ${(i + 1).toString().padLeft(2, '0')}',
                          style: const TextStyle(color: AppColors.muted, fontSize: 12)),
                      Text(MythText.steps[i].title,
                          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: AppColors.ink)),
                      const SizedBox(height: 4),
                      Text(MythText.steps[i].body, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.ink)),
                    ],
                  ),
                ),
              ],
            ),
            if (i < MythText.steps.length - 1) const SizedBox(height: 24),
          ],
        ],
      ),
    );
  }
}

// ---- (8) 음력 2월 ----

class _SeasonSection extends StatelessWidget {
  const _SeasonSection();

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      color: AppColors.daySky,
      padding: _pad,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _Badge(MythText.seasonLabel),
          const SizedBox(height: 14),
          const _SectionTitle(MythText.darkTitle),
          const SizedBox(height: 12),
          Text(MythText.darkBody, style: const TextStyle(fontSize: 15, height: 1.5, color: AppColors.ink)),
          const SizedBox(height: 20),
          ClipRRect(
            borderRadius: BorderRadius.circular(28),
            child: AspectRatio(
              aspectRatio: 4 / 3,
              child: MythPhoto.asset(mythSeasonImage, label: MythText.seasonPhoto),
            ),
          ),
          const SizedBox(height: 20),
          OutlinedButton(onPressed: null, child: const Text(MythText.seasonCta)),
        ],
      ),
    );
  }
}

// ---- (9) 마무리 ----

class _ClosingSection extends StatelessWidget {
  const _ClosingSection({required this.packages, required this.gods, required this.onCta});
  final List<MythPackage> packages;
  final List<MythGod> gods;
  final VoidCallback onCta;

  @override
  Widget build(BuildContext context) {
    final cloud = nameCloud(
      gods.map((g) => g.name).toList(),
      mythPlaces(packages).map((p) => p.place).toList(),
    );
    return Container(
      width: double.infinity,
      color: AppColors.midnight,
      padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 56),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (cloud.isNotEmpty) ...[
            Text(
              cloud.join('  ·  '),
              style: TextStyle(color: Colors.white.withValues(alpha: 0.3), fontSize: 13, height: 1.8),
            ),
            const SizedBox(height: 28),
          ],
          Text(
            MythText.heroLines.join('\n'),
            style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w800, height: 1.3, color: Colors.white),
          ),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: onCta,
            style: FilledButton.styleFrom(backgroundColor: AppColors.isle, foregroundColor: AppColors.midnight),
            child: const Text(MythText.closingCta),
          ),
          const SizedBox(height: 36),
          const Divider(color: Colors.white24),
          const SizedBox(height: 16),
          Text(MythText.footerTrips,
              style: TextStyle(color: Colors.white.withValues(alpha: 0.6), fontSize: 12)),
          const SizedBox(height: 8),
          for (final pkg in packages)
            Padding(
              padding: const EdgeInsets.only(bottom: 4),
              child: Text(pkg.title, style: const TextStyle(color: Colors.white, fontSize: 14)),
            ),
          const SizedBox(height: 16),
          Text(MythText.notice, style: TextStyle(color: Colors.white.withValues(alpha: 0.5), fontSize: 12, height: 1.5)),
        ],
      ),
    );
  }
}
