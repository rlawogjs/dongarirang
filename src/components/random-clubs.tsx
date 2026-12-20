// 홈의 "동아리 둘러보기": 들어올 때마다 무작위로 3개를 보여 줍니다.
"use client";

import { startTransition, useEffect, useState } from "react";

import { ClubRow } from "@/components/club-row";
import type { Club } from "@/lib/types";

const COUNT = 3;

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
    <ul className="divide-y divide-border border-y border-border">
      {picked === null
        ? // 뽑기 전에는 같은 높이의 빈 줄을 두어 화면이 덜컹거리지 않게 합니다.
          Array.from({ length: COUNT }, (_, i) => (
            <li key={i} className="min-h-16" aria-hidden />
          ))
        : picked.map((club) => (
            <li key={club.id}>
              <ClubRow club={club} showDivision />
            </li>
          ))}
    </ul>
  );
}
