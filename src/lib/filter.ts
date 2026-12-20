// 동아리 목록을 분과와 검색어로 거르는 함수입니다.
import { ALL_DIVISIONS, DIVISIONS, type Club, type Division } from "@/lib/types";

/** 주소에 적힌 분과 값이 올바르면 그대로, 아니면 "전체"로 돌려줍니다. */
export function normalizeDivision(value: string | null | undefined): Division | typeof ALL_DIVISIONS {
  return DIVISIONS.includes(value as Division) ? (value as Division) : ALL_DIVISIONS;
}

/** 검색은 이름과 활동 내용 둘 다에서 찾습니다. (영문 대소문자는 구분하지 않음) */
export function filterClubs(
  clubs: Club[],
  division: Division | typeof ALL_DIVISIONS,
  query: string,
): Club[] {
  const q = query.trim().toLowerCase();
  return clubs.filter((club) => {
    if (division !== ALL_DIVISIONS && club.division !== division) return false;
    if (q === "") return true;
    return (
      club.name.toLowerCase().includes(q) || club.activity.toLowerCase().includes(q)
    );
  });
}
