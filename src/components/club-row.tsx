// 동아리 카드 한 개입니다. 누르면 상세 화면으로 이동합니다.
// 홈의 둘러보기, 동아리 목록, 개설 가이드 0단계, 도우미의 추천 줄이 모두 이 모양을 씁니다.
import Link from "next/link";

import { divisionColor } from "@/lib/division-colors";

/** 분과 이름 알약 배지 (그 분과의 옅은 바탕 + 진한 글자, 12px 굵게) */
export function DivisionPill({
  division,
  onTint = false,
}: {
  division: string;
  /** 위쪽 색 면 위에 놓일 때: 옅은 바탕끼리 묻히지 않게 흰 테두리(2px)를 두릅니다. */
  onTint?: boolean;
}) {
  return (
    <span
      className={`inline-flex h-6 w-fit shrink-0 items-center rounded-full px-2.5 text-[12px] leading-none font-bold whitespace-nowrap ${divisionColor(division).soft} ${onTint ? "ring-2 ring-background" : ""}`}
    >
      {division}
    </span>
  );
}

/**
 * 동아리 카드를 담는 목록의 모양입니다. (홈·목록·가이드 공통)
 * 휴대폰은 1열, 넓은 화면(md)은 2열이고 카드 사이를 8px(넓은 화면 12px) 띄웁니다.
 */
export const CLUB_LIST_CLASS = "grid gap-2 md:grid-cols-2 md:gap-3";

/** 카드 한 개의 최소 높이 — 내용이 뜨기 전 빈 자리를 잡을 때도 씁니다. */
export const CLUB_CARD_HEIGHT_CLASS = "min-h-16";

/** 카드에 필요한 정보만 받습니다. (도우미의 추천 줄도 같은 모양을 쓸 수 있게) */
type ClubCardInfo = {
  id: string;
  name: string;
  division: string;
  activity: string;
  clubType?: string;
};

export function ClubRow({ club, onClick }: { club: ClubCardInfo; onClick?: () => void }) {
  return (
    <Link
      href={`/clubs/${club.id}`}
      onClick={onClick}
      className={`flex ${CLUB_CARD_HEIGHT_CLASS} items-center gap-3 rounded-lg border border-border bg-background px-3 py-3`}
    >
      {/* 분과 진한 색의 세로 막대 */}
      <span
        aria-hidden
        className={`h-10 w-2 shrink-0 rounded-sm ${divisionColor(club.division).bar}`}
      />
      <span className="min-w-0 flex-1">
        <span className="type-name block">{club.name}</span>
        <span className="type-sub block text-muted-foreground">
          {club.activity}
          {club.clubType === "준동아리" && " · 준동아리"}
        </span>
      </span>
      <DivisionPill division={club.division} />
    </Link>
  );
}
