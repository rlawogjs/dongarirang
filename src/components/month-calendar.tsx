// 월별 달력입니다. 모집 기간인 날에는 그 동아리 분과의 옅은 색을 칠합니다.
// (같은 날 여러 분과가 모집 중이면 옅은 면 색으로 칠합니다.)
// 일정이 있는 날은 휴대폰에서는 검은 점, 넓은 화면에서는 칸 안에 일정 제목을 보여 줍니다.
// 토요일은 파랑, 일요일과 공휴일은 빨강이고, 공휴일은 날짜 아래에 이름이 나옵니다.
// (빨강은 공휴일에만 쓰려고, 오늘·일정 표시는 잉크색으로 합니다.)
"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";

import { DivisionPill } from "@/components/club-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HOLIDAYS } from "@/data/holidays";
import { divisionColor } from "@/lib/division-colors";
import { formatPeriod, toDateKey } from "@/lib/format";
import type { CalendarEvent } from "@/lib/types";

export type Recruitment = {
  clubId: string;
  clubName: string;
  division: string;
  start: string | null;
  end: string | null;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 날짜("2027-02-07") → 공휴일 이름 */
const HOLIDAY_NAMES = new Map(HOLIDAYS.map((holiday) => [holiday.date, holiday.name]));

/** 요일 색: 일요일(0)은 빨강, 토요일(6)은 파랑, 평일은 색을 따로 주지 않음 */
function weekdayColor(weekdayIndex: number) {
  if (weekdayIndex === 0) return "text-holiday";
  if (weekdayIndex === 6) return "text-saturday";
  return "";
}

type View = { year: number; monthIndex: number; today: string };

/** 그 날짜가 모집 기간 안에 있는지 (시작일이나 종료일이 비어 있으면 그쪽은 열려 있다고 봅니다) */
function isWithin(dateKey: string, start: string | null, end: string | null) {
  return (start === null || start <= dateKey) && (end === null || dateKey <= end);
}

export function MonthCalendar({
  events,
  recruitments,
}: {
  events: CalendarEvent[];
  recruitments: Recruitment[];
}) {
  // 오늘 날짜는 브라우저에서 화면이 뜬 뒤에 알아냅니다.
  const [view, setView] = useState<View | null>(null);
  // 눌러서 이름을 펼쳐 본 공휴일 날짜 (없으면 null)
  const [openHoliday, setOpenHoliday] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    startTransition(() =>
      setView({
        year: now.getFullYear(),
        monthIndex: now.getMonth(),
        today: toDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
      }),
    );
  }, []);

  if (view === null) {
    // 오늘 날짜를 알기 전: 달력 자리만 비워 둡니다.
    return <div className="mt-4 min-h-[420px]" aria-hidden />;
  }

  const { year, monthIndex, today } = view;

  const moveMonth = (step: number) => {
    const moved = new Date(year, monthIndex + step, 1);
    setView({ ...view, year: moved.getFullYear(), monthIndex: moved.getMonth() });
    setOpenHoliday(null);
  };

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  // 1일 앞의 빈 칸(null) + 1일부터 말일까지
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const monthStart = toDateKey(year, monthIndex, 1);
  const monthEnd = toDateKey(year, monthIndex, daysInMonth);

  const monthEvents = events
    .filter((event) => monthStart <= event.date && event.date <= monthEnd)
    .sort((a, b) => a.date.localeCompare(b.date));
  const eventsOn = (dateKey: string) => monthEvents.filter((event) => event.date === dateKey);

  // 이 달과 모집 기간이 겹치는 동아리
  const monthRecruitments = recruitments.filter(
    (r) => (r.start === null || r.start <= monthEnd) && (r.end === null || monthStart <= r.end),
  );

  return (
    <>
      <div className="mt-6 flex items-center justify-between md:mt-8">
        <Button
          variant="outline"
          size="icon"
          aria-label="이전 달"
          onClick={() => moveMonth(-1)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <h2 className="type-section" aria-live="polite">
          {year}년 {monthIndex + 1}월
        </h2>
        <Button
          variant="outline"
          size="icon"
          aria-label="다음 달"
          onClick={() => moveMonth(1)}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-y-1 text-center md:gap-y-0 md:pl-px">
        {WEEKDAYS.map((weekday, weekdayIndex) => (
          <div
            key={weekday}
            className={`ui-kicker pb-2 ${weekdayColor(weekdayIndex) || "text-muted-foreground"}`}
          >
            {weekday}
          </div>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <div key={`blank-${index}`} />;

          const dateKey = toDateKey(year, monthIndex, day);
          const isToday = dateKey === today;
          const dayEvents = eventsOn(dateKey);
          const hasEvent = dayEvents.length > 0;
          // 이 날 모집 중인 동아리들의 분과 (겹치는 것은 한 번만)
          const recruitingDivisions = [
            ...new Set(
              monthRecruitments
                .filter((r) => isWithin(dateKey, r.start, r.end))
                .map((r) => r.division),
            ),
          ];
          const recruiting = recruitingDivisions.length > 0;
          // 한 분과만 모집 중이면 그 분과의 옅은 색, 여러 분과면 옅은 면 색
          const recruitColor =
            recruitingDivisions.length === 1
              ? divisionColor(recruitingDivisions[0]).band
              : recruiting
                ? "bg-muted"
                : "";
          const holidayName = HOLIDAY_NAMES.get(dateKey);
          // 날짜 숫자 색: 공휴일이면 빨강이 우선(토요일이어도 빨강), 아니면 요일 색
          const dayColor =
            holidayName !== undefined
              ? "text-holiday"
              : weekdayColor(index % 7);
          // 공휴일 칸은 누를 수 있는 버튼으로 만들어, 누르면 달력 아래에 전체 이름이 나옵니다.
          const Cell = holidayName !== undefined ? "button" : "div";

          return (
            <Cell
              key={dateKey}
              {...(holidayName !== undefined && {
                type: "button" as const,
                title: holidayName,
                "aria-expanded": openHoliday === dateKey,
                onClick: () => setOpenHoliday(openHoliday === dateKey ? null : dateKey),
              })}
              className={`flex h-14 min-w-0 flex-col items-center justify-start border pt-1.5 md:-mt-px md:-ml-px md:h-28 md:items-start md:justify-start md:overflow-hidden md:p-2 md:text-left ${
                isToday ? "z-[1] border-foreground outline outline-1 -outline-offset-2 outline-foreground" : "border-transparent md:border-border"
              } ${recruitColor} ${holidayName !== undefined ? "cursor-pointer" : ""}`}
            >
              <span className={`${isToday ? "font-bold" : ""} ${dayColor}`}>{day}</span>
              {/* 공휴일 이름: 휴대폰에서는 칸이 좁아 넘치면 말줄임(…), 넓은 화면에서는 두 줄까지 */}
              {holidayName !== undefined && (
                <span className="type-sub block w-full truncate px-0.5 leading-tight text-holiday md:line-clamp-2 md:px-0 md:whitespace-normal">
                  {holidayName}
                </span>
              )}
              {/* 휴대폰: 일정이 있으면 검은 점 */}
              <span
                className={`mt-0.5 size-1.5 rounded-full md:hidden ${hasEvent ? "bg-foreground" : ""}`}
              />
              {/* 넓은 화면: 칸 안에 일정 제목 */}
              {dayEvents.map((event) => (
                <span
                  key={event.id}
                  className="type-sub mt-0.5 line-clamp-2 hidden font-bold md:[display:-webkit-box]"
                >
                  {event.title}
                </span>
              ))}
              {(isToday || hasEvent || recruiting) && (
                <span className="sr-only">
                  {[isToday && "오늘", hasEvent && "일정 있음", recruiting && "모집 기간"]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              )}
            </Cell>
          );
        })}
      </div>

      {/* 공휴일 날짜를 누르면 전체 이름을 보여 줍니다. */}
      {openHoliday !== null && (
        <p role="status" className="mt-3 border-l-2 border-foreground bg-muted px-3 py-2.5">
          <span className="text-muted-foreground">
            {Number(openHoliday.slice(5, 7))}월 {Number(openHoliday.slice(8, 10))}일 (
            {WEEKDAYS[new Date(year, monthIndex, Number(openHoliday.slice(8, 10))).getDay()]}) ·{" "}
          </span>
          <span className="font-medium text-holiday">{HOLIDAY_NAMES.get(openHoliday)}</span>
        </p>
      )}

      <ul className="type-sub mt-3 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        <li className="flex items-center gap-1.5 md:hidden">
          <span className="size-1.5 rounded-full bg-foreground" />
          일정
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 border border-border bg-muted" />
          모집 기간 (분과 색으로 표시)
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 border-2 border-foreground" />
          오늘
        </li>
        <li className="flex items-center gap-1.5">
          <span className="font-medium text-holiday">빨간 날짜</span>
          일요일·공휴일 (누르면 이름 전체 보기)
        </li>
      </ul>

      <section className="mt-10 md:max-w-[720px]">
        <div className="flex items-center gap-2">
          <h2 className="type-section">주요 일정</h2>
          {monthEvents.some((event) => event.isSample) && <Badge>예시 일정</Badge>}
        </div>
        {monthEvents.length > 0 ? (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {monthEvents.map((event) => {
              const [, month, day] = event.date.split("-").map(Number);
              const weekday = WEEKDAYS[new Date(year, monthIndex, day).getDay()];
              return (
                <li key={event.id} className="flex gap-4 py-3">
                  <span className="type-sub w-24 shrink-0 pt-0.5 whitespace-nowrap text-muted-foreground">
                    {month}월 {day}일 ({weekday})
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="type-name">{event.title}</span>
                      <Badge variant="muted">{event.kind}</Badge>
                    </span>
                    <span className="type-sub mt-0.5 block text-muted-foreground">
                      {event.description}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 border-y border-border py-6 text-center text-muted-foreground">
            이 달에는 등록된 일정이 없어요.
          </p>
        )}
      </section>

      <section className="mt-10 md:max-w-[720px]">
        <h2 className="type-section">동아리 모집 기간</h2>
        {monthRecruitments.length > 0 ? (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {monthRecruitments.map((r) => (
              <li key={r.clubId}>
                <Link href={`/clubs/${r.clubId}`} className="flex min-h-16 items-center gap-3 py-3">
                  {/* 그 동아리 분과의 진한 색 막대 */}
                  <span
                    aria-hidden
                    className={`ui-bar shrink-0 ${divisionColor(r.division).bar}`}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="type-name">{r.clubName}</span>
                    <span className="type-sub text-muted-foreground">
                      {formatPeriod(r.start, r.end)}
                    </span>
                  </span>
                  <DivisionPill division={r.division} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 border-y border-border py-6 text-center text-muted-foreground">
            {recruitments.length === 0
              ? "동아리별 모집 기간은 정보 준비 중이에요."
              : "이 달에 모집하는 동아리가 없어요."}
          </p>
        )}
      </section>
    </>
  );
}
