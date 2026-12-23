// 모든 화면을 감싸는 공통 틀입니다.
// 글꼴을 불러오고 메뉴를 붙입니다. 내용을 가운데로 맞추는 일은 각 화면의 틀(page-frame.tsx)이 합니다.
import type { Metadata, Viewport } from "next";
import { Gothic_A1, Noto_Serif_KR } from "next/font/google";

import { ChatWidget } from "@/components/chat-widget";
import { SiteNav } from "@/components/site-nav";

import "./globals.css";

// 본문 글꼴: Gothic A1 (또렷한 고딕)
const bodyFont = Gothic_A1({
  variable: "--font-body",
  weight: ["400", "500", "700", "800"],
  subsets: ["latin"],
  display: "swap",
});

// 제목 글꼴: Noto Serif KR (명조) — 매거진 시안의 큰 제목·로고에 씁니다.
const titleFont = Noto_Serif_KR({
  variable: "--font-title",
  weight: ["700", "900"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "동아리랑",
  description: "한국외대 글로벌캠퍼스 동아리 안내",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${bodyFont.variable} ${titleFont.variable} h-full antialiased`}>
      <body className="min-h-full">
        <SiteNav />
        {/* 휴대폰: 아래 고정 탭에 가려지지 않게 아래를 비움(pb-20) */}
        <div className="pb-20 md:pb-16">{children}</div>
        {/* "동아리랑 도우미" 채팅 창 — 평소에는 안 보이고, 각 화면의 도우미 버튼을 누르면 열립니다. */}
        <ChatWidget />
      </body>
    </html>
  );
}
