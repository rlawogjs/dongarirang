// 동아리 카드 한 개입니다. 누르면 상세 화면으로 이동합니다.
// 모양: 위아래 얇은 선 사이에 이름(굵게) + "분과 · 활동"(작게) + 오른쪽 화살표
// 홈의 둘러보기, 동아리 목록, 개설 가이드 0단계, 도우미의 추천 줄이 모두 이 모양을 씁니다.
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { divisionColor } from "@/lib/division-colors";

/** 분과 이름 표시 (그 분과의 옅은 바탕 + 진한 글자, 12px 굵게, 직각) — 상세 화면과 달력에서 씁니다. */
export function DivisionPill({
  division,
}: {
  division: string;
}) {
  return (
    <span
      className={`inline-flex h-6 w-fit shrink-0 items-center ui-pill px-2.5 text-[12px] leading-none font-bold whitespace-nowrap ${divisionColor(division).soft}`}
    >
      {division}
    </span>
  );
}

/**
 * 동아리 카드를 담는 목록의 모양입니다. (홈·목록·가이드 공통)
 * 휴대폰은 1열, 넓은 화면은 2열(md)·3열(lg)이고 카드 사이를 12px 띄웁니다.
 */
export const CLUB_LIST_CLASS = "ui-list grid md:grid-cols-2 lg:grid-cols-3";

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
      className={`flex ${CLUB_CARD_HEIGHT_CLASS} ui-card items-center gap-3`}
    >
      <span className="min-w-0 flex-1">
        <span className="type-name block">{club.name}</span>
        <span className="type-sub mt-0.5 block font-normal text-muted-foreground">
          {club.division} · {club.activity}
          {club.clubType === "준동아리" && " · 준동아리"}
        </span>
      </span>
      <ArrowUpRight aria-hidden className="size-4 shrink-0" />
    </Link>
  );
}
