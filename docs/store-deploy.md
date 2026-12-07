# Flutter 앱 스토어 배포 튜토리얼 (Google Play · App Store)

「제주섬 설화 이야기」 Flutter 앱(`app/`)을 **안드로이드(Google Play)** 와 **iOS(Apple App Store)** 에 올리기 전에 알아야 할 가입 조건, 비용, 업로드 조건과 실제 빌드·제출 절차를 정리했습니다.

---

## 1. 스토어별 가입 조건 · 비용 · 업로드 조건 비교

| 항목 | Google Play (Android) | Apple App Store (iOS) |
|---|---|---|
| **개발자 계정 가입 조건** | 만 18세 이상 구글 계정, 본인 신분증·주소 확인, 2단계 인증 필수(조직 계정은 D-U-N-S 번호 필요) | 만 18세 이상 Apple ID, 2단계 인증 필수, 신분증 인증(조직 계정은 법인 등록 및 D-U-N-S 번호 필요) |
| **개발자 등록 비용** | **미화 $25 (최초 1회 결제)** | **연 미화 $99 (매년 갱신, 한국 약 129,000원/년)** |
| **빌드 환경** | Windows · macOS · Linux 모두 가능 | **macOS + Xcode 필수** (Windows 에서는 iOS 앱 빌드·서명 불가) |
| **업로드 파일 형식** | **Android App Bundle (`.aab`) 필수** (신규 앱은 `.apk` 업로드 불가) | **`.ipa`** 또는 Xcode Archive → App Store Connect 업로드 |
| **최신 SDK · OS 기준** | 매년 갱신되는 Google Play 타겟 API 레벨(`targetSdk`) 충족 필요 | Apple 지정 최신 Xcode · iOS SDK 버전으로 빌드 필요 |
| **신규 개인 계정 출시 조건** | **비공개 테스트 테스터 최소 12명 × 연속 14일** 완료 후 프로덕션 출시 신청 가능 | 별도 14일 의무 테스트 없음(TestFlight 테스트 권장 후 App Review 심사) |
| **개인정보 필수 항목** | 개인정보 처리방침 공개 URL + Play Console **데이터 보안(Data Safety)** 설문 작성 | 개인정보 처리방침 공개 URL + App Store Connect **앱 개인정보 보호(App Privacy)** 설문 작성 |
| **로그인 · 계정 정책 주의** | 계정 생성 기능이 있으면 **계정·데이터 삭제 안내(앱 내 및 웹 URL)** 필요 | 구글 로그인 등 타사 소셜 로그인 제공 시 **Sign in with Apple 병행 제공 요구(가이드라인 4.8)** + **앱 내 계정 삭제 기능(가이드라인 5.1.1(v))** 필요 |
| **심사 소요 시간** | 보통 1~7일 (신규 계정·첫 출시는 더 걸릴 수 있음) | 보통 1~3일 (반려 시 사유 수정 후 재제출) |

---

## 2. 이 프로젝트(`app/`) 현재 준비 상태 점검

| 항목 | 현재 상태 | 확인 위치 · 비고 |
|---|---|---|
| 앱 표시 이름 | ✅ `제주섬 설화 이야기` 설정 완료 | `app/android/app/src/main/AndroidManifest.xml` |
| 인터넷 권한 · 구글 로그인 딥링크 | ✅ `INTERNET` 권한 및 `login-callback` 스킴 설정 완료 | `AndroidManifest.xml`, `app/lib/auth/auth_service.dart` |
| Android 릴리스 서명 구조 | ✅ `key.properties` 자동 연동 준비 완료 | `app/android/app/build.gradle.kts`, `app/android/key.properties.example` |
| 개인정보 처리방침 URL · 앱 내 동의 절차 | ✅ 웹 `/privacy` 및 앱 로그인 전 동의 창 구현 완료 | `https://jeju-hanbakwi-dusky.vercel.app/privacy`, `app/lib/widgets/privacy_consent_dialog.dart` |
| 서명 키·프로덕션 설정 git 제외 | ✅ `.gitignore` 등록 완료 | `app/.gitignore` (`key.properties`, `*.jks`, `env.prod.json`) |
| 고유 패키지 ID (`applicationId`) | ⏳ 출시 전 본인 도메인으로 변경 필요 | 현재 `com.goldmagnet.jeju_hanbakwi` (강사 기본값) |
| 앱 아이콘 · 스토어 스크린샷 | ⏳ 출시 전 자체 아이콘(512×512) · 캡처 준비 필요 | 현재 Flutter 기본 아이콘 사용 중 |
| iOS 플랫폼 폴더 (`app/ios/`) | ⏳ macOS 에서 생성 필요 | Windows 기반 제작으로 `ios/` 미생성 상태 |

