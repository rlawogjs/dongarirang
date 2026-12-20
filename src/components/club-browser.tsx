// 동아리 목록 화면의 알맹이: 검색창 + 분과 선택 + 결과 목록
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { SearchWithChat } from "@/components/chat-entry";
import { CLUB_LIST_CLASS, ClubRow } from "@/components/club-row";
import { PageBody, PageTop } from "@/components/page-frame";
import { SearchField } from "@/components/search-field";
import { divisionColor } from "@/lib/division-colors";
import { filterClubs, normalizeDivision } from "@/lib/filter";
import {
  ALL_DIVISIONS,
  DIVISIONS,
  type Club,
  type Division,
} from "@/lib/types";

type DivisionChoice = Division | typeof ALL_DIVISIONS;

const CHOICES: DivisionChoice[] = [ALL_DIVISIONS, ...DIVISIONS];

/** 분과와 검색어를 담은 주소를 만듭니다. 예: /clubs?division=학술응용&q=개발 */
function buildHref(division: DivisionChoice, query: string) {
  const params = new URLSearchParams();
  if (division !== ALL_DIVISIONS) params.set("division", division);
  if (query.trim() !== "") params.set("q", query.trim());
  const text = params.toString();
  return text ? `/clubs?${text}` : "/clubs";
}

function ClubBrowserView({
  clubs,
  division,
  urlQuery,
}: {
  clubs: Club[];
  division: DivisionChoice;
  urlQuery: string;
}) {
  const router = useRouter();

  // 검색창에 입력 중인 글자. 글자를 칠 때마다 목록이 바로 걸러집니다.
  const [text, setText] = useState(urlQuery);
  // 주소의 검색어가 바뀌면(홈에서 검색해 들어온 경우 등) 검색창도 맞춰 줍니다.
  const [lastUrlQuery, setLastUrlQuery] = useState(urlQuery);
  if (urlQuery !== lastUrlQuery) {
    setLastUrlQuery(urlQuery);
    setText(urlQuery);
  }

  const results = filterClubs(clubs, division, text);
  const query = text.trim();

  return (
    <>
      {/* 위쪽 색 면: 화면 제목 ~ 검색창과 도우미 버튼 */}
      <PageTop>
        <h1 className="type-title pt-6 md:pt-10">동아리</h1>
        <SearchWithChat className="mt-4 md:max-w-[780px]">
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              router.replace(buildHref(division, text), { scroll: false });
            }}
          >
            <SearchField
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          </form>
        </SearchWithChat>
      </PageTop>

      <PageBody>
        {/* 휴대폰은 여러 줄, 넓은 화면은 한 줄 */}
        <ul
          className="mt-5 flex flex-wrap gap-2 md:flex-nowrap"
          aria-label="분과 선택"
        >
          {CHOICES.map((choice) => {
            const selected = choice === division;
            // "전체"는 남색 기준, 분과 버튼은 그 분과의 색 (선택되면 진한 바탕 + 흰 글자)
            const color =
              choice === ALL_DIVISIONS
                ? selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground"
                : selected
                  ? divisionColor(choice).solid
                  : divisionColor(choice).soft;
            return (
              <li key={choice}>
                <Link
                  href={buildHref(choice, text)}
                  replace
                  scroll={false}
                  aria-current={selected ? "true" : undefined}
                  className={`flex h-11 items-center rounded-lg px-3.5 font-bold whitespace-nowrap ${color}`}
                >
                  {choice}
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="type-sub mt-6 text-muted-foreground" aria-live="polite">
          {division}
          {query !== "" && ` · "${query}" 검색`} · {results.length}개
        </p>

        {results.length > 0 ? (
          <ul className={`mt-2 ${CLUB_LIST_CLASS}`}>
            {results.map((club) => (
              <li key={club.id}>
                <ClubRow club={club} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 border-y border-border py-12 text-center text-muted-foreground">
            찾는 동아리가 없어요. 다른 말로 검색해 보세요.
          </p>
        )}
      </PageBody>
    </>
  );
}

/** 주소(?division=...&q=...)를 읽어서 화면에 넘겨줍니다. */
function ClubBrowserFromUrl({ clubs }: { clubs: Club[] }) {
  const searchParams = useSearchParams();
  return (
    <ClubBrowserView
      clubs={clubs}
      division={normalizeDivision(searchParams.get("division"))}
      urlQuery={searchParams.get("q") ?? ""}
    />
  );
}

export function ClubBrowser({ clubs }: { clubs: Club[] }) {
  // 주소를 읽기 전 아주 잠깐은 "전체" 목록을 먼저 보여 줍니다.
  return (
    <Suspense
      fallback={
        <ClubBrowserView clubs={clubs} division={ALL_DIVISIONS} urlQuery="" />
      }
    >
      <ClubBrowserFromUrl clubs={clubs} />
    </Suspense>
  );
}
