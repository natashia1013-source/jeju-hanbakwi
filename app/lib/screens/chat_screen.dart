import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../api/api_client.dart';
import '../app_scope.dart';
import '../auth/myth_bookmark_store.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../i18n.dart';
import '../models/chat.dart';
import '../theme.dart';
import '../widgets/login_prompt.dart';
import '../widgets/privacy_consent_dialog.dart';
import '../widgets/state_views.dart';
import 'settings_screen.dart';
import 'spot_detail_screen.dart';

class ChatScreen extends StatelessWidget {
  const ChatScreen({super.key, this.initialPrompt});
  final String? initialPrompt;

  static Future<void> open(BuildContext context, {String? initialPrompt}) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => ChatScreen(initialPrompt: initialPrompt)));

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return ListenableBuilder(
      listenable: scope.lang,
      builder: (context, _) {
        final s = scope.lang.t;
        return Scaffold(
          backgroundColor: AppColors.islandSky,
          appBar: AppBar(
            backgroundColor: AppColors.islandSky,
            title: Text(s.chatName),
            actions: [
              Padding(
                padding: const EdgeInsets.only(right: 4),
                child: Center(child: LangMenuButton(controller: scope.lang)),
              ),
              IconButton(
                tooltip: Brand.chatKey,
                icon: const Icon(Icons.settings_outlined),
                onPressed: () => SettingsScreen.open(context),
              ),
            ],
          ),
          body: SafeArea(
            child: CenteredBody(
              maxWidth: 760,
              child: ListenableBuilder(
                listenable: Listenable.merge([scope.auth, scope.mythBookmarks]),
                builder: (context, _) {
                  final userId = scope.auth.userId;
                  if (userId != null) {
                    return _ChatConversation(key: ValueKey(userId), api: scope.api, initialPrompt: initialPrompt);
                  }
                  return ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      _GuideIntro(description: s.chatDescription),
                      if (scope.mythBookmarks.count > 0) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            borderRadius: BorderRadius.circular(AppRadius.card),
                            border: Border.all(color: AppColors.line),
                          ),
                          child: Text(
                            MythBookmarkStore.buildPrompt(scope.mythBookmarks.items),
                            style: const TextStyle(fontSize: 13, color: AppColors.ink, height: 1.45),
                          ),
                        ),
                      ],
                      const SizedBox(height: 16),
                      Text(scope.auth.configured ? Brand.chatFree : Brand.loginNotReady),
                      if (scope.auth.configured) ...[
                        const SizedBox(height: 12),
                        FilledButton(
                          onPressed: () async {
                            if (!await confirmPrivacyConsent(context)) return;
                            try {
                              await scope.auth.signInWithGoogle();
                            } catch (_) {
                              if (context.mounted) {
                                showSnack(context, Brand.chatLoginError);
                              }
                            }
                          },
                          child: Text(s.googleLogin),
                        ),
                      ],
                    ],
                  );
                },
              ),
            ),
          ),
        );
      },
    );
  }
}

class _GuideIntro extends StatelessWidget {
  const _GuideIntro({this.description = Brand.chatDescription});
  final String description;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: AppColors.midnight,
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Text(description, style: const TextStyle(color: AppColors.star)),
      ),
    );
  }
}

class _ChatConversation extends StatefulWidget {
  const _ChatConversation({super.key, required this.api, this.initialPrompt});
  final ApiClient api;
  final String? initialPrompt;

  @override
  State<_ChatConversation> createState() => _ChatConversationState();
}

class _ChatConversationState extends State<_ChatConversation> {
  late final _chat = ChatController(widget.api);
  late final _input = TextEditingController(text: widget.initialPrompt ?? '');

  @override
  void dispose() {
    _chat.dispose();
    _input.dispose();
    super.dispose();
  }

