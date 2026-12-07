/// 개인정보 처리방침 및 수집·이용 동의 문구와 순수 확인 함수.
/// 웹(`web/src/lib/privacy.ts`) 및 문서(`docs/privacy.md`)와 같은 기준을 씁니다.
class PrivacySection {
  const PrivacySection({required this.heading, required this.body});

  final String heading;
  final String body;
}

class PrivacyPolicy {
  static const String version = '2026-12-04';
  static const String screenTitle = '개인정보 처리방침';
  static const String dialogTitle = '개인정보 수집·이용 동의 (필수)';
  static const String items = '구글 계정 식별자(UID), 이메일 주소';
  static const String purpose = '회원 식별, 제주신화 AI 가이드 무료 이용(3회) 관리, 찜·여행 일정 저장';
  static const String retention = '회원 탈퇴 또는 삭제 요청 시 즉시 파기';
  static const String refusal =
      '동의를 거부할 수 있으나, 거부 시 구글 로그인 및 AI 가이드·찜·일정 저장 기능을 이용할 수 없습니다.';
  static const String checkboxLabel = '개인정보 처리방침 및 개인정보 수집·이용(필수)에 동의합니다.';
  static const String viewPolicyLabel = '개인정보 처리방침 전문 보기';
  static const String confirmButtonLabel = '동의하고 구글로 로그인';
  static const String cancelButtonLabel = '취소';

  static const List<PrivacySection> sections = [
    PrivacySection(
      heading: '1. 수집하는 개인정보 항목',
      body:
          '구글 로그인(최초 로그인 시 자동 회원 가입) 과정에서 구글 계정 고유 식별자(UID)와 이메일 주소를 수집합니다. '
          '주민등록번호·전화번호·결제 정보는 수집하지 않으며, 사용자가 입력하는 개인 Gemini API 키는 기기 보안 저장소에만 보관하고 서버에 저장하지 않습니다.',
    ),
    PrivacySection(
      heading: '2. 수집·이용 목적',
      body: '회원 식별, 제주신화 AI 가이드 무료 질문(계정당 3회) 관리, 찜한 장소 및 저장한 여행 일정 제공을 위해서만 사용합니다.',
    ),
    PrivacySection(
      heading: '3. 보유 및 이용 기간',
      body: '회원 탈퇴 또는 삭제 요청 시 지체 없이 파기합니다. 학습·포트폴리오 운영 종료 시에도 저장된 개인정보를 모두 삭제합니다.',
    ),
    PrivacySection(
      heading: '4. 외부 서비스 처리 위탁',
      body: '로그인 인증과 데이터 보관을 위해 Google(OAuth), Supabase(인증·DB), Google Gemini API(질문 응답 생성)를 사용합니다. '
          'Gemini API에는 계정 이메일을 전달하지 않습니다.',
    ),
    PrivacySection(
      heading: '5. 이용자 권리 및 문의처',
      body: '이용자는 언제든지 개인정보 열람·정정·삭제 및 동의 철회를 요청할 수 있습니다. '
          '문의: github.com/natashia1013-source/jeju-hanbakwi',
    ),
  ];

  /// 필수 동의 체크가 되었을 때만 로그인(회원 가입)을 진행합니다.
  static bool canProceedWithConsent(bool agreed) => agreed;
}
