// 공통 메뉴입니다.
// - 휴대폰(폭 768px 미만): 화면 맨 아래에 고정된 탭 4개
// - 넓은 화면(폭 768px 이상): 맨 위 줄에 로고 + 메뉴 4개 + "AI 도우미" 버튼
"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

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

/** 현재 화면의 메뉴는 남색 굵은 글씨, 나머지는 보조 글자색 */
function menuColor(active: boolean) {
  return active ? "font-bold text-primary" : "text-muted-foreground";
}

function Nav({ pathname }: { pathname: string | null }) {
  return (
    <>
      {/* 넓은 화면: 위쪽 메뉴 (md 미만에서는 숨김) — 바로 아래 이어지는 화면 위쪽 색 면과 같은 색 */}
      <header className="hidden bg-tint md:block">
        <div className="mx-auto flex h-16 w-full max-w-[1104px] items-center justify-between px-8">
          <Link href="/" className="type-section flex h-11 items-center font-black text-primary">
            동아리랑
          </Link>
          <nav aria-label="주 메뉴">
            <ul className="-mr-3 flex gap-2">
              {MENU.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-11 items-center px-3 ${menuColor(active)}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
              {/* 검색창이 없는 화면(달력, 상세)에서도 도우미를 열 수 있게 하는 버튼 — 넓은 화면에만 있습니다. */}
              <li>
                <button
                  type="button"
                  onClick={() => openChat()}
                  className="flex h-11 cursor-pointer items-center gap-1.5 px-3 font-medium text-primary"
                >
                  <MessageCircle aria-hidden className="size-4" />
                  AI 도우미
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* 휴대폰: 아래 고정 탭 (md 이상에서는 숨김) */}
      <nav
        aria-label="주 메뉴"
        className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background md:hidden"
      >
        <ul className="mx-auto flex w-full max-w-[480px]">
          {MENU.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`type-sub flex h-14 items-center justify-center ${menuColor(active)}`}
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
