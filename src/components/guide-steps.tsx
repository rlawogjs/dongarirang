// 개설 가이드의 0~5단계입니다. 각 단계는 눌러서 펼치고 접을 수 있습니다.
"use client";

import { Check, ChevronDown } from "lucide-react";
import { startTransition, useEffect, useState, type ReactNode } from "react";

import {
  CLUB_LIST_CLASS,
  CLUB_LIST_ITEM_CLASS,
  ClubRow,
} from "@/components/club-row";
import { SearchField } from "@/components/search-field";
import { filterClubs } from "@/lib/filter";
import { ALL_DIVISIONS, type Club } from "@/lib/types";

// ---------------------------------------------------------------------------
// 가이드 문구 (학생동아리 운영규정을 바탕으로 정리한 내용 — 임의로 바꾸지 않습니다)
// ---------------------------------------------------------------------------

const STEP1_ITEMS = [
  "회원이 15명 이상이어야 해요. (특별한 사유가 없는 한)",
  "다른 학교 학생과 연합으로 구성한 동아리는 허가되지 않아요.",
  "지도교수 1명을 정하고 취임 승낙을 받아야 해요.",
  "활동 분야는 학술, 문예, 종교, 봉사, 취미, 스포츠 중 하나여야 해요.",
  "학칙의 학생활동 회칙에 맞는 활동이어야 해요.",
];

const STEP2_ITEMS = [
  "본교 조교수 이상인 교수님만 지도교수가 될 수 있어요.",
  "동아리 활동 내용에 전문 지식과 경험이 있는 분이어야 해요. 그렇지 않다고 판단되면 허가되지 않아요.",
  "교수님 한 분은 원칙적으로 분과별로 동아리 1개만 맡을 수 있어요. 이미 같은 분과 동아리를 지도하고 계신지 먼저 여쭤보세요.",
  "지도교수 취임요청서를 드리고, 취임승인서에 기명날인을 받아요.",
  "지도교수는 동아리의 모든 행사에 참석하고 활동에 책임을 지는 자리예요. 부탁드릴 때 이 점을 함께 말씀드리세요.",
];

const STEP3_DOCUMENTS = [
  "동아리 지도교수 취임요청서",
  "동아리 지도교수 취임승인서",
  "동아리 등록허가원",
  "활동계획서",
  "연혁 및 실적",
  "동아리 회원명단",
];

const STEP4_ITEMS = [
  "매년 4월 10일까지 제출해야 해요.",
  "지도교수님의 확인을 받은 뒤 학생·인재개발처(대학일자리플러스본부)장에게 제출해요.",
  "처장의 승인을 받으면 정식 동아리로 인정돼요.",
];

const STEP5_ITEMS = [
  "임원을 뽑거나 바꾸면 명단을 학교에 제출해요.",
  "대표자는 정부와 학교가 실시하는 교육에 참여해야 해요.",
  "모든 행사는 사전에 지도교수 승인을 받고 행사허가원을 제출해요.",
  "행사가 끝나면 2주 안에 결과보고서를 제출해요.",
  "운영비는 회원 부담이 원칙이에요. 필요성을 소명하면 교비 지원을 받을 수도 있어요.",
  "예산 집행은 모든 회원에게 공개하고 결산보고를 제출해요.",
  "동아리방에서는 음주, 흡연, 취사, 숙박, 도박, 고성방가, 전열기구·난방기구 사용이 금지돼요.",
  "등록이 취소될 수 있는 경우: 1년간 활동 실적이 없거나 매우 부진할 때, 지도교수 사임 후 2주 안에 후임을 정하지 못할 때, 동아리방 사용 규칙을 계속 어길 때, 학칙을 위반하거나 학교 명예를 손상할 때.",
];

// ---------------------------------------------------------------------------
// 공통 부품
// ---------------------------------------------------------------------------

