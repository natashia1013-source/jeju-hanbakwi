import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jeju_hanbakwi/app.dart';
import 'package:jeju_hanbakwi/auth/ai_key_store.dart';
import 'package:jeju_hanbakwi/auth/auth_service.dart';
import 'package:jeju_hanbakwi/privacy.dart';
import 'package:jeju_hanbakwi/widgets/privacy_consent_dialog.dart';

import 'support.dart';

class _SpyAuth extends AuthService {
  _SpyAuth() : super(configured: true);
  int signInCalls = 0;

  @override
  Future<void> signInWithGoogle() async {
    signInCalls += 1;
  }
}

void main() {
  test('개인정보 동의가 true일 때만 진행을 허용한다', () {
    expect(PrivacyPolicy.canProceedWithConsent(false), isFalse);
    expect(PrivacyPolicy.canProceedWithConsent(true), isTrue);
    expect(PrivacyPolicy.sections.length, greaterThanOrEqualTo(4));
  });

  testWidgets('동의 체크 전에는 로그인 확인 버튼이 비활성화되고, 동의 후에만 로그인을 호출한다', (tester) async {
    tester.view.physicalSize = const Size(400, 900);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    final auth = _SpyAuth();
    await tester.pumpWidget(
      JejuApp(
        api: FakeApi(),
        auth: auth,
        aiKey: AiKeyStore(MemoryKeyVault()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('내 여행').last);
    await tester.pumpAndSettle();

    await tester.tap(find.text('구글로 로그인'));
    await tester.pumpAndSettle();

    expect(find.text(PrivacyPolicy.dialogTitle), findsOneWidget);
    final confirmFinder = find.widgetWithText(FilledButton, PrivacyPolicy.confirmButtonLabel);
    expect(tester.widget<FilledButton>(confirmFinder).onPressed, isNull);
    expect(auth.signInCalls, 0);

    // 전문 보기 화면이 열리는지 확인
    await tester.tap(find.text(PrivacyPolicy.viewPolicyLabel));
    await tester.pumpAndSettle();
    expect(find.byType(PrivacyPolicyScreen), findsOneWidget);
    expect(find.text(PrivacyPolicy.sections.first.heading), findsOneWidget);

    await tester.pageBack();
    await tester.pumpAndSettle();

    // 체크박스 선택 후 동의 버튼 활성화 및 로그인 호출 확인
    await tester.tap(find.byType(Checkbox));
    await tester.pumpAndSettle();
    expect(tester.widget<FilledButton>(confirmFinder).onPressed, isNotNull);

    await tester.tap(confirmFinder);
    await tester.pumpAndSettle();
    expect(auth.signInCalls, 1);
  });
}
