// "동아리랑 도우미" 채팅 창입니다. 검색창 옆의 "AI 도우미에게 물어보기" 버튼이나 위쪽 메뉴의 "AI 도우미"를 누르면 열립니다.
// - 휴대폰(폭 768px 미만): 화면 전체를 덮는 창
// - 넓은 화면: 오른쪽 아래에 폭 400px, 높이 600px 창
// 대화 내용은 이 화면(브라우저 메모리)에만 있고, 새로고침하면 사라집니다. 어디에도 저장하지 않습니다.
"use client";

import { ArrowUp, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OPEN_CHAT_EVENT, type OpenChatDetail } from "@/lib/chat/open";
import {
  MAX_MESSAGE_CHARS,
  MAX_USER_MESSAGES,
  TEXT_NEW_CHAT,
  TEXT_UNAVAILABLE,
  type ChatClub,
  type ChatStreamLine,
  type ChatTurn,
} from "@/lib/chat/shared";

const TITLE = "동아리랑 도우미";
const GREETING =
  "안녕하세요! 어떤 동아리를 찾고 있나요?\n관심사를 말해 주면 맞는 동아리를 찾아 드릴게요.";
const EXAMPLES = [
  "운동 동아리 추천해줘",
  "음악 관련 동아리 뭐 있어?",
  "동아리 만들려면 어떻게 해?",
  "지금 모집 중인 곳 있어?",
];
const NOTICE = "AI가 답하며 틀릴 수 있어요. 대화 내용은 저장되지 않아요.";

/** 화면에 보이는 말풍선 하나 */
type Bubble = {
  role: "user" | "assistant";
  text: string;
  /** 도우미가 추천한 동아리 (누르면 상세 화면으로) */
  clubs?: ChatClub[];
  /** 답변을 받지 못한 경우 true — 다음 요청에서 이 질문·답은 빼고 보냅니다. */
  failed?: boolean;
};

/** 서버로 보낼 대화 목록: 실패한 답과 그 질문은 뺍니다. */
function toTurns(bubbles: Bubble[]): ChatTurn[] {
  const turns: ChatTurn[] = [];
  for (const bubble of bubbles) {
    if (bubble.failed) {
      if (turns.at(-1)?.role === "user") turns.pop();
      continue;
    }
    if (bubble.text.trim() !== "") turns.push({ role: bubble.role, content: bubble.text });
  }
  return turns;
}

function isPhone() {
  return window.matchMedia("(max-width: 767px)").matches;
}

