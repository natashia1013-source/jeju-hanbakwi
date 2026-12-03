import 'package:flutter/material.dart';

import '../models/myth.dart';
import '../myth_logic.dart';
import '../theme.dart';
import '../widgets/myth_image.dart';
import '../widgets/state_views.dart';
import '../widgets/story_card.dart';

/// 설화 상세 화면. 탐색에서 설화 카드를 누르면 [StoryDetailScreen.open] 으로 엽니다.
/// 목록이 이미 받아 둔 이야기(MythStory)를 그대로 받아 전체를 보여 줍니다(서버를 다시 부르지 않음).
/// 상세: 큰 사진 → 권역·종류·주인공 → 장소(제목) → 이야기 제목 → 한 줄 요약 → 본문 전체 → 낱말 → 주의 → 출처.
class StoryDetailScreen extends StatelessWidget {
  const StoryDetailScreen({super.key, required this.story});

  final MythStory story;

  /// 상세 화면을 엽니다. 어느 화면에서든 이 한 줄로 불러, 화면 이동 코드가 여기 한 곳에만 있게 합니다.
  static Future<void> open(BuildContext context, MythStory story) {
    return Navigator.of(context).push(
      MaterialPageRoute<void>(builder: (_) => StoryDetailScreen(story: story)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final titleStyle = Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800);
    final hasPlace = story.place != null;
    return Scaffold(
      appBar: AppBar(),
      body: CenteredBody(
        maxWidth: 760,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
          children: [
            ClipRRect(
              borderRadius: BorderRadius.circular(AppRadius.card),
              child: SizedBox(
                height: 240,
                width: double.infinity,
                child: MythPhoto.network(story.image.hasImage ? story.image.src : null, label: story.place ?? story.title),
              ),
            ),
            const SizedBox(height: 16),
            Text('${regionOf(story)} · ${story.kind} · ${story.hero}',
                style: const TextStyle(color: AppColors.secondary, fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            // 장소가 있으면 장소를 큰 제목(📍)으로, 이야기 제목을 그 아래에 둡니다(탐색 카드와 같은 결).
            if (hasPlace) ...[
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Padding(
                    padding: EdgeInsets.only(top: 3, right: 6),
                    child: Icon(Icons.place, size: 22, color: AppColors.primary),
                  ),
                  Expanded(child: Text(story.place!, style: titleStyle)),
                ],
              ),
              const SizedBox(height: 4),
              Text(story.title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.ink)),
            ] else
              Text(story.title, style: titleStyle),
            // 공개 행사·굿 이름(예: 영등굿)이 있으면 작은 칩으로.
            if (story.publicTitle != null && story.publicTitle!.trim().isNotEmpty) ...[
              const SizedBox(height: 10),
              Align(
                alignment: Alignment.centerLeft,
                child: Chip(
                  label: Text(story.publicTitle!),
                  labelStyle: const TextStyle(color: AppColors.secondary, fontSize: 13),
                  visualDensity: VisualDensity.compact,
                ),
              ),
            ],
            const SizedBox(height: 12),
            Text(story.summary, style: const TextStyle(fontSize: 16, height: 1.5, color: AppColors.muted)),
            if (story.caution != null) ...[
              const SizedBox(height: 14),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(color: AppColors.sand, borderRadius: BorderRadius.circular(10)),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Icon(Icons.info_outline, size: 18, color: AppColors.muted),
                    const SizedBox(width: 8),
                    Expanded(child: Text(story.caution!, style: const TextStyle(color: AppColors.muted, fontSize: 13))),
                  ],
                ),
              ),
            ],
            if (story.story.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text(story.story, style: const TextStyle(fontSize: 15, height: 1.7, color: AppColors.ink)),
            ],
            if (story.keywords.isNotEmpty) ...[
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final k in story.keywords)
                    Chip(
                      label: Text('#$k'),
                      labelStyle: const TextStyle(color: AppColors.secondary, fontSize: 13),
                      visualDensity: VisualDensity.compact,
                    ),
                ],
              ),
            ],
            const SizedBox(height: 20),
            StorySources(story: story),
          ],
        ),
      ),
    );
  }
}
