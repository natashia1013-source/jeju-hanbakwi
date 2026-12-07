import 'package:flutter/material.dart';

import '../privacy.dart';
import '../theme.dart';
import 'state_views.dart';

/// 구글 로그인(최초 로그인 시 자동 회원 가입) 전에 개인정보 수집·이용 필수 동의를 받습니다.
/// 사용자가 체크하고 확인을 누르면 true, 취소하거나 닫으면 false를 돌려줍니다.
Future<bool> confirmPrivacyConsent(BuildContext context) async {
  final agreed = await showDialog<bool>(
    context: context,
    builder: (_) => const _PrivacyConsentDialog(),
  );
  return agreed == true;
}

class _PrivacyConsentDialog extends StatefulWidget {
  const _PrivacyConsentDialog();

  @override
  State<_PrivacyConsentDialog> createState() => _PrivacyConsentDialogState();
}

class _PrivacyConsentDialogState extends State<_PrivacyConsentDialog> {
  bool _agreed = false;

  @override
  Widget build(BuildContext context) {
    final canProceed = PrivacyPolicy.canProceedWithConsent(_agreed);
    return AlertDialog(
      title: const Text(PrivacyPolicy.dialogTitle),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('• 수집 항목: ${PrivacyPolicy.items}'),
            const SizedBox(height: 6),
            const Text('• 이용 목적: ${PrivacyPolicy.purpose}'),
            const SizedBox(height: 6),
            const Text('• 보유 기간: ${PrivacyPolicy.retention}'),
            const SizedBox(height: 10),
            const Text(
              PrivacyPolicy.refusal,
              style: TextStyle(fontSize: 12, color: AppColors.muted),
            ),
            const SizedBox(height: 6),
            Align(
              alignment: Alignment.centerLeft,
              child: TextButton(
                onPressed: () => PrivacyPolicyScreen.open(context),
                style: TextButton.styleFrom(padding: EdgeInsets.zero),
                child: const Text(PrivacyPolicy.viewPolicyLabel),
              ),
            ),
            const Divider(),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              controlAffinity: ListTileControlAffinity.leading,
              value: _agreed,
              onChanged: (value) => setState(() => _agreed = value ?? false),
              title: const Text(
                PrivacyPolicy.checkboxLabel,
                style: TextStyle(fontSize: 13),
              ),
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(false),
          child: const Text(PrivacyPolicy.cancelButtonLabel),
        ),
        FilledButton(
          onPressed: canProceed ? () => Navigator.of(context).pop(true) : null,
          child: const Text(PrivacyPolicy.confirmButtonLabel),
        ),
      ],
    );
  }
}

/// 개인정보 처리방침 및 수집·이용 동의서 전문 화면.
class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

  static Future<void> open(BuildContext context) =>
      Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const PrivacyPolicyScreen()));

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text(PrivacyPolicy.screenTitle)),
      body: SafeArea(
        child: CenteredBody(
          maxWidth: 760,
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              const Text(
                '시행일: ${PrivacyPolicy.version}',
                style: TextStyle(fontSize: 12, color: AppColors.muted),
              ),
              const SizedBox(height: 12),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: const [
                      Text(PrivacyPolicy.dialogTitle, style: TextStyle(fontWeight: FontWeight.bold)),
                      SizedBox(height: 8),
                      Text('• 수집 항목(필수): ${PrivacyPolicy.items}'),
                      SizedBox(height: 4),
                      Text('• 수집·이용 목적: ${PrivacyPolicy.purpose}'),
                      SizedBox(height: 4),
                      Text('• 보유·이용 기간: ${PrivacyPolicy.retention}'),
                      SizedBox(height: 8),
                      Text(PrivacyPolicy.refusal, style: TextStyle(fontSize: 12, color: AppColors.muted)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              for (final section in PrivacyPolicy.sections) ...[
                Text(section.heading, style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 6),
                Text(section.body, style: const TextStyle(height: 1.5)),
                const SizedBox(height: 16),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
