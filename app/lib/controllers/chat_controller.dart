import 'package:flutter/foundation.dart';

import '../api/api_client.dart';
import '../brand.dart';
import '../models/chat.dart';
import 'safe_notifier.dart';

typedef ChatTurn = ({String question, ChatReply reply});

class ChatController extends ChangeNotifier with SafeNotifier {
  ChatController(this._api);

  final ApiClient _api;
  final List<ChatTurn> _turns = [];
  List<ChatTurn> get turns => List.unmodifiable(_turns);
  String? pending;
  String? error;
  bool needsKey = false;

  Future<bool> send(String question) async {
    final text = question.trim();
    if (text.isEmpty || pending != null) return false;
    // 서버는 최근 네 차례와 새 질문까지 받습니다.
    final recent = _turns.reversed.take(4).toList().reversed;
    pending = text;
    error = null;
    notifyListeners();
    try {
      final reply = await _api.sendChat([
        for (final turn in recent) ...[
          {'role': 'user', 'text': turn.question},
          {'role': 'assistant', 'text': turn.reply.answer},
        ],
        {'role': 'user', 'text': text},
      ]);
      if (isDisposed) return false;
      _turns.add((question: text, reply: reply));
      return true;
    } on ApiException catch (failure) {
      if (failure.statusCode == 402) needsKey = true;
      error = failure.message;
      return false;
    } catch (_) {
      error = Brand.chatError;
      return false;
    } finally {
      pending = null;
      notifyListeners();
    }
  }

  Future<ChatPackage> loadPackage(String id) => _api.getChatPackage(id);
}
