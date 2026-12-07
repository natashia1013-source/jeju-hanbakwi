import 'package:flutter/material.dart';

import '../config.dart';
import '../theme.dart';

/// 사진 자리의 바탕 톤. 밝은 구역·검은 구역·브랜드(틸) 카드에 맞춥니다.
enum MythTone { light, dark, brand }

/// 사진이 없거나 못 불러올 때 보여 주는 단색 "사진 자리".
/// 진짜 사진인 척하지 않도록 "사진 자리 · {설명}" 글자만 둡니다. (web 의 PhotoSlot)
class PhotoSlot extends StatelessWidget {
  const PhotoSlot({super.key, required this.label, this.tone = MythTone.light, this.labelAtTop = false});
  final String label;
  final MythTone tone;
  final bool labelAtTop;

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = switch (tone) {
      MythTone.light => (AppColors.line, AppColors.muted),
      MythTone.dark => (Colors.white.withValues(alpha: 0.10), Colors.white.withValues(alpha: 0.55)),
      MythTone.brand => (AppColors.secondary, Colors.white.withValues(alpha: 0.65)),
    };
    return Semantics(
      label: '사진 자리: $label',
      image: true,
      child: Container(
        color: bg,
        padding: const EdgeInsets.all(12),
        alignment: labelAtTop ? Alignment.topLeft : Alignment.bottomLeft,
        child: Text('사진 자리 · $label', style: TextStyle(color: fg, fontSize: 12)),
      ),
    );
  }
}

/// 신화 화면의 사진. 앱 에셋([asset]) 또는 서버 사진([url]) 중 하나를 보여 주고,
/// 없거나 불러오기에 실패하면 [PhotoSlot] 로 대체합니다.
class MythPhoto extends StatelessWidget {
  /// 앱에 함께 넣은 그림(assets/myth/...). 첫 화면·신·장소 등.
  const MythPhoto.asset(this.asset, {super.key, required this.label, this.tone = MythTone.light, this.labelAtTop = false})
      : url = null;

  /// 서버가 준 이야기 카드 사진 주소(image_url). 빈 글자면 사진 없음.
  const MythPhoto.network(this.url, {super.key, required this.label, this.tone = MythTone.light, this.labelAtTop = false})
      : asset = null;

  final String? asset;
  final String? url;
  final String label;
  final MythTone tone;
  final bool labelAtTop;

  @override
  Widget build(BuildContext context) {
    final slot = PhotoSlot(label: label, tone: tone, labelAtTop: labelAtTop);
    if (asset != null) {
      return Image.asset(
        asset!,
        fit: BoxFit.cover,
        width: double.infinity,
        height: double.infinity,
        errorBuilder: (context, error, stack) => slot,
      );
    }
    final u = url;
    if (u == null || u.isEmpty) return slot;
    // 관리자가 고른 웹 삽화가 상대 경로면 앱에서도 같은 파일을 열어야 합니다.
    final imageUrl = u.startsWith('/myth/') ? Uri.parse(Config.webUrl).resolve(u).toString() : u;
    return Image.network(
      imageUrl,
      fit: BoxFit.cover,
      width: double.infinity,
      height: double.infinity,
      loadingBuilder: (context, child, progress) => progress == null ? child : slot,
      errorBuilder: (context, error, stack) => slot,
    );
  }
}
