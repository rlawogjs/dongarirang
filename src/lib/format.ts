// 날짜를 화면에 보기 좋게 바꾸는 함수들입니다.

/** "2027-03-02" → "2027.03.02" */
export function formatDate(date: string): string {
  return date.replaceAll("-", ".");
}

/** 모집 기간 글자. 둘 다 비어 있으면 null (화면에서 "정보 준비 중"으로 표시) */
export function formatPeriod(start: string | null, end: string | null): string | null {
  if (start && end) return `${formatDate(start)} ~ ${formatDate(end)}`;
  if (start) return `${formatDate(start)}부터`;
  if (end) return `${formatDate(end)}까지`;
  return null;
}

/** 숫자를 두 자리로: 3 → "03" */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/** 연·월(0부터)·일 → "2027-03-02" */
export function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

/** 인스타 칸에 주소 전체가 있든 아이디만 있든 링크 주소로 바꿔 줍니다. */
export function instagramUrl(value: string): string {
  if (/^https?:\/\//.test(value)) return value;
  return `https://www.instagram.com/${value.replace(/^@/, "")}`;
}
