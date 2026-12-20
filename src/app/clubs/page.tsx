// 동아리 목록 화면 (/clubs)
import type { Metadata } from "next";

import { ClubBrowser } from "@/components/club-browser";
import { getClubs } from "@/lib/data";

export const metadata: Metadata = { title: "동아리 | 동아리랑" };

export default async function ClubsPage() {
  const clubs = await getClubs();

  return (
    <main>
      {/* 화면 제목과 검색창은 ClubBrowser 안의 위쪽 색 면에 들어 있습니다. */}
      <ClubBrowser clubs={clubs} />
    </main>
  );
}
