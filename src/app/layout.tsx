// 모든 화면을 감싸는 공통 틀입니다.
// 글꼴을 불러오고, 내용을 가운데로 맞추고(휴대폰 480px, 넓은 화면 1040px), 메뉴를 붙입니다.
import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";

import { ChatWidget } from "@/components/chat-widget";
import { SiteNav } from "@/components/site-nav";

import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  weight: ["400", "500", "700", "900"], // 900은 로고·홈 큰 제목·분과 타일 숫자에 씁니다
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
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full">
        <SiteNav />
        {/* 휴대폰: 최대 480px, 아래 고정 탭에 가려지지 않게 아래를 비움(pb-20)
            넓은 화면(md): 내용 최대 1040px + 좌우 여백 32px씩 = 1104px */}
        <div className="mx-auto w-full max-w-[480px] px-5 pb-20 md:max-w-[1104px] md:px-8 md:pb-16">
          {children}
        </div>
        {/* "동아리랑 도우미" 채팅 창 — 평소에는 안 보이고, 각 화면의 도우미 버튼을 누르면 열립니다. */}
        <ChatWidget />
      </body>
    </html>
  );
}
