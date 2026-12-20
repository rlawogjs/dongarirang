// 화면 맨 아래에 고정된 탭 4개입니다.
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

const TABS = [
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

function Tabs({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="주 메뉴"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background"
    >
      <ul className="mx-auto flex w-full max-w-[480px]">
        {TABS.map((tab) => {
          const active = isActive(pathname, tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`type-sub flex h-14 items-center justify-center ${
                  active ? "font-bold text-primary" : "text-muted-foreground"
                }`}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function TabsWithPath() {
  return <Tabs pathname={usePathname()} />;
}

export function TabBar() {
  // 주소를 아직 모르는 순간에는 선택 표시 없이 탭만 먼저 보여 줍니다.
  return (
    <Suspense fallback={<Tabs pathname={null} />}>
      <TabsWithPath />
    </Suspense>
  );
}
