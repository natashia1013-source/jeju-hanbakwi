// 신화·전설 이야기 카드 한 장. 신화 탭(이야기 목록)과 탐색 화면(지역별 설화)에서 같이 씁니다.
// placeFirst 면 장소 이름을 큰 제목으로, 이야기 제목을 그 아래에 둡니다
//   — 탐색은 "어디에 가면 어떤 설화가 있나"를 보여 주기 때문입니다. (web 의 StoryCard)
// onOpen 이 있으면(탐색) 카드를 누를 수 있게 하고, 본문은 그 자리에서 펼치지 않고 상세 화면으로 보냅니다.
// onOpen 이 없으면(신화 탭) 예전처럼 카드 안에서 "이야기 펼치기"로 본문을 펼칩니다.
// 사진을 못 불러오면 사진 자리(PhotoSlot)로 바꿔서, 사진 하나 때문에 카드가 깨지지 않게 합니다.

import 'package:flutter/material.dart';

import '../app_scope.dart';
import '../i18n.dart';
import '../models/myth.dart';
import '../myth_logic.dart';
import '../myth_text.dart';
import '../theme.dart';
import 'myth_image.dart';

class StoryCard extends StatelessWidget {
  const StoryCard({super.key, required this.story, this.placeFirst = false, this.regionLabel, this.onOpen});

  final MythStory story;

  /// 장소 이름을 큰 제목으로(탐색 화면).
  final bool placeFirst;

  /// 작은 이름표 앞에 붙일 지역 이름(탐색 화면). 없으면 붙이지 않습니다.
  final String? regionLabel;

