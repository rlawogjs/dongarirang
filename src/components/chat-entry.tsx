// 도우미 채팅으로 들어가는 입구입니다.
// - 모든 화면: 맨 위 메뉴 줄의 "AI 도우미" 버튼 (site-nav.tsx)
// - 홈: 검색창 아래의 예시 질문 (ChatExamples)
// - 개설 가이드 0단계: 검색창 옆의 버튼 (SearchWithChat)
"use client";

import { Sparkle } from "lucide-react";
import type { ReactNode } from "react";

import { openChat } from "@/lib/chat/open";

/**
 * 검색창과 도우미 버튼을 함께 놓는 틀입니다.
 * - 넓은 화면(md): 한 줄에 나란히. 검색창이 남는 폭을 차지하고 버튼은 글자 폭만큼.
 * - 휴대폰: 검색창 아래에 버튼.
 * children 자리에 검색창(form)을 넣습니다.
 */
export function SearchWithChat({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-2 md:flex-row md:items-stretch ${className}`}>
      <div className="min-w-0 md:flex-1">{children}</div>
      <ChatEntryButton />
    </div>
  );
}

/** "AI 도우미에게 물어보기" 버튼: 휴대폰은 폭 가득·높이 48px, 넓은 화면은 검색창과 같은 높이 */
export function ChatEntryButton() {
  return (
    <button
      type="button"
      onClick={() => openChat()}
      className="flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 ui-cta px-4 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-auto md:w-auto"
    >
      <Sparkle aria-hidden className="size-4" />
      AI 도우미에게 물어보기
    </button>
  );
}

const EXAMPLES = ["운동하고 싶은데 뭐가 있어?", "동아리 만들려면 어떻게 해?"];

/** 홈 화면 전용: 누르면 채팅 창이 열리면서 그 질문이 바로 전송되는 예시 질문 두 개 */
export function ChatExamples() {
  return (
    <ul className="type-sub mt-2 flex flex-wrap gap-x-4">
      {EXAMPLES.map((example) => (
        <li key={example}>
          <button
            type="button"
            onClick={() => openChat(example)}
            className="flex min-h-11 cursor-pointer items-center gap-1 ui-chip text-left font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Sparkle aria-hidden className="size-3.5 shrink-0" />
            {example}
          </button>
        </li>
      ))}
    </ul>
  );
}
