// 월별 달력입니다. 모집 기간인 날에는 옅은 면 색을 칠합니다.
// 일정이 있는 날은 휴대폰에서는 남색 점, 넓은 화면에서는 칸 안에 일정 제목을 보여 줍니다.
"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPeriod, toDateKey } from "@/lib/format";
import type { CalendarEvent } from "@/lib/types";

export type Recruitment = {
  clubId: string;
  clubName: string;
  start: string | null;
  end: string | null;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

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
      <div className="mt-4 flex items-center justify-between">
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

      <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="type-sub pb-1 text-muted-foreground">
            {weekday}
          </div>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <div key={`blank-${index}`} />;

          const dateKey = toDateKey(year, monthIndex, day);
          const isToday = dateKey === today;
          const dayEvents = eventsOn(dateKey);
          const hasEvent = dayEvents.length > 0;
          const recruiting = monthRecruitments.some((r) =>
            isWithin(dateKey, r.start, r.end),
          );

          return (
            <div
              key={dateKey}
              className={`mx-0.5 flex h-12 flex-col items-center justify-center rounded-lg border md:h-24 md:items-start md:justify-start md:overflow-hidden md:p-2 md:text-left ${
                isToday ? "border-primary" : "border-transparent md:border-border"
              } ${recruiting ? "bg-muted" : ""}`}
            >
              <span className={isToday ? "font-bold text-primary" : ""}>{day}</span>
              {/* 휴대폰: 일정이 있으면 남색 점 */}
              <span
                className={`mt-0.5 size-1.5 rounded-full md:hidden ${hasEvent ? "bg-primary" : ""}`}
              />
              {/* 넓은 화면: 칸 안에 일정 제목 */}
              {dayEvents.map((event) => (
                <span
                  key={event.id}
                  className="type-sub mt-0.5 line-clamp-2 hidden font-medium text-primary md:[display:-webkit-box]"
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
            </div>
          );
        })}
      </div>

      <ul className="type-sub mt-3 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        <li className="flex items-center gap-1.5 md:hidden">
          <span className="size-1.5 rounded-full bg-primary" />
          일정
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-muted" />
          모집 기간
        </li>
        <li className="flex items-center gap-1.5">
          <span className="size-3 rounded-sm border border-primary" />
          오늘
        </li>
      </ul>

      <section className="mt-8">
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

      <section className="mt-8">
        <h2 className="type-section">동아리 모집 기간</h2>
        {monthRecruitments.length > 0 ? (
          <ul className="mt-3 divide-y divide-border border-y border-border">
            {monthRecruitments.map((r) => (
              <li key={r.clubId}>
                <Link
                  href={`/clubs/${r.clubId}`}
                  className="flex min-h-16 flex-col justify-center py-3"
                >
                  <span className="type-name">{r.clubName}</span>
                  <span className="type-sub text-muted-foreground">
                    {formatPeriod(r.start, r.end)}
                  </span>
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
