// 개설 가이드 화면 (/guide)
import type { Metadata } from "next";

import { GuideSteps } from "@/components/guide-steps";
import { getClubs } from "@/lib/data";
import type { Club } from "@/lib/types";

export const metadata: Metadata = { title: "개설 가이드 | 동아리랑" };

export default async function GuidePage() {
  // 0단계의 "비슷한 동아리 찾기"에 쓸 동아리 목록입니다.
  // 불러오지 못해도 가이드 내용은 읽을 수 있게, 실패하면 null로 넘깁니다.
  let clubs: Club[] | null = null;
  try {
    clubs = await getClubs();
  } catch {
    clubs = null;
  }

  return (
    <main className="pt-6 md:mx-auto md:max-w-[720px] md:pt-10">
      <h1 className="type-title">동아리 개설 가이드</h1>
      <p className="mt-2 text-muted-foreground">
        새 동아리를 만들고 싶다면 아래 순서대로 확인해 보세요.
      </p>

      <GuideSteps clubs={clubs} />

      <aside className="type-sub mt-8 space-y-2 rounded-lg bg-muted px-4 py-4 text-muted-foreground">
        <p>
          이 가이드는 한국외국어대학교 학생동아리 운영규정(규정번호 4-3-7, 2021년 7월 23일
          개정)을 바탕으로 정리했어요.
        </p>
        <p>
          준동아리 제도, 서류 양식, 실제 접수 방법은 이 규정에 나와 있지 않아요. 준비를
          시작하기 전에 글로벌캠퍼스 동아리연합회와 학생지원·장학팀에 꼭 확인하세요.
        </p>
      </aside>
    </main>
  );
}
