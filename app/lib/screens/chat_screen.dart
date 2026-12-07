import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../api/api_client.dart';
import '../app_scope.dart';
import '../brand.dart';
import '../controllers/chat_controller.dart';
import '../models/chat.dart';
import '../theme.dart';
import '../widgets/login_prompt.dart';
import '../widgets/privacy_consent_dialog.dart';
import '../widgets/state_views.dart';
import 'settings_screen.dart';
import 'spot_detail_screen.dart';

class ChatScreen extends StatelessWidget {
  const ChatScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const ChatScreen()));

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return Scaffold(
      backgroundColor: AppColors.islandSky,
      appBar: AppBar(
        backgroundColor: AppColors.islandSky,
        title: const Text(Brand.chatName),
        actions: [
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
            listenable: scope.auth,
            builder: (context, _) {
              final userId = scope.auth.userId;
              if (userId != null) {
                return _ChatConversation(key: ValueKey(userId), api: scope.api);
              }
              return ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  const _GuideIntro(),
                  const SizedBox(height: 16),
                  Text(scope.auth.configured ? Brand.chatFree : Brand.loginNotReady),
                  if (scope.auth.configured)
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
                      child: const Text(Brand.chatLogin),
                    ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

class _GuideIntro extends StatelessWidget {
  const _GuideIntro();

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: AppColors.midnight,
        borderRadius: BorderRadius.circular(AppRadius.card),
      ),
      child: const Padding(
        padding: EdgeInsets.all(20),
        child: Text(Brand.chatDescription, style: TextStyle(color: AppColors.star)),
      ),
    );
  }
}

class _ChatConversation extends StatefulWidget {
  const _ChatConversation({super.key, required this.api});
  final ApiClient api;

  @override
  State<_ChatConversation> createState() => _ChatConversationState();
}

class _ChatConversationState extends State<_ChatConversation> {
  late final _chat = ChatController(widget.api);
  final _input = TextEditingController();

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
                  for (final turn in turns)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(turn.question, style: const TextStyle(fontWeight: FontWeight.bold)),
                          const SizedBox(height: 8),
                          SelectableText(turn.reply.answer),
                          for (final card in turn.reply.cards) _ResultCard(card: card, chat: _chat),
                          if (turn.reply.itinerary.isNotEmpty) ...[
                            const Text(Brand.chatItinerary, style: TextStyle(fontWeight: FontWeight.bold)),
                            _ChatItinerary(days: turn.reply.itinerary, chat: _chat),
                          ],
                        ],
                      ),
                    ),
                  if (turns.isEmpty && pending == null) ...[
                    const _GuideIntro(),
                    const SizedBox(height: 8),
                    const Text(Brand.chatFree),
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
