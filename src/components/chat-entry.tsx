// 도우미 채팅으로 들어가는 입구입니다. 검색창이 있는 화면(홈, 동아리 목록, 개설 가이드 0단계)에 둡니다.
"use client";

import { MessageCircle } from "lucide-react";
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
    <div className={`flex flex-col gap-2 md:flex-row ${className}`}>
      <div className="min-w-0 md:flex-1">{children}</div>
      <ChatEntryButton />
    </div>
  );
}

/** "AI 도우미에게 물어보기" 버튼: 휴대폰은 폭 가득·높이 48px, 넓은 화면은 검색창과 같은 높이(44px) */
export function ChatEntryButton() {
  return (
    <button
      type="button"
      onClick={() => openChat()}
      className="flex h-12 w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 font-bold whitespace-nowrap text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:h-11 md:w-auto"
    >
      <MessageCircle aria-hidden className="size-5" />
      AI 도우미에게 물어보기
    </button>
  );
}

const EXAMPLES = ["운동하고 싶은데 뭐가 있어?", "동아리 만들려면 어떻게 해?"];

/** 홈 화면 전용(위쪽 색 면 안이라 흰 바탕): 누르면 채팅 창이 열리면서 그 질문이 바로 전송되는 예시 질문 두 줄 */
export function ChatExamples() {
  return (
    <div className="type-sub mt-3 flex flex-col gap-2 md:flex-row md:items-center">
      <p className="text-muted-foreground md:mr-1">이렇게 물어보세요</p>
      <ul className="flex flex-col gap-2 md:flex-row">
        {EXAMPLES.map((example) => (
          <li key={example}>
            <button
              type="button"
              onClick={() => openChat(example)}
              className="flex min-h-11 w-full cursor-pointer items-center rounded-lg bg-background px-3 text-left font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