---

## 3. Google Play (Android) 배포 단계별 튜토리얼

### 1단계. Google Play Console 개발자 등록
1. [Google Play Console](https://play.google.com/console) 에 접속해 구글 계정으로 가입합니다.
2. 개인 또는 조직 유형을 선택하고 등록비 **$25(1회)** 를 결제합니다.
3. 안내에 따라 신분증·결제 프로필·본인 확인을 완료합니다.

### 2단계. 고유 `applicationId` 와 딥링크 스킴 확정 (출시 전 1회)
Google Play 에서 `applicationId` 는 전 세계 유일해야 하며 한 번 출시하면 바꿀 수 없습니다.
- `app/android/app/build.gradle.kts` 의 `applicationId` 및 `namespace` 를 본인 고유 ID(예: `com.natashia.jejusulhwa`)로 변경합니다.
- `app/android/app/src/main/AndroidManifest.xml` 의 `android:scheme` 와 `app/lib/auth/auth_service.dart` 의 `appLoginCallback` 도 같은 스킴으로 맞춥니다.
- Supabase > **Authentication > URL Configuration > Redirect URLs** 에 새 딥링크 주소(`com.natashia.jejusulhwa://login-callback`)를 등록합니다.

### 3단계. 업로드 키스토어(`.jks`) 만들기
프로젝트의 `app/` 폴더에서 JDK 의 `keytool` 로 업로드 키를 생성합니다. (**키스토어 파일과 비밀번호는 잃어버리면 앱 업데이트가 불가능하므로 안전하게 백업하고, 절대 git 에 올리지 마세요.**)

```powershell
cd app
keytool -genkey -v -keystore upload-keystore.jks -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

예시 파일을 복사해 실제 비밀번호와 경로를 적습니다.

```powershell
Copy-Item android\key.properties.example android\key.properties
```

`app/android/key.properties`:
```properties
storePassword=설정한_스토어_비밀번호
keyPassword=설정한_키_비밀번호
keyAlias=upload
storeFile=../upload-keystore.jks
```

### 4단계. 프로덕션 환경 파일 만들고 `.aab` 빌드
운영 서버 주소를 담은 `app/env.prod.json` 을 만듭니다(`.gitignore` 에 제외됨).

```json
{
  "API_URL": "https://jeju-hanbakwi-api-beta.vercel.app",
  "WEB_URL": "https://jeju-hanbakwi-dusky.vercel.app",
  "SUPABASE_URL": "https://<내-프로젝트>.supabase.co",
  "SUPABASE_ANON_KEY": "<Supabase-공개-anon-키>"
}
```

버전(`app/pubspec.yaml` 의 `version: 1.0.0+1` — 배포할 때마다 `+1` 의 빌드 번호 증가)을 확인한 뒤 릴리스 번들(`.aab`)을 빌드합니다.

```powershell
cd app
flutter pub get
flutter analyze
flutter test
flutter build appbundle --release --dart-define-from-file=env.prod.json
```

성공하면 `app/build/app/outputs/bundle/release/app-release.aab` 파일이 생성됩니다.

### 5단계. Play Console 등록 · 심사 제출
1. **앱 만들기**: 앱 이름(`제주섬 설화 이야기`), 기본 언어(한국어), 무료 앱 선택
2. **스토어 등록정보 작성**:
   - 앱 아이콘: `512 × 512 px` PNG
   - 그래픽 이미지(Feature Graphic): `1024 × 500 px` PNG/JPEG
   - 휴대전화 스크린샷: 최소 2장 이상 (권장 4~8장, 16:9 또는 9:16)
   - 간단한 설명(80자 이내) 및 자세한 설명(4,000자 이내)
3. **앱 콘텐츠 설문 작성**:
   - **개인정보 처리방침 URL**: `https://jeju-hanbakwi-dusky.vercel.app/privacy`
   - **데이터 보안(Data Safety)**: 이메일·사용자 ID 수집(계정 관리 목적), 전송 중 암호화(HTTPS), 제3자 공유 없음 선택
   - **콘텐츠 등급 · 타겟층 · 광고 여부** 설문 제출
4. **비공개 테스트 → 프로덕션 출시**:
   - **테스트 > 비공개 테스트** 트랙에 `app-release.aab` 업로드
   - 신규 개인 계정은 테스터 **12명 이상이 14일 연속** 옵트인 상태를 유지한 뒤 프로덕션 액세스 신청 → 승인 후 프로덕션 출시

---

## 4. Apple App Store (iOS) 배포 단계별 튜토리얼

> **필수 준비물**: macOS 컴퓨터, 최신 **Xcode** (Mac App Store 설치), **Apple Developer Program** 가입(연 $99), 실제 iPhone(테스트 권장)

### 1단계. macOS 에서 iOS 플랫폼 추가
현재 저장소의 `app/` 에는 `ios/` 폴더가 없으므로, macOS 에서 저장소를 받은 뒤 아래 명령으로 iOS 폴더를 생성합니다.

```bash
cd app
flutter create --platforms=ios .
flutter pub get
```

### 2단계. Xcode 프로젝트 · 서명 · URL Scheme 설정
1. Xcode 로 `app/ios/Runner.xcworkspace` 를 엽니다 (`.xcodeproj` 가 아니라 `.xcworkspace`).
2. **Runner > Signing & Capabilities**:
   - **Team**: 가입한 Apple Developer 계정 선택
   - **Bundle Identifier**: 고유 ID 입력 (예: `com.natashia.jejusulhwa`)
   - **Display Name**: `제주섬 설화 이야기`
3. **딥링크 등록 (`ios/Runner/Info.plist`)**: 구글 로그인 후 앱으로 돌아오도록 `CFBundleURLTypes` 에 `com.goldmagnet.jejuhanbakwi` (또는 새로 정한 스킴)를 추가합니다.
4. **앱 아이콘**: `ios/Runner/Assets.xcassets/AppIcon.appiconset` 에 `1024 × 1024 px` 아이콘(투명 배경 금지)을 넣습니다.

### 3단계. App Store 심사 정책 사전 확인 (중요)
- **Sign in with Apple (가이드라인 4.8)**: 현재 앱은 구글 로그인(타사 소셜 로그인)을 사용합니다. App Store 정식 출시 시 Apple 은 **Sign in with Apple 로그인 버튼을 함께 제공**하도록 요구하므로, 출시 전 Supabase Apple Provider + Sign in with Apple 연동을 추가해야 합니다.
- **계정 삭제 기능 (가이드라인 5.1.1(v))**: 회원 가입/로그인이 있는 앱은 앱 안에서 계정 삭제를 요청할 수 있는 경로를 제공해야 합니다.

### 4단계. iOS 릴리스 빌드 및 업로드

```bash
cd app
flutter build ipa --release --dart-define-from-file=env.prod.json
```

생성된 `app/build/ios/ipa/*.ipa` 파일을 macOS **Transporter** 앱 또는 Xcode **Window > Organizer > Distribute App** 으로 App Store Connect 에 업로드합니다.

### 5단계. App Store Connect 등록 · TestFlight · 심사 제출
1. [App Store Connect](https://appstoreconnect.apple.com) > **나의 앱 > 신규 앱** 생성 (Bundle ID 연결)
2. **TestFlight** 에서 먼저 본인 iPhone 으로 설치해 로그인·설화·AI 가이드 동작을 확인합니다.
3. **App Store 탭**에서 스크린샷(6.9인치/6.5인치 등 필수 규격), 설명, 키워드, 지원 URL, **개인정보 처리방침 URL**(`https://jeju-hanbakwi-dusky.vercel.app/privacy`), **앱 개인정보 보호(App Privacy)** 설문을 채웁니다.
4. **심사 정보**에 로그인 테스트 방법(또는 데모 계정)을 적고 **심사를 위해 제출**을 누릅니다.
