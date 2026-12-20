// 달력 화면 (/calendar)
import type { Metadata } from "next";

import { MonthCalendar, type Recruitment } from "@/components/month-calendar";
import { PageBody, PageTop } from "@/components/page-frame";
import { getClubs, getEvents } from "@/lib/data";

export const metadata: Metadata = { title: "달력 | 동아리랑" };

export default async function CalendarPage() {
  const [clubs, events] = await Promise.all([getClubs(), getEvents()]);

  // 모집 날짜가 채워진 동아리만 달력에 넘깁니다. (지금은 모두 비어 있음)
  const recruitments: Recruitment[] = clubs
    .filter((club) => club.recruitStart !== null || club.recruitEnd !== null)
    .map((club) => ({
      clubId: club.id,
      clubName: club.name,
      division: club.division, // 모집 기간을 그 동아리 분과의 색으로 표시하는 데 씁니다
      start: club.recruitStart,
      end: club.recruitEnd,
    }));

  return (
    <main>
      <PageTop narrow>
        <h1 className="type-title pt-6 md:pt-10">달력</h1>
      </PageTop>
      <PageBody narrow>
        <MonthCalendar events={events} recruitments={recruitments} />
      </PageBody>
    </main>
  );
}