  /// 누르면 상세로 가는 동작(탐색 화면). 있으면 카드 전체가 눌리고, 본문은 상세에서 봅니다.
  final VoidCallback? onOpen;

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.maybeOf(context);
    final bookmarks = scope?.mythBookmarks;
    final lang = scope?.lang;
    final listenables = <Listenable>[
      if (bookmarks != null) bookmarks,
      if (lang != null) lang,
    ];
    Widget buildCard() {
      final s = lang?.t ?? AppStrings.of(AppLang.ko);
      final isSaved = bookmarks?.isBookmarked(story.id) ?? false;
      final showPlaceHeadline = placeFirst && story.place != null;
      final card = Container(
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
              height: 180,
              width: double.infinity,
              child: Stack(
                fit: StackFit.expand,
                children: [
                  MythPhoto.network(story.image.hasImage ? story.image.src : null, label: story.place ?? story.title),
                  if (bookmarks != null)
                    Positioned(
                      top: 10,
                      right: 10,
                      child: Material(
                        color: isSaved ? AppColors.ink : AppColors.surface.withValues(alpha: 0.92),
                        borderRadius: BorderRadius.circular(AppRadius.pill),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(AppRadius.pill),
                          onTap: () => bookmarks.toggleStory(story),
                          child: Padding(
                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  isSaved ? Icons.bookmark : Icons.bookmark_border,
                                  size: 14,
                                  color: isSaved ? Colors.white : AppColors.ink,
                                ),
                                const SizedBox(width: 4),
                                Text(
                                  isSaved ? s.savedLabel : s.saveLabel,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: isSaved ? Colors.white : AppColors.ink,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${regionLabel != null ? '${s.regionLabel(regionLabel!)} · ' : ''}${story.kind} · ${story.hero}',
                    style: const TextStyle(color: AppColors.secondary, fontSize: 13),
                  ),
                  const SizedBox(height: 4),
                  // 특정 장소가 없는 이야기(섬 전체)는 장소 대신 이야기 제목을 큰 제목으로 둡니다.
                  if (showPlaceHeadline) ...[
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Padding(
                          padding: EdgeInsets.only(top: 2, right: 6),
                          child: Icon(Icons.place, size: 18, color: AppColors.primary),
                        ),
                        Expanded(
                          child: Text(story.place!,
                              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(story.title, style: const TextStyle(fontWeight: FontWeight.w600, color: AppColors.ink)),
                  ] else
                    Text(story.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: AppColors.ink)),
                  const SizedBox(height: 8),
                  Text(story.summary, style: const TextStyle(fontSize: 14, height: 1.5, color: AppColors.ink)),
                  if (story.caution != null) ...[
                    const SizedBox(height: 10),
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(10)),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Icon(Icons.info_outline, size: 16, color: AppColors.muted),
                          const SizedBox(width: 6),
                          Expanded(child: Text(story.caution!, style: const TextStyle(color: AppColors.muted, fontSize: 12))),
                        ],
                      ),
                    ),
                  ],
                  // placeFirst 가 아닐 때만 장소를 본문 아래에 따로 적습니다(제목으로 이미 쓴 경우 중복 방지).
                  if (!placeFirst && story.place != null) ...[
                    const SizedBox(height: 10),
                    Text('${MythText.place} · ${story.place}', style: const TextStyle(color: AppColors.muted, fontSize: 13)),
                  ],
                  const SizedBox(height: 4),
                  if (onOpen != null)
                    // 탐색: 카드 전체가 눌립니다. 본문은 상세 화면에서 봅니다.
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 6),
                      child: Row(
                        children: [
                          Text(s.storyReadMore,
                              style: const TextStyle(color: AppColors.primary, fontSize: 14, fontWeight: FontWeight.w600)),
                          const SizedBox(width: 2),
                          const Icon(Icons.chevron_right, size: 18, color: AppColors.primary),
                        ],
                      ),
                    )
                  else
                    // 신화 탭: 그 자리에서 본문을 펼칩니다.
                    Theme(
                      // ExpansionTile 의 기본 테두리 선을 없앱니다.
                      data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                      child: ExpansionTile(
                        tilePadding: EdgeInsets.zero,
                        childrenPadding: const EdgeInsets.only(bottom: 8),
                        title: Text(s.storyOpen, style: const TextStyle(color: AppColors.primary, fontSize: 14)),
                        children: [
                          Align(
                            alignment: Alignment.centerLeft,
                            child: Text(story.story, style: const TextStyle(fontSize: 14, height: 1.6, color: AppColors.ink)),
                          ),
                        ],
                      ),
                    ),
                  StorySources(story: story),
                ],
              ),
            ),
          ],
        ),
      );
      if (onOpen == null) return card;
      // 카드 전체를 누를 수 있게 감쌉니다(잔물결 효과).
      return Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(AppRadius.card),
        clipBehavior: Clip.antiAlias,
        child: InkWell(onTap: onOpen, child: card),
      );
    }

    if (listenables.isEmpty) return buildCard();
    return ListenableBuilder(listenable: Listenable.merge(listenables), builder: (_, __) => buildCard());
  }
}

/// 출처(이야기) · 사진 출처. 사진이 없는 이야기(사진 자리)는 사진 줄을 숨깁니다.
/// 카드와 설화 상세 화면에서 같이 씁니다.
class StorySources extends StatelessWidget {
  const StorySources({super.key, required this.story});
  final MythStory story;

  @override
  Widget build(BuildContext context) {
    // 생성 그림이면 "AI 생성 그림", 공개 사진이면 "사진: 저작자 · 라이선스".
    final isAi = story.image.credit == aiImageCredit;
    final photoLine = isAi
        ? MythText.aiImage
        : (story.image.credit.isNotEmpty
            ? '${MythText.photo}: ${story.image.credit}${story.image.license.isNotEmpty ? ' · ${story.image.license}' : ''}'
            : null);
    if (story.sources.isEmpty && photoLine == null) return const SizedBox.shrink();
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (story.sources.isNotEmpty)
            Text(
              '${MythText.sourcesLabel}: ${story.sources.map((s) => s.title).join(' · ')}',
              style: const TextStyle(color: AppColors.muted, fontSize: 11),
            ),
          if (photoLine != null)
            Text(photoLine, style: const TextStyle(color: AppColors.muted, fontSize: 11)),
        ],
      ),
    );
  }
}
