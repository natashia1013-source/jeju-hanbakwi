"use client";

// 화면 맨 아래 바닥글(현무암 검정). 신화 여행 화면은 자기 바닥글(MythClosing)이 있어서 그 화면에서는 숨깁니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/hooks/useLang";
import { NAV_ITEMS } from "@/lib/brand";

export function SiteFooter() {
  const pathname = usePathname();
  const { t } = useLang();
  if (pathname.startsWith("/myth")) return null;

  return (
    <footer className="mt-24 bg-ink py-16 text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 md:grid-cols-[1fr_auto] lg:px-12">
        <div className="space-y-2">
          <p className="text-2xl font-bold">{t.brandName}</p>
          <p className="text-white/60">{t.tagline}</p>
        </div>
        <nav aria-label={t.footer.menu}>
          <p className="mb-4 text-sm text-white/40">{t.footer.menu}</p>
          <ul className="space-y-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="font-semibold text-white/75 hover:text-white">
                  {t.nav[item.key]}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/privacy" className="font-semibold text-white/75 hover:text-white">
                {t.ui.header.privacyPolicy}
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-xs text-white/40 md:col-span-2">{t.footer.notice}</p>
      </div>
    </footer>
  );
}
