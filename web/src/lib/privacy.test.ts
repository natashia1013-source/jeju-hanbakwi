import { describe, expect, it } from "vitest";
import {
  PRIVACY_CONSENT_SUMMARY,
  PRIVACY_SECTIONS,
  PRIVACY_STORAGE_KEY,
  PRIVACY_VERSION,
  canProceedWithConsent,
  isConsentCurrent,
  readConsentRecord,
  saveConsentRecord,
} from "./privacy";

function makeMemoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe("개인정보 수집·이용 동의 순수 함수", () => {
  it("동의 체크가 true일 때만 로그인을 허용한다", () => {
    expect(canProceedWithConsent(false)).toBe(false);
    expect(canProceedWithConsent(true)).toBe(true);
  });

  it("동의 기록을 저장하고 현재 버전 여부를 확인한다", () => {
    const storage = makeMemoryStorage();
    expect(readConsentRecord(storage)).toBeNull();
    expect(isConsentCurrent(readConsentRecord(storage))).toBe(false);

    const saved = saveConsentRecord(storage, new Date("2026-12-04T09:00:00.000Z"));
    expect(saved.version).toBe(PRIVACY_VERSION);
    expect(readConsentRecord(storage)).toEqual(saved);
    expect(isConsentCurrent(readConsentRecord(storage))).toBe(true);
    expect(isConsentCurrent(readConsentRecord(storage), "2027-01-01")).toBe(false);
  });

  it("잘못된 JSON이 들어 있어도 예외 없이 null을 반환한다", () => {
    const storage = makeMemoryStorage();
    storage.setItem(PRIVACY_STORAGE_KEY, "{broken");
    expect(readConsentRecord(storage)).toBeNull();
  });

  it("필수 항목·목적·보유 기간과 처리방침 조항이 비어 있지 않다", () => {
    expect(PRIVACY_CONSENT_SUMMARY.items).toContain("이메일");
    expect(PRIVACY_CONSENT_SUMMARY.retention).toContain("파기");
    expect(PRIVACY_SECTIONS.length).toBeGreaterThanOrEqual(4);
  });
});
