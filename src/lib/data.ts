// 데이터를 가져오는 함수는 전부 이 파일에 모여 있습니다.
// Supabase의 clubs, events 표에서 읽어 옵니다.
import "server-only";

import { cacheLife } from "next/cache";

import { getSupabase } from "@/lib/supabase";
import {
  DIVISIONS,
  type CalendarEvent,
  type Club,
  type ClubType,
  type Division,
} from "@/lib/types";

// 가져온 데이터를 잠깐 기억해 두는 시간(초)입니다.
// 매번 Supabase에 물어보면 느리기 때문에 30초 동안은 기억해 둔 것을 쓰고,
// 30초가 지나면 다시 받아 옵니다. → Supabase에서 고친 값이 1분 안에 반영됩니다.
const CACHE_TIME = {
  stale: 30, // 브라우저가 화면을 다시 확인하지 않고 쓰는 시간
  revalidate: 30, // 이 시간이 지나면 서버가 새로 받아 옴
  expire: 300, // 이 시간 동안 방문이 없었으면 기억해 둔 것을 버림
};

/** Supabase 표의 한 줄 모양 (칸 이름은 schema.sql과 같습니다) */
type ClubRow = {
  id: number;
  name: string;
  division: string;
  activity: string;
  club_type: string;
  keywords: string | null;
  summary: string | null;
  description: string | null;
  recruit_start: string | null;
  recruit_end: string | null;
  contact: string | null;
  instagram: string | null;
};

type EventRow = {
  id: number;
  title: string;
  event_date: string;
  event_type: string;
  description: string | null;
  is_sample: boolean;
};

/** 빈 칸은 null로 바꿉니다. (화면에서 "정보 준비 중"으로 표시) */
function emptyToNull(value: string | null): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

/** 동아리 전체 목록 (번호 순) */
export async function getClubs(): Promise<Club[]> {
  "use cache";
  cacheLife(CACHE_TIME);

  const { data, error } = await getSupabase()
    .from("clubs")
    .select(
      "id, name, division, activity, club_type, keywords, summary, description, recruit_start, recruit_end, contact, instagram",
    )
    .order("id")
    .overrideTypes<ClubRow[], { merge: false }>();

  // 연결에 실패하면 오류를 내서, 화면에 "정보를 불러오지 못했어요" 안내가 나오게 합니다.
  if (error) throw new Error(`동아리 목록을 불러오지 못했습니다: ${error.message}`);

  return data.map((row) => ({
    id: String(row.id), // 상세 주소(/clubs/번호)에 쓰는 번호 = clubs 표의 id
    name: row.name,
    division: row.division as Division,
    activity: row.activity,
    clubType: row.club_type as ClubType,
    keywords: row.keywords ?? "", // 검색에만 쓰고 화면에는 보여 주지 않습니다
    summary: emptyToNull(row.summary),
    description: emptyToNull(row.description),
    recruitStart: emptyToNull(row.recruit_start),
    recruitEnd: emptyToNull(row.recruit_end),
    contact: emptyToNull(row.contact),
    instagram: emptyToNull(row.instagram),
  }));
}

/** 번호(clubs 표의 id)로 동아리 한 개 찾기 (없으면 null) */
export async function getClubById(id: string): Promise<Club | null> {
  const clubs = await getClubs();
  return clubs.find((club) => club.id === id) ?? null;
}

/** 분과별 동아리 수 */
export async function getDivisionCounts(): Promise<
  { division: Division; count: number }[]
> {
  const clubs = await getClubs();
  return DIVISIONS.map((division) => ({
    division,
    count: clubs.filter((club) => club.division === division).length,
  }));
}

/** 달력 일정 목록 (날짜 순) */
export async function getEvents(): Promise<CalendarEvent[]> {
  "use cache";
  cacheLife(CACHE_TIME);

  const { data, error } = await getSupabase()
    .from("events")
    .select("id, title, event_date, event_type, description, is_sample")
    .order("event_date")
    .overrideTypes<EventRow[], { merge: false }>();

  if (error) throw new Error(`일정을 불러오지 못했습니다: ${error.message}`);

  return data.map((row) => ({
    id: String(row.id),
    title: row.title,
    date: row.event_date,
    kind: row.event_type,
    description: row.description ?? "",
    isSample: row.is_sample,
  }));
}
