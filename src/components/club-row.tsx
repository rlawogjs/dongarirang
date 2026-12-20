// 동아리 한 줄입니다. 누르면 상세 화면으로 이동합니다.
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Club } from "@/lib/types";

/**
 * 동아리 줄을 담는 목록의 모양입니다. (홈·목록 화면 공통)
 * 휴대폰은 1열, 넓은 화면(md)은 2열이고 줄마다 구분선이 있습니다.
 */
export const CLUB_LIST_CLASS = "grid md:grid-cols-2 md:gap-x-8";
export const CLUB_LIST_ITEM_CLASS =
  "border-b border-border first:border-t md:[&:nth-child(2)]:border-t";

export function ClubRow({
  club,
  showDivision = false,
}: {
  club: Club;
  /** true면 아랫줄을 "분과 · 활동"으로, false면 활동만 보여 줍니다. */
  showDivision?: boolean;
}) {
  return (
    <Link
      href={`/clubs/${club.id}`}
      className="flex min-h-16 items-center justify-between gap-3 py-3"
    >
      <span className="min-w-0">
        <span className="type-name block">{club.name}</span>
        <span className="type-sub block text-muted-foreground">
          {showDivision ? `${club.division} · ${club.activity}` : club.activity}
        </span>
      </span>
      {club.clubType === "준동아리" && <Badge>준동아리</Badge>}
    </Link>
  );
}