  Future<void> _send(String text) async {
    if (_chat.pending != null) return;
    _input.text = text;
    FocusScope.of(context).unfocus();
    if (await _chat.send(text) && mounted) _input.clear();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context).aiKey;
    return ListenableBuilder(
      listenable: Listenable.merge([_chat, store]),
      builder: (context, _) {
        final turns = _chat.turns.reversed.toList();
        final pending = _chat.pending;
        final canSend = pending == null && (!_chat.needsKey || store.hasKey);
        return Column(
          children: [
            Expanded(
              child: ListView(
                reverse: turns.isNotEmpty || pending != null,
                padding: const EdgeInsets.all(16),
                children: [
                  if (pending != null) ...[
                    Text(pending, style: const TextStyle(fontWeight: FontWeight.bold)),
                    const LinearProgressIndicator(semanticsLabel: Brand.chatWaiting),
                    const Text(Brand.chatWaiting),
                  ],
                  for (var turnIdx = 0; turnIdx < turns.length; turnIdx++)
                    Builder(builder: (context) {
                      final turn = turns[turnIdx];
                      final hasCourse = turn.reply.itinerary.isNotEmpty || turn.reply.cards.isNotEmpty;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 16),
                        child: Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            borderRadius: BorderRadius.circular(AppRadius.card),
                            border: Border.all(color: AppColors.line),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(turn.question, style: const TextStyle(fontWeight: FontWeight.bold)),
                              const SizedBox(height: 8),
                              SelectableText(turn.reply.answer),
                              for (final card in turn.reply.cards) _ResultCard(card: card, chat: _chat),
                              if (turn.reply.itinerary.isNotEmpty) ...[
                                const SizedBox(height: 10),
                                const Text(Brand.chatItinerary, style: TextStyle(fontWeight: FontWeight.bold)),
                                const SizedBox(height: 6),
                                _ChatItinerary(days: turn.reply.itinerary, chat: _chat),
                              ],
                              if (hasCourse) ...[
                                const SizedBox(height: 10),
                                OutlinedButton.icon(
                                  onPressed: () {
                                    const chapters = ['서막', '전개', '절정', '여운'];
                                    const times = ['오전', '점심', '오후', '노을'];
                                    final srcDays = turn.reply.itinerary.isNotEmpty
                                        ? [for (final d in turn.reply.itinerary) (day: d.day, spots: d.spots)]
                                        : [(day: 1, spots: turn.reply.cards)];
                                    final days = [
                                      for (var dIdx = 0; dIdx < srcDays.length; dIdx++)
                                        SavedCourseDay(
                                          day: srcDays[dIdx].day,
                                          title: srcDays[dIdx].spots.map((s) => s.title.split(' · ').first).take(3).join(' → '),
                                          stops: [
                                            for (var sIdx = 0; sIdx < srcDays[dIdx].spots.length; sIdx++)
                                              SavedCourseStop(
                                                id: '${srcDays[dIdx].day}-$sIdx-${srcDays[dIdx].spots[sIdx].id}',
                                                place: srcDays[dIdx].spots[sIdx].title,
                                                story: srcDays[dIdx].spots[sIdx].summary,
                                                chapter: chapters[sIdx.clamp(0, chapters.length - 1)],
                                                time: times[sIdx % times.length],
                                              ),
                                          ],
                                        ),
                                    ];
                                    final lead = days.expand((d) => d.stops).take(2).map((s) => s.place.split(' · ').first).join(' · ');
                                    AppScope.of(context).mythBookmarks.saveCourse(
                                      SavedMythCourse(
                                        id: 'ai-${DateTime.now().millisecondsSinceEpoch}-$turnIdx',
                                        title: lead.isNotEmpty ? 'AI 추천 · $lead 코스' : 'AI 추천 신화 코스',
                                        source: 'AI 추천',
                                        summary: turn.reply.answer,
                                        days: days,
                                      ),
                                    );
                                    showSnack(context, '마이페이지(내 여행)에 코스를 저장했어요!');
                                  },
                                  icon: const Icon(Icons.bookmark_add_outlined, size: 16),
                                  label: const Text('마이페이지에 코스 저장'),
                                ),
                              ],
                            ],
                          ),
                        ),
                      );
                    }),
                  if (turns.isEmpty && pending == null) ...[
                    _GuideIntro(description: AppScope.of(context).lang.t.chatDescription),
                    const SizedBox(height: 8),
                    const Text(Brand.chatFree),
                    if (AppScope.of(context).mythBookmarks.count > 0) ...[
                      const SizedBox(height: 10),
                      ActionChip(
                        avatar: const Icon(Icons.bookmark, size: 16, color: AppColors.secondary),
                        label: Text(AppScope.of(context).lang.t.bmFillPrompt),
                        onPressed: canSend
                            ? () => setState(() {
                                  _input.text = MythBookmarkStore.buildPrompt(AppScope.of(context).mythBookmarks.items);
                                })
                            : null,
                      ),
                    ],
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      children: [
                        for (final question in Brand.chatPrompts)
                          ActionChip(
                            label: Text(question),
                            onPressed: canSend ? () => _send(question) : null,
                          ),
                      ],
                    ),
                  ],
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (_chat.error case final error?)
                    Text(error, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                  if (_chat.needsKey && !store.hasKey)
                    TextButton(
                      onPressed: () => SettingsScreen.open(context),
                      child: const Text(Brand.chatKey),
                    ),
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _input,
                          enabled: pending == null,
                          maxLength: 2000,
                          maxLines: 2,
                          minLines: 1,
                          textInputAction: TextInputAction.send,
                          onSubmitted: canSend ? _send : null,
                          decoration: const InputDecoration(labelText: Brand.chatQuestion),
                        ),
                      ),
                      IconButton(
                        tooltip: Brand.chatSend,
                        icon: const Icon(Icons.send),
                        onPressed: canSend ? () => _send(_input.text) : null,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        );
      },
    );
  }
}

