import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../auth/myth_bookmark_store.dart';
import '../brand.dart';
import '../i18n.dart';
import '../theme.dart';
import '../widgets/login_prompt.dart';
import '../widgets/privacy_consent_dialog.dart';
import '../widgets/state_views.dart';
import 'chat_screen.dart';
import 'my_trips/favorites_tab.dart';
import 'my_trips/trips_tab.dart';

/// 마이페이지(내 여행): 로그인 안내 + 찜한 설화(위치/내용별 분류 & AI 가이드 연동) + 찜한 곳 + 저장한 일정.
class MyTripsScreen extends StatelessWidget {
  const MyTripsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return SafeArea(
      child: CenteredBody(
        maxWidth: 900,
        child: ListenableBuilder(
          listenable: Listenable.merge([scope.auth, scope.lang]),
          builder: (context, _) => scope.auth.loggedIn ? const _LoggedInView() : const _LoggedOutView(),
        ),
      ),
    );
  }
}

/// 비로그인 상태: 로그인 안내 카드 + 찜해 둔 설화 보관함(위치/내용별 분류 + AI 가이드 연동).
class _LoggedOutView extends StatelessWidget {
  const _LoggedOutView();

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final auth = scope.auth;
    final s = scope.lang.t;
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: Text(
                s.myPageTitle,
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800),
              ),
            ),
            LangMenuButton(controller: scope.lang),
          ],
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: AppColors.line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.login, color: AppColors.primary),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      s.loginNeedTitle,
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(s.loginNeedBody, style: const TextStyle(color: AppColors.muted, height: 1.45)),
              const SizedBox(height: 16),
              if (auth.configured)
                FilledButton.icon(
                  onPressed: () async {
                    if (!await confirmPrivacyConsent(context)) return;
                    try {
                      await auth.signInWithGoogle();
                    } catch (_) {
                      if (context.mounted) showSnack(context, '로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.');
                    }
                  },
                  icon: const Icon(Icons.login),
                  label: Text(s.googleLogin),
                )
              else
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: AppColors.islandSky.withValues(alpha: 0.45),
                    borderRadius: BorderRadius.circular(AppRadius.card),
                    border: Border.all(color: AppColors.line),
                  ),
                  child: const Text(Brand.loginNotReady, style: TextStyle(color: AppColors.muted)),
                ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const _MythBookmarksSection(),
        const SizedBox(height: 16),
        const _SavedCoursesSection(),
      ],
    );
  }
}

