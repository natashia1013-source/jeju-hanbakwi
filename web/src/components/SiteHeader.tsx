"use client";

// 화면 맨 위에 붙어 있는 머리말. 좁은 화면에서도 메뉴와 언어 선택을 바로 누를 수 있게 펼쳐 둡니다.
// 홈·탐색·신화 여행은 머리말을 화면과 같은 색으로 시작하고, 내리면 배경을 투명하게 바꿉니다.
// 높이(h-14 = 56px)를 바꾸면 lib/scroll.ts 의 HEADER_HEIGHT 도 함께 바꿉니다.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, User } from "lucide-react";
import { LanguageSelect } from "@/components/LanguageSelect";
import { useLang } from "@/hooks/useLang";
import { useScrolled } from "@/hooks/useScrolled";
import { BRAND_HREF, MYTH_ADMIN, NAV_ITEMS } from "@/lib/brand";
import { HEADER_HEIGHT } from "@/lib/scroll";

const DARK_MYTH_SECTIONS = "#statement.bg-twilight, #gods, #stories, #places, #steps, #season, #closing";

export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useScrolled();
  const [darkPage, setDarkPage] = useState<string | null>(null);
  const { lang, t } = useLang();
  const isDarkNightRoute = pathname === "/myth-smash" || pathname.startsWith("/myth-smash/");
  const hasIslandBackground =
    pathname === "/home" ||
    pathname === "/explore" ||
    pathname === "/myth" ||
    pathname === "/guide" ||
    pathname === "/mypage";
  const background = isDarkNightRoute ? "bg-midnight" : "bg-island-sky";
  const scrolledBackground = isDarkNightRoute
    ? "bg-midnight/85 backdrop-blur-md"
    : hasIslandBackground
      ? "bg-transparent backdrop-blur-md"
      : "bg-island-sky/95 backdrop-blur-md";
  const lightText = isDarkNightRoute || (scrolled && darkPage === pathname);

  useEffect(() => {
    if (!hasIslandBackground) return;
    const main = document.querySelector("main");
    if (!main) return;
    const home = main.querySelector(".island-home");
    let frame = 0;

    // 머리말 가운데에 걸친 구역을 기준으로 글자색을 고릅니다.
    const update = () => {
      const line = HEADER_HEIGHT / 2;
      const bounds = home?.getBoundingClientRect();
      // 홈의 그라데이션은 66%에서 어두운 노을색에 닿습니다(globals.css).
      const darkHome = bounds && line >= bounds.top + bounds.height * 0.66;
      const darkSection = Array.from(main.querySelectorAll(DARK_MYTH_SECTIONS)).some((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= line && bottom > line;
      });
      setDarkPage(darkHome || darkSection || main.getBoundingClientRect().bottom <= line ? pathname : null);
    };

    function scheduleUpdate() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    const resize = new ResizeObserver(scheduleUpdate);
    resize.observe(main);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [hasIslandBackground, pathname]);

  // 화면 읽기 프로그램과 번역기가 지금 언어를 알도록 <html lang> 을 맞춥니다.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // 상세 화면(/spots/1)처럼 메뉴 아래쪽 주소도 그 메뉴에 있는 것으로 봅니다.
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-[background-color,border-color] duration-300 ${
        scrolled ? `border-current/15 ${scrolledBackground}` : `border-transparent ${background}`
      } ${lightText ? "text-star" : "text-ocean-ink"}`}
    >
      {/* 넓은 화면: 왼쪽·오른쪽 칸을 같은 너비로 두어야 가운데 메뉴가 화면 한가운데에 옵니다.
          좁은 화면: 칸을 나누면 이름이 너무 좁아지므로 차례로 놓고, 긴 이름(다른 언어)은 말줄임으로 자릅니다. */}
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 sm:gap-3 sm:px-4 md:grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:px-12">
        <Link href={BRAND_HREF} className="min-w-0 flex-1 truncate font-display font-bold md:text-lg">
          {t.brandName}
        </Link>

        <nav aria-label={t.ui.header.navAria} className="flex shrink-0 gap-2 text-xs sm:gap-4 sm:text-sm md:gap-6 lg:gap-8 md:text-base">
          {NAV_ITEMS.filter((item) => item.key !== "mypage").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={`whitespace-nowrap ${
                isCurrent(item.href) ? "font-bold" : "font-medium hover:underline"
              }`}
            >
              {t.nav[item.key]}
            </Link>
          ))}
          <Link
            href="/guide"
            aria-current={isCurrent("/guide") ? "page" : undefined}
            className={`whitespace-nowrap ${
              isCurrent("/guide") ? "font-bold" : "font-medium hover:underline"
            }`}
          >
            {t.ui.header.aiGuide}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1 justify-self-end sm:gap-1.5">
          <Link
            href="/mypage"
            aria-current={isCurrent("/mypage") ? "page" : undefined}
            aria-label={t.nav.mypage}
            title={t.nav.mypage}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-2 py-1.5 text-xs font-medium transition-[background-color,border-color] lg:px-2.5 lg:text-sm ${
              isCurrent("/mypage")
                ? "border-current/35 bg-current/15 font-bold"
                : "border-current/25 hover:bg-current/10"
            }`}
          >
            <User size={15} aria-hidden />
            <span className="hidden lg:inline">{t.nav.mypage}</span>
          </Link>
          <Link
            href={MYTH_ADMIN.href}
            aria-current={isCurrent(MYTH_ADMIN.href) ? "page" : undefined}
            aria-label={t.ui.header.adminMode}
            title={t.ui.header.adminMode}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-2 py-1.5 text-xs font-medium transition-[background-color,border-color] lg:px-2.5 lg:text-sm ${
              isCurrent(MYTH_ADMIN.href)
                ? "border-current/35 bg-current/15 font-bold"
                : "border-current/25 hover:bg-current/10"
            }`}
          >
            <Settings size={15} aria-hidden />
            <span className="hidden lg:inline">{t.ui.header.adminMode}</span>
          </Link>
          <LanguageSelect />
        </div>
      </div>
    </header>
  );
}
