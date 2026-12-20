// 개설 가이드 화면 (/guide) — 지금은 제목과 "준비 중" 문구만 있습니다.
import type { Metadata } from "next";

export const metadata: Metadata = { title: "개설 가이드 | 동아리랑" };

export default function GuidePage() {
  return (
    <main className="pt-6 md:mx-auto md:max-w-[720px] md:pt-10">
      <h1 className="type-title">개설 가이드</h1>
      <p className="mt-3 text-muted-foreground">준비 중</p>
    </main>
  );
}
