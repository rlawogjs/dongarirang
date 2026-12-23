// 개설 가이드 화면 (/guide)
import type { Metadata } from "next";

import { GuideSteps } from "@/components/guide-steps";
import { PageBody, PageTop } from "@/components/page-frame";
import { GUIDE_INTRO, GUIDE_NOTES, GUIDE_TITLE } from "@/data/guide";
import { getClubs } from "@/lib/data";
import type { Club } from "@/lib/types";

export const metadata: Metadata = { title: "개설 가이드 | 동아리랑" };

export default async function GuidePage() {
  // 0단계의 "비슷한 동아리 찾기"에 쓸 동아리 목록입니다.
  // 불러오지 못해도 가이드 내용은 읽을 수 있게, 실패하면 null로 넘깁니다.
  let clubs: Club[] | null = null;
  try {
    clubs = await getClubs();
  } catch {
    clubs = null;
  }

  return (
    <main>
      <PageTop narrow>
        <p className="ui-kicker">GUIDE</p>
        <h1 className="type-title mt-2">{GUIDE_TITLE}</h1>
        <p className="mt-3 text-muted-foreground">{GUIDE_INTRO}</p>
      </PageTop>

      <PageBody narrow>
        <GuideSteps clubs={clubs} />

        <aside className="type-sub mt-8 space-y-2 border-l-2 border-foreground bg-muted px-4 py-4 text-muted-foreground">
          {GUIDE_NOTES.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </aside>
      </PageBody>
    </main>
  );
}
