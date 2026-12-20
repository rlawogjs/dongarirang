// 이 파일은 "데이터가 어떤 모양인지"를 정해 두는 곳입니다.
// 화면 코드는 Supabase 표의 칸 이름을 몰라도 되고, 이 모양만 믿고 쓰면 됩니다.

/** 분과 6개 (화면에 보이는 순서 그대로) */
export const DIVISIONS = [
  "개인스포츠레저",
  "팀스포츠레저",
  "공연예술",
  "창작예술",
  "종교봉사",
  "학술응용",
] as const;

export type Division = (typeof DIVISIONS)[number];

/** 목록 화면에서 "전체"를 뜻하는 값 */
export const ALL_DIVISIONS = "전체";

export type ClubType = "중앙동아리" | "준동아리";

/** 동아리 한 개 */
export type Club = {
  /** 주소(/clubs/3)에 쓰는 번호. Supabase clubs 표의 id */
  id: string;
  name: string;
  division: Division;
  activity: string;
  clubType: ClubType;
  /** 검색에만 쓰는 연관 키워드(쉼표로 구분). 화면에는 보여 주지 않습니다. */
  keywords: string;
  // 아래 항목은 아직 조사 전이라 비어 있을 수 있습니다(null = 정보 준비 중).
  summary: string | null;
  description: string | null;
  /** 모집 시작일 "2027-03-02" 형식 */
  recruitStart: string | null;
  /** 모집 종료일 "2027-03-12" 형식 */
  recruitEnd: string | null;
  contact: string | null;
  instagram: string | null;
};

/** 달력에 표시하는 일정 한 개 */
export type CalendarEvent = {
  id: string;
  title: string;
  /** "2027-03-04" 형식 */
  date: string;
  /** 종류: 모집, 행사, 회의 등 */
  kind: string;
  description: string;
  /** 예시 일정이면 true (달력에 "예시 일정" 표시) */
  isSample: boolean;
};

/** 비어 있는 항목 대신 화면에 보여 줄 문구 */
export const EMPTY_TEXT = "정보 준비 중";