class _ResultCard extends StatelessWidget {
  const _ResultCard({required this.card, required this.chat});
  final ChatCard card;
  final ChatController chat;

  @override
  Widget build(BuildContext context) {
    final spotId = int.tryParse(card.id);
    final source = Uri.tryParse(card.url);
    final VoidCallback? open = switch (card.kind) {
      'spot' when spotId != null => () => SpotDetailScreen.open(context, spotId: spotId),
      'package' => () => Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => _PackageScreen(card: card, chat: chat),
        ),
      ),
      'myth' when source != null && source.scheme == 'https' && source.host.isNotEmpty => () async {
        try {
          if (await launchUrl(source, mode: LaunchMode.externalApplication)) {
            return;
          }
        } catch (_) {
          // 기기에 링크를 열 앱이 없어도 대화는 계속할 수 있습니다.
        }
        if (context.mounted) {
          showSnack(context, Brand.chatSourceError);
        }
      },
      _ => null,
    };
    return Card(
      child: ListTile(
        title: Text(card.title),
        subtitle: Text([Brand.chatKinds[card.kind], card.summary].whereType<String>().join('\n')),
        trailing: open == null ? null : const Icon(Icons.chevron_right),
        onTap: open,
      ),
    );
  }
}

class _ChatItinerary extends StatelessWidget {
  const _ChatItinerary({required this.days, required this.chat});
  final List<ChatDay> days;
  final ChatController chat;

  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      for (final day in days) ...[
        Text(Brand.chatDay(day.day), style: Theme.of(context).textTheme.titleSmall),
        if (day.spots.isEmpty) const Text(Brand.chatNoSpots),
        for (final spot in day.spots) _ResultCard(card: spot, chat: chat),
      ],
    ],
  );
}

class _PackageScreen extends StatefulWidget {
  const _PackageScreen({required this.card, required this.chat});
  final ChatCard card;
  final ChatController chat;

  @override
  State<_PackageScreen> createState() => _PackageScreenState();
}

class _PackageScreenState extends State<_PackageScreen> {
  late Future<ChatPackage> _detail = widget.chat.loadPackage(widget.card.id);

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.card.title)),
    body: SafeArea(
      child: CenteredBody(
        maxWidth: 760,
        child: FutureBuilder<ChatPackage>(
          future: _detail,
          builder: (context, snapshot) {
            if (snapshot.connectionState != ConnectionState.done) {
              return const LoadingView();
            }
            final failure = snapshot.error;
            if (failure is ApiException && failure.statusCode == 404) {
              return const EmptyView(message: Brand.chatNoPackage);
            }
            final package = snapshot.data;
            if (package == null) {
              return ErrorView(
                message: failure is ApiException ? failure.message : Brand.chatError,
                onRetry: () => setState(() => _detail = widget.chat.loadPackage(widget.card.id)),
              );
            }
            return ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Text(package.theme, style: Theme.of(context).textTheme.titleLarge),
                Text(package.summary),
                const Text(Brand.chatPrice),
                if (package.itinerary.isEmpty) const Text(Brand.chatNoSpots),
                _ChatItinerary(days: package.itinerary, chat: widget.chat),
              ],
            );
          },
        ),
      ),
    ),
  );
}
