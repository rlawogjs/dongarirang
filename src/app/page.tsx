// 홈 화면 (/)
import Form from "next/form";
import Link from "next/link";

import { ChatExamples, SearchWithChat } from "@/components/chat-entry";
import { PageBody, PageTop } from "@/components/page-frame";
import { RandomClubs } from "@/components/random-clubs";
import { SearchField } from "@/components/search-field";
import { getClubs, getDivisionCounts } from "@/lib/data";
import { divisionColor } from "@/lib/division-colors";

export default async function HomePage() {
  const [clubs, counts] = await Promise.all([getClubs(), getDivisionCounts()]);

  return (
    <main>
      {/* 위쪽 색 면: 로고 줄 ~ 큰 제목 ~ 검색창과 도우미 버튼 ~ 예시 질문 */}
      <PageTop>
        {/* 휴대폰 전용 머리줄 — 넓은 화면에서는 위쪽 메뉴에 로고가 있어서 숨깁니다. */}
        <header className="flex h-14 items-center justify-between md:hidden">
          <span className="type-section font-black text-primary">동아리랑</span>
          <span className="type-sub text-muted-foreground">글로벌캠퍼스</span>
        </header>

        <section className="pt-4 md:pt-12">
          <h1 className="type-hero">
            나에게 맞는 {/* "동아리" 글자 뒤에만 노란 형광펜 바탕 */}
            <span className="bg-highlight">동아리</span>,
            <br />
            한눈에 찾기
          </h1>
          <p className="mt-2 text-muted-foreground">
            {counts.length}개 분과 {clubs.length}개 동아리가 기다리고 있어요.
          </p>
          {/* 검색하면 /clubs?q=검색어 로 이동합니다. */}
          {/* 검색창 옆(휴대폰은 아래)에 도우미 버튼, 그 아래에 예시 질문 */}
          <SearchWithChat className="mt-5 md:max-w-[780px]">
            <Form action="/clubs" role="search">
              <SearchField />
            </Form>
          </SearchWithChat>
          <ChatExamples />
        </section>
      </PageTop>

      <PageBody>
        <section className="mt-8 md:mt-12">
          <h2 className="type-section">분과별 보기</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
            {counts.map(({ division, count }) => (
              <li key={division}>
                <Link
                  href={`/clubs?division=${encodeURIComponent(division)}`}
                  // 분과마다 그 분과의 옅은 바탕 + 진한 글자
                  className={`flex h-[68px] items-center md:h-[76px] justify-between gap-2 rounded-lg px-3 md:px-4 ${divisionColor(division).soft}`}
                >
                  <span className="text-[14px] leading-tight font-bold">
                    {division}
                  </span>
                  <span className="text-[24px] leading-none font-black">
                    {count}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8 md:mt-12">
          <div className="flex items-center justify-between">
            <h2 className="type-section">동아리 둘러보기</h2>
            <Link
              href="/clubs"
              className="type-sub flex h-11 items-center font-medium text-primary"
            >
              전체 보기
            </Link>
          </div>
          <div className="mt-2">
            <RandomClubs clubs={clubs} />
          </div>
        </section>
      </PageBody>
    </main>
  );
}
