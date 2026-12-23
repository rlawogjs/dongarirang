// 동아리 상세 화면 (/clubs/번호)
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { DivisionPill } from "@/components/club-row";
import { PageBody, PageTop } from "@/components/page-frame";
import { Badge } from "@/components/ui/badge";
import { formatPeriod, instagramUrl } from "@/lib/format";
import { getClubById, getClubs } from "@/lib/data";
import { EMPTY_TEXT } from "@/lib/types";

// 지금 있는 동아리의 상세 화면을 미리 만들어 두어 빠르게 열리게 합니다.
// (나중에 Supabase에 추가한 동아리는 처음 열릴 때 만들어집니다.)
export async function generateStaticParams() {
  try {
    const clubs = await getClubs();
    return clubs.map((club) => ({ id: club.id }));
  } catch {
    // Supabase 연결에 실패해도 여기서 멈추지 않게 합니다.
    // (그러면 화면 쪽에서 "정보를 불러오지 못했어요" 안내가 나옵니다.)
    return [{ id: "0" }];
  }
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 py-3">
      <dt className="type-sub w-20 shrink-0 pt-0.5 font-bold">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 whitespace-pre-line">{children}</dd>
    </div>
  );
}

/** 값이 비어 있으면 "정보 준비 중"을 보조 글자색으로 보여 줍니다. */
function ValueOrEmpty({ value }: { value: string | null }) {
  if (value === null) {
    return <span className="text-muted-foreground">{EMPTY_TEXT}</span>;
  }
  return <>{value}</>;
}

function BackLink() {
  return (
    <Link
      href="/clubs"
      className="type-sub ui-chip -mt-3 flex h-11 w-fit items-center gap-1.5 font-bold"
    >
      <ArrowLeft aria-hidden className="size-4" />
      동아리 목록
    </Link>
  );
}

export default function ClubDetailPage(props: PageProps<"/clubs/[id]">) {
  return (
    <main>
      {/* 주소의 번호를 읽어 내용을 채우는 동안, 위쪽 틀은 먼저 보여 줍니다. */}
      <Suspense
        fallback={
          <>
            <PageTop narrow>
              <BackLink />
            </PageTop>
            <div className="min-h-96" aria-hidden />
          </>
        }
      >
        <ClubDetail params={props.params} />
      </Suspense>
    </main>
  );
}

async function ClubDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const club = await getClubById(id);
  if (!club) notFound();

  const period = formatPeriod(club.recruitStart, club.recruitEnd);

  return (
    <>
      {/* 위쪽 영역: 목록으로 돌아가기 ~ 분과 표시 ~ 이름 ~ 설명 */}
      <PageTop narrow>
        <BackLink />
        <header className="mt-2">
          <DivisionPill division={club.division} />
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="type-title">{club.name}</h1>
            {club.clubType === "준동아리" && <Badge>준동아리</Badge>}
          </div>
          <p className="mt-2 text-muted-foreground">
            {club.division} · {club.activity}
          </p>
        </header>
      </PageTop>

      <PageBody narrow>
        <dl className="mt-2 divide-y divide-border border-b border-border">
          <InfoRow label="분과">{club.division}</InfoRow>
          <InfoRow label="활동">{club.activity}</InfoRow>
          <InfoRow label="구분">{club.clubType}</InfoRow>
          <InfoRow label="한 줄 소개">
            <ValueOrEmpty value={club.summary} />
          </InfoRow>
          <InfoRow label="상세 소개">
            <ValueOrEmpty value={club.description} />
          </InfoRow>
          <InfoRow label="모집 기간">
            <ValueOrEmpty value={period} />
          </InfoRow>
          <InfoRow label="연락처">
            <ValueOrEmpty value={club.contact} />
          </InfoRow>
          <InfoRow label="인스타그램">
            {club.instagram === null ? (
              <ValueOrEmpty value={null} />
            ) : (
              <a
                href={instagramUrl(club.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="-my-2.5 flex min-h-11 items-center font-medium break-all text-primary underline underline-offset-4"
              >
                {club.instagram}
              </a>
            )}
          </InfoRow>
        </dl>
      </PageBody>
    </>
  );
}
