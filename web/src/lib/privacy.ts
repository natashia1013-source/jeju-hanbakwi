// 개인정보 처리방침 · 수집·이용 동의서 내용과 동의 여부 확인 순수 함수.
// 화면(guide/layout.tsx, privacy/page.tsx)과 테스트가 같은 기준을 씁니다.

export const PRIVACY_VERSION = "2026-12-04";
export const PRIVACY_STORAGE_KEY = "jeju_privacy_consent_v1";

export interface PrivacyConsentRecord {
  version: string;
  agreedAt: string;
}

export const PRIVACY_CONSENT_SUMMARY = {
  title: "개인정보 수집·이용 동의 (필수)",
  items: "구글 계정 식별자(UID), 이메일 주소",
  purpose: "회원 식별, 제주신화 AI 가이드 무료 이용(3회) 관리, 찜·여행 일정 저장",
  retention: "회원 탈퇴 또는 삭제 요청 시 즉시 파기",
  refusal:
    "동의를 거부할 수 있으나, 거부 시 구글 로그인 및 AI 가이드·찜·일정 저장 기능을 이용할 수 없습니다.",
  checkboxLabel: "개인정보 처리방침 및 개인정보 수집·이용(필수)에 동의합니다.",
  policyLinkLabel: "개인정보 처리방침 전문 보기",
  requiredHint: "구글 로그인(회원 가입)을 진행하려면 개인정보 수집·이용에 동의해 주세요.",
} as const;

export const PRIVACY_SECTIONS = [
  {
    heading: "1. 수집하는 개인정보 항목",
    body: "구글 로그인(최초 로그인 시 자동 회원 가입) 과정에서 구글 계정 고유 식별자(UID)와 이메일 주소를 수집합니다. 주민등록번호·전화번호·결제 정보는 수집하지 않으며, 사용자가 입력하는 개인 Gemini API 키는 브라우저에만 보관하고 서버에 저장하지 않습니다.",
  },
  {
    heading: "2. 수집·이용 목적",
    body: "회원 식별, 제주신화 AI 가이드 무료 질문(계정당 3회) 관리, 찜한 장소 및 저장한 여행 일정 제공을 위해서만 사용합니다.",
  },
  {
    heading: "3. 보유 및 이용 기간",
    body: "회원 탈퇴 또는 삭제 요청 시 지체 없이 파기합니다. 학습·포트폴리오 운영 종료 시에도 저장된 개인정보를 모두 삭제합니다.",
  },
  {
    heading: "4. 외부 서비스 처리 위탁",
    body: "로그인 인증과 데이터 보관을 위해 Google(OAuth), Supabase(인증·DB), Google Gemini API(질문 응답 생성)를 사용합니다. Gemini API에는 계정 이메일을 전달하지 않습니다.",
  },
  {
    heading: "5. 이용자 권리 및 문의처",
    body: "이용자는 언제든지 개인정보 열람·정정·삭제 및 동의 철회를 요청할 수 있습니다. 문의: github.com/natashia1013-source/jeju-hanbakwi",
  },
] as const;

/** 동의 체크가 되었을 때만 로그인(회원 가입)을 진행할 수 있습니다. */
export function canProceedWithConsent(agreed: boolean): boolean {
  return agreed === true;
}

/** 저장된 동의 기록이 현재 방침 버전과 일치하는지 확인합니다. */
export function isConsentCurrent(
  record: PrivacyConsentRecord | null,
  currentVersion: string = PRIVACY_VERSION,
): boolean {
  return record !== null && record.version === currentVersion && record.agreedAt.length > 0;
}

export function readConsentRecord(storage?: Pick<Storage, "getItem"> | null): PrivacyConsentRecord | null {
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (!target) return null;
  try {
    const raw = target.getItem(PRIVACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PrivacyConsentRecord>;
    if (typeof parsed.version === "string" && typeof parsed.agreedAt === "string") {
      return { version: parsed.version, agreedAt: parsed.agreedAt };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveConsentRecord(
  storage?: Pick<Storage, "setItem"> | null,
  now: Date = new Date(),
): PrivacyConsentRecord {
  const record: PrivacyConsentRecord = {
    version: PRIVACY_VERSION,
    agreedAt: now.toISOString(),
  };
  const target = storage ?? (typeof window !== "undefined" ? window.localStorage : null);
  if (target) {
    try {
      target.setItem(PRIVACY_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // 프라이빗 브라우징 등 저장소 제한 환경에서도 로그인 흐름이 죽지 않게 합니다.
    }
  }
  return record;
}