/** 점 목록 */
function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** 단계 하나: 제목 줄을 누르면 내용이 펼쳐지거나 접힙니다. */
function Step({
  number,
  title,
  defaultOpen = false,
  children,
}: {
  number: number;
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = `guide-step-${number}`;

  return (
    <li>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className="flex min-h-16 w-full cursor-pointer items-center gap-3 py-3 text-left"
        >
          <span className="type-sub w-11 shrink-0 font-bold text-primary">{number}단계</span>
          <span className="type-section flex-1">{title}</span>
          <ChevronDown
            aria-hidden
            className={`size-5 shrink-0 text-muted-foreground ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h2>
      {/* 접혀 있을 때도 입력한 내용이 사라지지 않게, 지우지 않고 숨기기만 합니다. */}
      <div id={panelId} hidden={!open} className="pb-6">
        {children}
      </div>
    </li>
  );
}

// ---------------------------------------------------------------------------
// 0단계: 비슷한 동아리 찾기
// ---------------------------------------------------------------------------

function SimilarClubSearch({ clubs }: { clubs: Club[] | null }) {
  const [text, setText] = useState("");
  const query = text.trim();

  // 동아리 목록을 불러오지 못한 경우
  if (clubs === null) {
    return (
      <p role="alert" className="text-muted-foreground">
        정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
      </p>
    );
  }

  // 목록 화면과 같은 방식으로, 이름과 활동 내용 둘 다에서 찾습니다.
  const results = query === "" ? [] : filterClubs(clubs, ALL_DIVISIONS, query);

  return (
    <>
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <SearchField
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="만들고 싶은 활동을 적어 보세요. 예: 밴드, 코딩"
          aria-label="비슷한 동아리 검색"
          // 안내 문구가 길어서, 휴대폰에서는 잘리지 않게 보조 설명 크기(13px)로 보여 줍니다.
          className="pl-10 max-md:placeholder:text-[13px]"
        />
      </form>

      {query !== "" && (
        <div className="mt-4" aria-live="polite">
          {results.length > 0 ? (
            <>
              <p className="font-medium">
                비슷한 동아리가 있어요. 가입을 먼저 알아보는 건 어때요?
              </p>
              <ul className={`mt-2 ${CLUB_LIST_CLASS}`}>
                {results.map((club) => (
                  <li key={club.id} className={CLUB_LIST_ITEM_CLASS}>
                    <ClubRow club={club} showDivision />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-muted-foreground">
              비슷한 동아리를 찾지 못했어요. 아래 단계로 새 동아리를 준비해 보세요.
            </p>
          )}
        </div>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// 3단계: 서류 체크 목록 (체크 상태를 브라우저에 저장)
// ---------------------------------------------------------------------------

/** 브라우저 저장소(localStorage)에 쓰는 이름 */
const STORAGE_KEY = "dongarirang:guide-documents";

function DocumentChecklist() {
  // 체크된 서류의 번호(0부터) 목록
  const [checked, setChecked] = useState<number[]>([]);

  // 화면이 뜬 뒤, 전에 저장해 둔 체크 상태를 불러옵니다.
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) {
        const valid = saved.filter(
          (n): n is number => Number.isInteger(n) && n >= 0 && n < STEP3_DOCUMENTS.length,
        );
        startTransition(() => setChecked(valid));
      }
    } catch {
      // 저장소를 쓸 수 없는 브라우저에서는 저장 없이 동작합니다.
    }
  }, []);

  const toggle = (index: number) => {
    const next = checked.includes(index)
      ? checked.filter((n) => n !== index)
      : [...checked, index];
    setChecked(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 저장에 실패해도 화면의 체크는 그대로 둡니다.
    }
  };

  return (
    <ol className="divide-y divide-border border-y border-border">
      {STEP3_DOCUMENTS.map((name, index) => {
        const isChecked = checked.includes(index);
        return (
          <li key={name}>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={isChecked}
                onChange={() => toggle(index)}
              />
              <span
                aria-hidden
                className={`flex size-5 shrink-0 items-center justify-center rounded-sm border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring ${
                  isChecked
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background"
                }`}
              >
                {isChecked && <Check className="size-4" strokeWidth={3} />}
              </span>
              <span className={isChecked ? "text-muted-foreground" : ""}>
                {index + 1}. {name}
              </span>
            </label>
          </li>
        );
      })}
    </ol>
  );
}

// ---------------------------------------------------------------------------
// 전체 단계
// ---------------------------------------------------------------------------

export function GuideSteps({ clubs }: { clubs: Club[] | null }) {
  return (
    <ol className="mt-6 divide-y divide-border border-y border-border">
      <Step number={0} title="비슷한 동아리가 이미 있는지 찾아보기" defaultOpen>
        <p className="mb-4">
          학교 규정상 활동 목적과 내용이 비슷한 동아리는 최대한 통합하게 되어 있어요. 새로
          만들기 전에 먼저 찾아보세요.
        </p>
        <SimilarClubSearch clubs={clubs} />
      </Step>

      <Step number={1} title="등록 요건 확인하기" defaultOpen>
        <BulletList items={STEP1_ITEMS} />
      </Step>

      <Step number={2} title="지도교수 구하기">
        <BulletList items={STEP2_ITEMS} />
      </Step>

      <Step number={3} title="서류 준비하기">
        <p className="mb-4">아래 서류를 학교 소정 양식으로 각 2부씩 준비해요.</p>
        <DocumentChecklist />
      </Step>

      <Step number={4} title="제출하고 승인받기">
        <BulletList items={STEP4_ITEMS} />
        <p className="mt-4 rounded-lg border border-primary px-4 py-3 font-medium text-primary">
          기한이 1년에 한 번이에요. 4월 10일을 놓치면 다음 해까지 기다려야 할 수 있으니 3월
          중에 서류를 마무리하세요.
        </p>
      </Step>

      <Step number={5} title="등록 후 지켜야 할 것">
        <BulletList items={STEP5_ITEMS} />
      </Step>
    </ol>
  );
}
