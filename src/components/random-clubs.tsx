// 홈의 "동아리 둘러보기": 들어올 때마다 무작위로 뽑아 보여 줍니다.
// 휴대폰에서는 3개, 넓은 화면에서는 6개(2열)가 보입니다.
"use client";

import { startTransition, useEffect, useState } from "react";

import { CLUB_CARD_HEIGHT_CLASS, CLUB_LIST_CLASS, ClubRow } from "@/components/club-row";
import type { Club } from "@/lib/types";

const COUNT = 6; // 넓은 화면에서 보이는 개수
// 6개를 뽑아 두고, 휴대폰에서는 4번째부터 숨겨서 3개만 보이게 합니다.
const ITEM_CLASS = "max-md:[&:nth-child(n+4)]:hidden";

function pickRandom(clubs: Club[], count: number): Club[] {
  const pool = [...clubs];
  const picked: Club[] = [];
  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

export function RandomClubs({ clubs }: { clubs: Club[] }) {
  // 무작위 뽑기는 화면이 브라우저에 뜬 뒤에 합니다.
  // (서버에서 미리 만든 화면과 내용이 달라지는 문제를 피하기 위해서입니다.)
  const [picked, setPicked] = useState<Club[] | null>(null);

  useEffect(() => {
    startTransition(() => setPicked(pickRandom(clubs, COUNT)));
  }, [clubs]);

  return (
    <ul className={CLUB_LIST_CLASS}>
      {picked === null
        ? // 뽑기 전에는 같은 높이의 빈 카드를 두어 화면이 덜컹거리지 않게 합니다.
          Array.from({ length: COUNT }, (_, i) => (
            <li
              key={i}
              className={`${ITEM_CLASS} ${CLUB_CARD_HEIGHT_CLASS} rounded-lg border border-border`}
              aria-hidden
            />
          ))
        : picked.map((club) => (
            <li key={club.id} className={ITEM_CLASS}>
              <ClubRow club={club} />
            </li>
          ))}
    </ul>
  );
}
