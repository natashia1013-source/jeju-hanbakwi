import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { PRIVACY_CONSENT_SUMMARY, PRIVACY_SECTIONS, PRIVACY_VERSION } from "@/lib/privacy";
import { btnOutline, card } from "@/components/ui";

export const metadata: Metadata = {
  title: `개인정보 처리방침 | ${BRAND.name}`,
  description: `${BRAND.name} 개인정보 처리방침 및 개인정보 수집·이용 동의서`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-primary">시행일: {PRIVACY_VERSION}</p>
        <h1 className="text-3xl font-extrabold">개인정보 처리방침 및 수집·이용 동의서</h1>
        <p className="text-sm text-muted">
          「{BRAND.name}」는 구글 로그인(회원 가입) 시 최소한의 개인정보만 수집·이용합니다.
        </p>
      </header>

      <section className={`${card} space-y-3 p-5`}>
        <h2 className="text-lg font-bold">{PRIVACY_CONSENT_SUMMARY.title}</h2>
        <dl className="grid gap-2 text-sm">
          <div>
            <dt className="font-semibold text-ink">수집 항목 (필수)</dt>
            <dd className="text-muted">{PRIVACY_CONSENT_SUMMARY.items}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">수집·이용 목적</dt>
            <dd className="text-muted">{PRIVACY_CONSENT_SUMMARY.purpose}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">보유·이용 기간</dt>
            <dd className="text-muted">{PRIVACY_CONSENT_SUMMARY.retention}</dd>
          </div>
        </dl>
        <p className="text-xs text-muted">{PRIVACY_CONSENT_SUMMARY.refusal}</p>
      </section>

      <div className="space-y-4">
        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.heading} className={`${card} space-y-2 p-5`}>
            <h2 className="text-base font-bold">{section.heading}</h2>
            <p className="text-sm leading-relaxed text-muted">{section.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/guide" className={btnOutline}>
          AI 가이드로 돌아가기
        </Link>
        <Link href="/myth" className={btnOutline}>
          신화 여행으로 돌아가기
        </Link>
      </div>
    </div>
  );
}
