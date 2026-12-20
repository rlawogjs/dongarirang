// 동아리 목록 화면 (/clubs)
import type { Metadata } from "next";

import { ClubBrowser } from "@/components/club-browser";
import { getClubs } from "@/lib/data";

export const metadata: Metadata = { title: "동아리 | 동아리랑" };

export default async function ClubsPage() {
  const clubs = await getClubs();

  return (
    <main className="pt-6 md:pt-10">
      <h1 className="type-title">동아리</h1>
      <ClubBrowser clubs={clubs} />
    </main>
  );
}
