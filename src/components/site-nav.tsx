// 공통 메뉴입니다.
// - 맨 위 줄(모든 화면): 로고 + "AI 도우미" 버튼. 아래에 신문 제호 같은 겹선이 있습니다.
//   넓은 화면(폭 768px 이상)에서는 가운데에 메뉴 4개도 함께 보입니다.
// - 휴대폰(폭 768px 미만): 메뉴 4개는 화면 맨 아래에 고정된 탭으로 보입니다.
"use client";

import { Sparkle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { CONTAINER } from "@/components/page-frame";
import { openChat } from "@/lib/chat/open";

const MENU = [
  { href: "/", label: "홈" },
  { href: "/clubs", label: "동아리" },
  { href: "/calendar", label: "달력" },
  { href: "/guide", label: "개설 가이드" },
];

function isActive(pathname: string | null, href: string) {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** 현재 화면의 메뉴는 붉은 글씨, 나머지는 기본 글자색 */
function menuColor(active: boolean) {
  return active ? "text-primary" : "";
}

/** 로고 앞의 붉은 별표 (여덟 갈래) */
function LogoMark() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-[0.78em] shrink-0 text-primary"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.4"
      strokeLinecap="round"
    >
      <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9 4.9 19.1" />
    </svg>
  );
}

function Nav({ pathname }: { pathname: string | null }) {
  return (
    <>
      <header className={CONTAINER}>
        <div className="ui-topbar flex items-center justify-between gap-4">
          <Link href="/" className="ui-logo flex h-11 items-center gap-1.5">
            <LogoMark />
            동아리랑
          </Link>

          {/* 넓은 화면: 가운데 메뉴 (md 미만에서는 숨김) */}
          <nav aria-label="주 메뉴" className="hidden md:block">
            <ul className="flex gap-2 lg:gap-5">
              {MENU.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`ui-menu flex h-11 items-center px-2 ${menuColor(active)}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* 어느 화면에서나 도우미를 열 수 있는 버튼 */}
          <button
            type="button"
            onClick={() => openChat()}
            className="ui-cta flex h-10 cursor-pointer items-center gap-1.5 px-3.5 text-[13px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-11 md:px-[19px] md:text-[15px]"
          >
            <Sparkle aria-hidden className="size-4" />
            AI 도우미
          </button>
        </div>
      </header>

      {/* 휴대폰: 아래 고정 탭 (md 이상에서는 숨김) */}
      <nav
        aria-label="주 메뉴"
        className="ui-tabbar fixed inset-x-0 bottom-0 z-10 md:hidden"
      >
        <ul className="mx-auto flex w-full max-w-[480px]">
          {MENU.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-14 items-center justify-center text-[14px] font-semibold ${menuColor(active)}`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

function NavWithPath() {
  return <Nav pathname={usePathname()} />;
}

export function SiteNav() {
  // 주소를 아직 모르는 순간에는 선택 표시 없이 메뉴만 먼저 보여 줍니다.
  return (
    <Suspense fallback={<Nav pathname={null} />}>
      <NavWithPath />
    </Suspense>
  );
}
