// 모든 화면을 감싸는 공통 틀입니다.
// 글꼴을 불러오고, 내용을 가운데 최대 480px로 맞추고, 아래에 탭 메뉴를 붙입니다.
import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR } from "next/font/google";

import { TabBar } from "@/components/tab-bar";

import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-sans-kr",
  weight: ["400", "500", "700"],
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
        {/* pb-20: 아래 고정 탭에 내용이 가려지지 않게 비워 두는 공간 */}
        <div className="mx-auto min-h-dvh w-full max-w-[480px] px-5 pb-20">
          {children}
        </div>
        <TabBar />
      </body>
    </html>
  );
}
