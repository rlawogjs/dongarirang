// 동아리 한 줄입니다. 누르면 상세 화면으로 이동합니다.
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Club } from "@/lib/types";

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