/// 로그인 후: 계정 줄 + [찜한 설화 | 찜한 곳 | 저장한 일정] 3탭.
class _LoggedInView extends StatelessWidget {
  const _LoggedInView();

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final auth = scope.auth;
    final s = scope.lang.t;
    return DefaultTabController(
      length: 3,
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 8, 0),
            child: Row(
              children: [
                const Icon(Icons.account_circle_outlined, color: AppColors.muted),
                const SizedBox(width: 8),
                Expanded(child: Text(auth.email ?? '', maxLines: 1, overflow: TextOverflow.ellipsis)),
                LangMenuButton(controller: scope.lang),
                const SizedBox(width: 4),
                TextButton(onPressed: auth.signOut, child: Text(s.logout)),
              ],
            ),
          ),
          TabBar(
            labelColor: AppColors.primary,
            indicatorColor: AppColors.primary,
            tabs: [
              Tab(text: s.tabSavedMyths),
              Tab(text: s.tabFavSpots),
              Tab(text: s.tabSavedTrips),
            ],
          ),
          const Expanded(
            child: TabBarView(
              children: [
                SingleChildScrollView(
                  padding: EdgeInsets.all(16),
                  child: Column(
                    children: [
                      _MythBookmarksSection(),
                      SizedBox(height: 16),
                      _SavedCoursesSection(),
                    ],
                  ),
                ),
                FavoritesTab(),
                TripsTab(),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 위치별 / 설화 내용별 분류 + AI 가이드 코스 추천 연동 섹션.
class _MythBookmarksSection extends StatefulWidget {
  const _MythBookmarksSection();

  @override
  State<_MythBookmarksSection> createState() => _MythBookmarksSectionState();
}

class _MythBookmarksSectionState extends State<_MythBookmarksSection> {
  bool _byTheme = false;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final store = scope.mythBookmarks;
    return ListenableBuilder(
      listenable: Listenable.merge([store, scope.lang]),
      builder: (context, _) {
        final s = scope.lang.t;
        final groups = _byTheme ? store.groupByTheme() : store.groupByRegion();
        return Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: AppColors.line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  const Icon(Icons.bookmark, color: AppColors.secondary, size: 20),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      s.myBookmarksTitle(store.count),
                      style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  ChoiceChip(
                    label: Text(s.byRegion),
                    selected: !_byTheme,
                    onSelected: (_) => setState(() => _byTheme = false),
                  ),
                  ChoiceChip(
                    label: Text(s.byTheme),
                    selected: _byTheme,
                    onSelected: (_) => setState(() => _byTheme = true),
                  ),
                ],
              ),
              if (store.count > 0) ...[
                const SizedBox(height: 12),
                FilledButton.icon(
                  onPressed: () => ChatScreen.open(
                    context,
                    initialPrompt: MythBookmarkStore.buildPrompt(store.items),
                  ),
                  icon: const Icon(Icons.auto_awesome, size: 16),
                  label: Text(s.recommendFromBookmarks),
                ),
              ],
              const SizedBox(height: 14),
              if (store.count == 0)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: AppColors.islandSky.withValues(alpha: 0.35),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: Text(
                    s.emptyBookmarks,
                    textAlign: TextAlign.center,
                    style: const TextStyle(color: AppColors.muted, height: 1.5),
                  ),
                )
              else
                for (final group in groups) ...[
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.islandSky.withValues(alpha: 0.35),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.line),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Wrap(
                          spacing: 8,
                          runSpacing: 6,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                              decoration: BoxDecoration(
                                color: AppColors.ink,
                                borderRadius: BorderRadius.circular(AppRadius.pill),
                              ),
                              child: Text(
                                '${_byTheme ? s.themeLabel(group.label) : s.regionLabel(group.label)} (${group.items.length})',
                                style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.w700),
                              ),
                            ),
                            OutlinedButton.icon(
                              onPressed: () => ChatScreen.open(
                                context,
                                initialPrompt: MythBookmarkStore.buildPrompt(group.items, groupLabel: group.label),
                              ),
                              icon: const Icon(Icons.auto_awesome, size: 14),
                              label: Text(
                                s.groupAiCta(_byTheme ? s.themeLabel(group.label) : s.regionLabel(group.label)),
                                style: const TextStyle(fontSize: 12),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        for (final item in group.items)
                          Card(
                            margin: const EdgeInsets.only(bottom: 8),
                            child: ListTile(
                              title: Text(item.place, style: const TextStyle(fontWeight: FontWeight.w700)),
                              subtitle: Text(
                                '${item.title}\n${item.summary}',
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                              ),
                              trailing: IconButton(
                                tooltip: s.removeLabel,
                                icon: const Icon(Icons.bookmark_remove_outlined),
                                onPressed: () => store.remove(item.id),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
            ],
          ),
        );
      },
    );
  }
}

/// 저장한 신화 코스: 코스 수정(제목·순서 삭제) + 이 코스대로 설화 카드 설명듣기.
class _SavedCoursesSection extends StatelessWidget {
  const _SavedCoursesSection();

