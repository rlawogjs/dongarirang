// 동아리 목록을 분과와 검색어로 거르는 함수입니다.
import { ALL_DIVISIONS, DIVISIONS, type Club, type Division } from "@/lib/types";

/** 주소에 적힌 분과 값이 올바르면 그대로, 아니면 "전체"로 돌려줍니다. */
export function normalizeDivision(value: string | null | undefined): Division | typeof ALL_DIVISIONS {
  return DIVISIONS.includes(value as Division) ? (value as Division) : ALL_DIVISIONS;
}

// 검색어가 어디에서 맞았는지에 따른 점수입니다. 클수록 결과 위쪽에 나옵니다.
const MATCH_NAME = 3; // 이름이 맞음
const MATCH_ACTIVITY = 2; // 활동이 맞음
const MATCH_KEYWORD = 1; // 연관 키워드만 맞음
const NO_MATCH = 0;

/** 단어 하나가 이 동아리의 어디에서 맞는지 알려 줍니다. */
function matchPlace(club: Club, word: string): number {
  if (club.name.toLowerCase().includes(word)) return MATCH_NAME;
  if (club.activity.toLowerCase().includes(word)) return MATCH_ACTIVITY;
  if (club.keywords.toLowerCase().includes(word)) return MATCH_KEYWORD;
  return NO_MATCH;
}

/**
 * 동아리 목록을 분과와 검색어로 거릅니다.
 * - 이름, 활동, 연관 키워드 세 곳에서 찾습니다. (영문 대소문자는 구분하지 않음)
 * - 검색어에 띄어쓰기가 있으면 단어별로 나눠서, 하나라도 맞으면 결과에 넣습니다.
 * - 순서: 맞은 단어가 많은 것 → 이름이 맞은 것 → 활동이 맞은 것 → 키워드만 맞은 것.
 *   나머지가 같으면 원래 순서(번호 순)를 지킵니다.
 */
export function filterClubs(
  clubs: Club[],
  division: Division | typeof ALL_DIVISIONS,
  query: string,
): Club[] {
  const inDivision = clubs.filter(
    (club) => division === ALL_DIVISIONS || club.division === division,
  );

  // "밴드  코딩" → ["밴드", "코딩"] (같은 단어를 두 번 적어도 한 번만 셉니다)
  const words = [...new Set(query.toLowerCase().split(/\s+/).filter(Boolean))];
  if (words.length === 0) return inDivision;

  return inDivision
    .map((club, index) => {
      const places = words.map((word) => matchPlace(club, word));
      return {
        club,
        index,
        matched: places.filter((place) => place !== NO_MATCH).length,
        best: Math.max(...places),
      };
    })
    .filter((item) => item.matched > 0)
    .sort((a, b) => b.matched - a.matched || b.best - a.best || a.index - b.index)
    .map((item) => item.club);
}
