// 개설 가이드의 0~5단계입니다. 각 단계는 눌러서 펼치고 접을 수 있습니다.
"use client";

import { Check, ChevronDown } from "lucide-react";
import { startTransition, useEffect, useState, type ReactNode } from "react";

import { SearchWithChat } from "@/components/chat-entry";
import { CLUB_LIST_CLASS, ClubRow } from "@/components/club-row";
import { SearchField } from "@/components/search-field";
// 가이드 문구는 src/data/guide.ts 한 곳에 모여 있습니다. (도우미도 같은 문구를 읽습니다)
import {
  STEP0_TEXT,
  STEP1_ITEMS,
  STEP2_ITEMS,
  STEP3_DOCUMENTS,
  STEP3_TEXT,
  STEP4_ITEMS,
  STEP4_NOTICE,
  STEP5_ITEMS,
  STEP_TITLES,
} from "@/data/guide";
import { filterClubs } from "@/lib/filter";
import { ALL_DIVISIONS, type Club } from "@/lib/types";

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
          {/* 단계 번호 — 붉은 기울임 숫자 (화면 낭독기에는 "0단계"로 읽힙니다) */}
          <span className="ui-num w-8 shrink-0">
            {number}
            <span className="sr-only">단계</span>
          </span>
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

  // 목록 화면과 같은 방식으로, 이름·활동·연관 키워드에서 찾습니다.
  const results = query === "" ? [] : filterClubs(clubs, ALL_DIVISIONS, query);

  return (
    <>
      <SearchWithChat>
        <form role="search" onSubmit={(event) => event.preventDefault()}>
          <SearchField
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="만들고 싶은 활동을 적어 보세요. 예: 밴드, 코딩"
            aria-label="비슷한 동아리 검색"
            // 안내 문구가 길어서, 휴대폰에서는 잘리지 않게 보조 설명 크기(13px)로 보여 줍니다.
            className="max-md:placeholder:text-[13px]"
          />
        </form>
      </SearchWithChat>

      {query !== "" && (
        <div className="mt-4" aria-live="polite">
          {results.length > 0 ? (
            <>
              <p className="font-medium">
                비슷한 동아리가 있어요. 가입을 먼저 알아보는 건 어때요?
              </p>
              <ul className={`mt-2 ${CLUB_LIST_CLASS}`}>
                {results.map((club) => (
                  <li key={club.id}>
                    <ClubRow club={club} />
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
                    : "border-input bg-card"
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
    <ol className="mt-2 divide-y divide-border border-b border-border">
      <Step number={0} title={STEP_TITLES[0]} defaultOpen>
        <p className="mb-4">{STEP0_TEXT}</p>
        <SimilarClubSearch clubs={clubs} />
      </Step>

      <Step number={1} title={STEP_TITLES[1]} defaultOpen>
        <BulletList items={STEP1_ITEMS} />
      </Step>

      <Step number={2} title={STEP_TITLES[2]}>
        <BulletList items={STEP2_ITEMS} />
      </Step>

      <Step number={3} title={STEP_TITLES[3]}>
        <p className="mb-4">{STEP3_TEXT}</p>
        <DocumentChecklist />
      </Step>

      <Step number={4} title={STEP_TITLES[4]}>
        <BulletList items={STEP4_ITEMS} />
        <p className="mt-4 border border-primary px-4 py-3 font-medium text-primary">
          {STEP4_NOTICE}
        </p>
      </Step>

      <Step number={5} title={STEP_TITLES[5]}>
        <BulletList items={STEP5_ITEMS} />
      </Step>
    </ol>
  );
}
