// 달력에 보여 줄 "예시 일정" 4개입니다. 실제 일정이 아닙니다.
// 실제 일정이 정해지면 이 목록을 고치거나 Supabase로 옮기면 됩니다.
import type { CalendarEvent } from "@/lib/types";

export const EVENTS: CalendarEvent[] = [
  {
    id: "1",
    title: "동아리 대표자 회의",
    date: "2026-12-28",
    kind: "회의",
    description: "예시 일정입니다. 실제 일정이 정해지면 바뀝니다.",
  },
  {
    id: "2",
    title: "신입 부원 모집 시작",
    date: "2027-03-02",
    kind: "모집",
    description: "예시 일정입니다. 실제 일정이 정해지면 바뀝니다.",
  },
  {
    id: "3",
    title: "동아리 박람회",
    date: "2027-03-04",
    kind: "행사",
    description: "예시 일정입니다. 실제 일정이 정해지면 바뀝니다.",
  },
  {
    id: "4",
    title: "신입 부원 모집 마감",
    date: "2027-03-12",
    kind: "모집",
    description: "예시 일정입니다. 실제 일정이 정해지면 바뀝니다.",
  },
];