/** 답변 글 안의 주소(https://...)는 누를 수 있는 링크로 보여 줍니다. */
function TextWithLinks({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (!/^https?:\/\//.test(part)) return part;
        // 주소 끝에 붙은 마침표·쉼표·괄호는 주소가 아니므로 떼어 냅니다.
        const url = part.replace(/[.,)\]]+$/, "");
        return (
          <span key={index}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium break-all text-primary underline underline-offset-4"
            >
              {url}
            </a>
            {part.slice(url.length)}
          </span>
        );
      })}
    </>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const userCount = toTurns(bubbles).filter((turn) => turn.role === "user").length;
  const limitReached = !busy && userCount >= MAX_USER_MESSAGES;

  // 새 글자가 나올 때마다 맨 아래로 내립니다.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [bubbles, open]);

  // 창이 열려 있는 동안: Esc로 닫기, 휴대폰에서는 뒤 화면이 같이 스크롤되지 않게 고정
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    const phone = isPhone();
    if (phone) document.body.style.overflow = "hidden";
    else inputRef.current?.focus(); // 넓은 화면에서는 바로 입력할 수 있게

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (phone) document.body.style.overflow = "";
    };
  }, [open]);

  /** 마지막 말풍선(지금 받고 있는 도우미 답변)을 고칩니다. */
  const updateLast = (change: (bubble: Bubble) => Bubble) => {
    setBubbles((current) => [...current.slice(0, -1), change(current[current.length - 1])]);
  };

  const send = async (rawText: string) => {
    const text = rawText.trim();
    if (text === "" || busy || limitReached) return;

    const next: Bubble[] = [...bubbles, { role: "user", text }];
    // 답변이 들어올 빈 말풍선을 미리 만들어 둡니다.
    setBubbles([...next, { role: "assistant", text: "" }]);
    setInput("");
    setBusy(true);

    const abort = new AbortController();
    abortRef.current = abort;
    const fail = (message: string) => updateLast(() => ({ role: "assistant", text: message, failed: true }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toTurns(next) }),
        signal: abort.signal,
      });

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        fail(data?.error ?? TEXT_UNAVAILABLE);
        return;
      }

      // 서버가 한 줄에 하나씩 흘려보내는 조각을 받는 대로 화면에 붙입니다.
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let received = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (line.trim() === "") continue;
          const data = JSON.parse(line) as ChatStreamLine;
          if (data.type === "text") {
            received = true;
            updateLast((bubble) => ({ ...bubble, text: bubble.text + data.text }));
          } else if (data.type === "clubs") {
            updateLast((bubble) => ({ ...bubble, clubs: data.clubs }));
          } else {
            fail(data.message);
            return;
          }
        }
      }
      if (!received) fail(TEXT_UNAVAILABLE);
    } catch {
      // "새 대화"를 눌러 멈춘 경우에는 아무것도 표시하지 않습니다.
      if (!abort.signal.aborted) fail(TEXT_UNAVAILABLE);
    } finally {
      if (abortRef.current === abort) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  };

  // 다른 화면의 버튼이 보낸 "열어 주세요" 신호를 듣습니다. 질문이 함께 오면 열면서 바로 보냅니다.
  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send; // 항상 최신 대화 상태로 보내기 위해 매번 갱신
  });
  useEffect(() => {
    const onOpen = (event: Event) => {
      setOpen(true);
      const question = (event as CustomEvent<OpenChatDetail>).detail?.question;
      if (question) void sendRef.current(question);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen);
  }, []);

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBubbles([]);
    setInput("");
    setBusy(false);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  // 닫혀 있을 때는 아무것도 그리지 않습니다. (여는 버튼은 각 화면의 검색창 옆과 위쪽 메뉴에 있습니다)
  if (!open) return null;

  return (
    <section
      role="dialog"
      aria-label={TITLE}
      className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-background md:inset-auto md:right-6 md:bottom-6 md:h-[600px] md:max-h-[calc(100dvh-48px)] md:w-[400px] md:rounded-lg md:border md:border-border"
    >
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border pr-1 pl-4">
        <h2 className="type-section">{TITLE}</h2>
        <div className="flex items-center">
          {bubbles.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="type-sub flex h-11 cursor-pointer items-center px-3 font-medium text-muted-foreground"
            >
              새 대화
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="닫기"
            className="flex size-11 cursor-pointer items-center justify-center text-foreground"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
      </header>

      <div ref={logRef} className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
        <p className="w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2 whitespace-pre-line">
          {GREETING}
        </p>

        {/* 예시 질문: 아직 아무것도 보내지 않았을 때만 보입니다. */}
        {bubbles.length === 0 && (
          <ul className="flex flex-wrap gap-2 pt-1">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => void send(example)}
                  className="flex min-h-11 cursor-pointer items-center rounded-lg border border-border px-3 py-2 text-left font-medium text-primary"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div role="log" aria-live="polite" className="space-y-3">
          {bubbles.map((bubble, index) =>
            bubble.role === "user" ? (
              <p
                key={index}
                className="ml-auto w-fit max-w-[85%] rounded-lg bg-primary px-3 py-2 break-words whitespace-pre-wrap text-primary-foreground"
              >
                {bubble.text}
              </p>
            ) : (
              <div key={index} className="max-w-[85%] space-y-2">
                <p
                  className={`w-fit rounded-lg bg-muted px-3 py-2 break-words whitespace-pre-wrap ${
                    bubble.text === "" ? "text-muted-foreground" : ""
                  }`}
                >
                  {bubble.text === "" ? "답변을 쓰고 있어요" : <TextWithLinks text={bubble.text} />}
                </p>

                {bubble.clubs && bubble.clubs.length > 0 && (
                  <ul className="divide-y divide-border border-y border-border">
                    {bubble.clubs.map((club) => (
                      <li key={club.id}>
                        <Link
                          href={`/clubs/${club.id}`}
                          // 휴대폰에서는 창이 화면을 덮고 있으므로, 상세 화면이 보이게 창을 닫습니다.
                          onClick={() => {
                            if (isPhone()) setOpen(false);
                          }}
                          className="flex min-h-14 items-center justify-between gap-2 py-2"
                        >
                          <span className="min-w-0">
                            <span className="type-name block">{club.name}</span>
                            <span className="type-sub block text-muted-foreground">
                              {club.division} · {club.activity}
                            </span>
                          </span>
                          <ChevronRight
                            aria-hidden
                            className="size-5 shrink-0 text-muted-foreground"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ),
          )}
        </div>
      </div>

      <footer className="shrink-0 border-t border-border px-4 pt-3 pb-3">
        {limitReached ? (
          <div className="flex items-center justify-between gap-3">
            <p className="type-sub text-muted-foreground">
              한 대화에서는 {MAX_USER_MESSAGES}번까지 물어볼 수 있어요. {TEXT_NEW_CHAT}
            </p>
            <Button type="button" onClick={reset}>
              새 대화
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="flex gap-2">
            <Input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={MAX_MESSAGE_CHARS}
              placeholder="궁금한 점을 적어 주세요"
              aria-label="도우미에게 보낼 메시지"
              enterKeyHint="send"
              autoComplete="off"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="보내기"
              disabled={busy || input.trim() === ""}
            >
              <ArrowUp aria-hidden />
            </Button>
          </form>
        )}
        <p className="type-sub mt-2 text-muted-foreground">{NOTICE}</p>
      </footer>
    </section>
  );
}