  Future<void> _openEditDialog(BuildContext context, SavedMythCourse course) async {
    final titleCtrl = TextEditingController(text: course.title);
    var days = [
      for (final d in course.days) SavedCourseDay(day: d.day, title: d.title, stops: [...d.stops]),
    ];
    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          title: const Text('코스 수정'),
          content: SizedBox(
            width: 420,
            child: SingleChildScrollView(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  TextField(
                    controller: titleCtrl,
                    decoration: const InputDecoration(labelText: '코스 제목'),
                  ),
                  const SizedBox(height: 12),
                  for (var dIdx = 0; dIdx < days.length; dIdx++) ...[
                    Text('${days[dIdx].day}일차', style: const TextStyle(fontWeight: FontWeight.w700)),
                    const SizedBox(height: 6),
                    for (var sIdx = 0; sIdx < days[dIdx].stops.length; sIdx++)
                      ListTile(
                        dense: true,
                        contentPadding: EdgeInsets.zero,
                        title: Text(days[dIdx].stops[sIdx].place, maxLines: 1, overflow: TextOverflow.ellipsis),
                        subtitle: Text('${days[dIdx].stops[sIdx].chapter} · ${days[dIdx].stops[sIdx].time}'),
                        trailing: IconButton(
                          icon: const Icon(Icons.delete_outline, size: 18),
                          onPressed: () {
                            setModalState(() {
                              final nextStops = [...days[dIdx].stops]..removeAt(sIdx);
                              days[dIdx] = SavedCourseDay(day: days[dIdx].day, title: days[dIdx].title, stops: nextStops);
                            });
                          },
                        ),
                      ),
                  ],
                ],
              ),
            ),
          ),
          actions: [
            TextButton(onPressed: () => Navigator.of(ctx).pop(), child: const Text('취소')),
            FilledButton(
              onPressed: () {
                AppScope.of(context).mythBookmarks.updateCourse(
                  SavedMythCourse(
                    id: course.id,
                    title: titleCtrl.text.trim().isEmpty ? course.title : titleCtrl.text.trim(),
                    source: course.source,
                    summary: course.summary,
                    days: days,
                  ),
                );
                Navigator.of(ctx).pop();
              },
              child: const Text('수정 저장'),
            ),
          ],
        ),
      ),
    );
    titleCtrl.dispose();
  }

  Future<void> _openStoryGuideDialog(BuildContext context, SavedMythCourse course) async {
    final flat = [
      for (final d in course.days)
        for (final stop in d.stops) (day: d.day, stop: stop),
    ];
    if (flat.isEmpty) return;
    var index = 0;
    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) {
          final item = flat[index];
          return AlertDialog(
            title: Text('${course.title} (${index + 1}/${flat.length})'),
            content: SizedBox(
              width: 460,
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        Chip(label: Text('${item.day}일차 · ${item.stop.chapter}')),
                        Chip(label: Text(item.stop.time)),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(item.stop.place, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
                    const SizedBox(height: 8),
                    Text(item.stop.story, style: const TextStyle(height: 1.6)),
                  ],
                ),
              ),
            ),
            actions: [
              TextButton(
                onPressed: index > 0 ? () => setModalState(() => index--) : null,
                child: const Text('이전 설화'),
              ),
              TextButton(
                onPressed: index < flat.length - 1 ? () => setModalState(() => index++) : null,
                child: const Text('다음 설화'),
              ),
              FilledButton(onPressed: () => Navigator.of(ctx).pop(), child: const Text('닫기')),
            ],
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final store = scope.mythBookmarks;
    return ListenableBuilder(
      listenable: Listenable.merge([store, scope.lang]),
      builder: (context, _) {
        return Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(AppRadius.card),
            border: Border.all(color: AppColors.line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                '저장한 신화 여행 코스 (${store.courseCount})',
                style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink),
              ),
              const SizedBox(height: 12),
              if (store.courseCount == 0)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.islandSky.withValues(alpha: 0.35),
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Text(
                    'AI 가이드에서 추천받은 코스를 저장하면 여기에서 수정하고 설화 순서대로 설명을 들을 수 있어요.',
                    style: TextStyle(color: AppColors.muted, height: 1.5),
                  ),
                )
              else
                for (final course in store.courses)
                  Container(
                    margin: const EdgeInsets.only(bottom: 12),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.islandSky.withValues(alpha: 0.25),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(color: AppColors.line),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                course.title,
                                style: const TextStyle(fontWeight: FontWeight.w800, color: AppColors.ink),
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.delete_outline, size: 18),
                              onPressed: () => store.removeCourse(course.id),
                            ),
                          ],
                        ),
                        Text('${course.source} · ${course.stopCount}곳',
                            style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            FilledButton.icon(
                              onPressed: () => _openStoryGuideDialog(context, course),
                              icon: const Icon(Icons.menu_book_outlined, size: 15),
                              label: const Text('이 코스대로 설명듣기'),
                            ),
                            OutlinedButton.icon(
                              onPressed: () => _openEditDialog(context, course),
                              icon: const Icon(Icons.edit_outlined, size: 15),
                              label: const Text('코스 수정'),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
            ],
          ),
        );
      },
    );
  }
}
