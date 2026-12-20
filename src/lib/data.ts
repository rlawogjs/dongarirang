// 데이터를 가져오는 함수는 전부 이 파일에 모여 있습니다.
// 지금은 src/data 폴더의 파일을 읽지만, 나중에 Supabase로 바꿀 때는
// 이 파일의 함수 안쪽만 고치면 됩니다. (화면 코드는 그대로 둬도 됩니다.)
import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { EVENTS } from "@/data/events";
import { parseCsv } from "@/lib/csv";
import {
  DIVISIONS,
  type CalendarEvent,
  type Club,
  type ClubType,
  type Division,
} from "@/lib/types";

/** 빈 칸은 null로 바꿉니다. (화면에서 "정보 준비 중"으로 표시) */
function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

let cachedClubs: Club[] | null = null;

function loadClubsFromCsv(): Club[] {
  if (cachedClubs) return cachedClubs;

  const file = path.join(process.cwd(), "src", "data", "clubs.csv");
  const rows = parseCsv(readFileSync(file, "utf8"));

  cachedClubs = rows.map((row, index) => {
    // 분과 이름이 6개 중 하나가 아니면 바로 알 수 있게 오류를 냅니다.
    if (!DIVISIONS.includes(row.division as Division)) {
      throw new Error(`clubs.csv ${index + 2}번째 줄: 알 수 없는 분과 "${row.division}"`);
    }
    return {
      id: String(index + 1),
      name: row.name,
      division: row.division as Division,
      activity: row.activity,
      clubType: row.club_type as ClubType,
      summary: emptyToNull(row.summary),
      description: emptyToNull(row.description),
      recruitStart: emptyToNull(row.recruit_start),
      recruitEnd: emptyToNull(row.recruit_end),
      contact: emptyToNull(row.contact),
      instagram: emptyToNull(row.instagram),
    };
  });
  return cachedClubs;
}

/** 동아리 전체 목록 */
export async function getClubs(): Promise<Club[]> {
  return loadClubsFromCsv();
}

/** 번호로 동아리 한 개 찾기 (없으면 null) */
export async function getClubById(id: string): Promise<Club | null> {
  return loadClubsFromCsv().find((club) => club.id === id) ?? null;
}

/** 분과별 동아리 수 */
export async function getDivisionCounts(): Promise<
  { division: Division; count: number }[]
> {
  const clubs = loadClubsFromCsv();
  return DIVISIONS.map((division) => ({
    division,
    count: clubs.filter((club) => club.division === division).length,
  }));
}

/** 달력 일정 목록 (지금은 예시 일정) */
export async function getEvents(): Promise<CalendarEvent[]> {
  return EVENTS;
}
