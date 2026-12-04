import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:jeju_hanbakwi/api/api_client.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/brand.dart';
import 'package:jeju_hanbakwi/controllers/chat_controller.dart';
import 'package:jeju_hanbakwi/models/chat.dart';

import 'support.dart';

const _spot = {'kind': 'spot', 'id': '1', 'title': '성산일출봉', 'summary': '제주 동쪽', 'url': '/spots/1'};
const _package = {
  'kind': 'package',
  'id': 'study',
  'title': '신화 학습 코스',
  'summary': '설화를 따라가요.',
  'url': '/guide/packages/study',
  'theme': '제주 설화',
  'itinerary': [
    {
      'day': 1,
      'spots': [_spot],
    },
  ],
};
const _reply = {
  'answer': '제주 설화를 소개합니다.',
  'cards': [_package],
  'itinerary': [
    {
      'day': 1,
      'spots': [_spot],
    },
  ],
};

class _SignedIn extends AuthService {
  _SignedIn() : super(configured: true);

  @override
  String? get userId => 'test-user';
}

class _ChatApi extends FakeApi {
  var calls = 0;
  final packageIds = <String>[];

  @override
  Future<ChatReply> sendChat(List<Map<String, String>> messages) async {
    if (++calls == 1) {
      throw const ApiException('무료 질문을 모두 사용했어요.', statusCode: 402);
    }
    return ChatReply.fromJson(_reply);
  }

  @override
  Future<ChatPackage> getChatPackage(String id) async {
    packageIds.add(id);
    return ChatPackage.fromJson(_package);
  }
}

void main() {
  test('대화 API에 인증과 본인 키를 보내고 최근 네 차례만 이어 보낸다', () async {
    final requests = <http.Request>[];
    const testKey = 'test-value';
    final api = ApiClient(
      baseUrl: 'https://example.test',
      tokenProvider: () => 'test-token',
      aiKeyProvider: () => testKey,
      client: MockClient((request) async {
        requests.add(request);
        return http.Response.bytes(
          utf8.encode(jsonEncode(request.method == 'POST' ? _reply : _package)),
          200,
        );
      }),
    );
    final chat = ChatController(api);
    addTearDown(chat.dispose);
    for (var i = 0; i < 6; i++) {
      expect(await chat.send(' 질문 $i '), isTrue);
    }
    final request = requests.last;
    expect(request.url.path, '/agent/chat');
    expect(request.headers['authorization'], 'Bearer test-token');
    expect(request.headers['x-gemini-key'], testKey);
    final messages = (jsonDecode(request.body) as Map)['messages'] as List;
    expect(messages, [
      for (var i = 1; i < 5; i++) ...[
        {'role': 'user', 'text': '질문 $i'},
        {'role': 'assistant', 'text': _reply['answer']},
      ],
      {'role': 'user', 'text': '질문 5'},
    ]);
    expect(chat.turns.last.reply.itinerary.single.spots.single.id, '1');
    final package = await chat.loadPackage('study');
    expect(requests.last.url.path, '/agent/chat/packages/study');
    expect(requests.last.headers.containsKey('x-gemini-key'), isFalse);
    expect(package.theme, '제주 설화');
  });

  testWidgets('무료 한도에 도달하면 설정 후 다시 보내고 패키지 상세를 열 수 있다', (tester) async {
    tester.view.physicalSize = const Size(400, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    final api = _ChatApi();
    final store = AiKeyStore(MemoryKeyVault());
    await tester.pumpWidget(JejuApp(api: api, auth: _SignedIn(), aiKey: store));
    await tester.pumpAndSettle();
    await tester.tap(find.text('AI 플래너').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text(Brand.chatName));
    await tester.pumpAndSettle();

    await tester.tap(find.text(Brand.chatPrompts.first));
    await tester.pumpAndSettle();
    expect(find.text('무료 질문을 모두 사용했어요.'), findsOneWidget);
    final send = find.widgetWithIcon(IconButton, Icons.send);
    expect(tester.widget<IconButton>(send).onPressed, isNull);
    await tester.tap(find.widgetWithText(TextButton, Brand.chatKey));
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField), 'synthetic_widget_input');
    await tester.tap(find.text('저장'));
    await tester.pumpAndSettle();
    await tester.pageBack();
    await tester.pumpAndSettle();

    await tester.tap(send);
    await tester.pumpAndSettle();
    expect(api.calls, 2);
    expect(find.text(Brand.chatItinerary), findsOneWidget);
    await tester.tap(find.text('신화 학습 코스'));
    await tester.pumpAndSettle();
    expect(api.packageIds, ['study']);
    expect(find.text(Brand.chatPrice), findsOneWidget);
    expect(find.text('성산일출봉'), findsOneWidget);
  });
}
