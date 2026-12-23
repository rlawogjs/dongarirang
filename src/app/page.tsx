// 홈 화면 (/)
import { ArrowUpRight } from "lucide-react";
import Form from "next/form";
import Link from "next/link";

import { ChatExamples } from "@/components/chat-entry";
import { PageBody, PageTop } from "@/components/page-frame";
import { RandomClubs } from "@/components/random-clubs";
import { SearchField } from "@/components/search-field";
import { getClubs, getDivisionCounts } from "@/lib/data";

export default async function HomePage() {
  const [clubs, counts] = await Promise.all([getClubs(), getDivisionCounts()]);

  return (
    <main>
      {/* 위쪽 영역: 레코드판 그림 + 작은 표시 ~ 큰 제목 ~ 검색창 ~ 예시 질문 */}
      <PageTop>
        <section className="ui-hero">
          {/* 꾸밈용 그림 (휴대폰은 제목 위, 넓은 화면은 오른쪽) */}
          <div className="ui-hero-art" aria-hidden>
            <div className="ui-disc">HUFS</div>
          </div>

          <div className="min-w-0">
            <p className="ui-kicker">
              HUFS GLOBAL&nbsp; /&nbsp; {counts.length}개 분과 · {clubs.length}개 동아리
            </p>
            <h1 className="type-hero mt-3 md:mt-5">
              나에게 맞는 {/* "동아리" 글자만 붉은 기울임 */}
              <em className="ui-mark">동아리</em>,
              <br />
              한눈에 찾기
            </h1>
            {/* 검색하면 /clubs?q=검색어 로 이동합니다. */}
            <Form action="/clubs" role="search" className="mt-6 md:mt-8 md:max-w-[530px]">
              <SearchField submit />
            </Form>
            <ChatExamples />
          </div>
        </section>
      </PageTop>

      <PageBody>
        <section className="ui-section">
          <h2 className="type-section">분과별 보기</h2>
          <ul className="ui-tiles mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
            {counts.map(({ division, count }) => (
              <li key={division}>
                <Link
                  href={`/clubs?division=${encodeURIComponent(division)}`}
                  className="ui-tile"
                >
                  <span className="ui-tile-name">{division}</span>
                  {/* 동아리 수 — 두 자리로 맞춰 보여 줍니다. (예: 06) */}
                  <span className="ui-num">{String(count).padStart(2, "0")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="ui-section">
          <div className="flex items-center justify-between">
            <h2 className="type-section">동아리 둘러보기</h2>
            <Link
              href="/clubs"
              className="ui-chip flex h-11 items-center gap-0.5 text-[14px] font-medium"
            >
              전체 보기
              <ArrowUpRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className="mt-1">
            <RandomClubs clubs={clubs} />
          </div>
        </section>
      </PageBody>
    </main>
  );
}
