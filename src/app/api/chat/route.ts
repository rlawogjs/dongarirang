// 도우미 채팅 서버 (/api/chat)
// 브라우저가 대화 내용을 보내면, 여기(서버)에서만 Claude API를 호출하고 답변을 조금씩 흘려보냅니다.
// - API 키는 서버의 환경 변수(ANTHROPIC_API_KEY)에서만 읽습니다. 브라우저로는 전달되지 않습니다.
// - 대화 내용은 어디에도 저장하지 않고, 서버 로그에도 남기지 않습니다.
import Anthropic from "@anthropic-ai/sdk";

import { buildSystemPrompt } from "@/lib/chat/prompt";
import { checkRateLimit, getClientKey } from "@/lib/chat/rate-limit";
import {
  MAX_MESSAGE_CHARS,
  MAX_USER_MESSAGES,
  TEXT_DAILY_LIMIT,
  TEXT_NEW_CHAT,
  TEXT_TOO_FAST,
  TEXT_TOO_LONG,
  TEXT_UNAVAILABLE,
  type ChatClub,
  type ChatStreamLine,
  type ChatTurn,
} from "@/lib/chat/shared";
import { getClubs, getEvents } from "@/lib/data";
import type { Club } from "@/lib/types";

const MODEL = "claude-haiku-5-5";
/**
 * 한 번의 답변에 쓸 수 있는 최대 길이(토큰)입니다. 비용이 커지는 것을 막습니다.
 * 이 숫자에는 화면에 보이는 답변(보통 150~300)뿐 아니라, 답하기 전에 AI가 속으로 하는
 * "생각"(보통 300~900, 화면에는 안 보임)도 포함됩니다. 600으로 두면 생각만 하다가 답이 잘려서 1500으로 둡니다.
 */
const MAX_TOKENS = 1500;
/** 추천 줄로 보여 줄 동아리 최대 개수 */
const MAX_CLUBS = 4;
/** 브라우저가 돌려보내는 이전 도우미 답변 한 건의 최대 글자 수 (비정상적으로 긴 입력 차단) */
const MAX_ASSISTANT_CHARS = 2000;

/** AI가 "이 동아리들을 추천했다"고 알려 주는 통로(도구)입니다. */
const SHOW_CLUBS_TOOL: Anthropic.Tool = {
  name: "show_clubs",
  description:
    "답변에서 추천하거나 소개한 동아리를 화면에 '상세 화면으로 가는 줄'로 표시합니다. 답변 글을 다 쓴 뒤 한 번만 호출합니다. 자료의 [id 숫자]에 적힌 id를 최대 4개까지 넘깁니다.",
  strict: true,
  input_schema: {
    type: "object",
    properties: {
      club_ids: {
        type: "array",
        items: { type: "string" },
        description: "추천한 동아리의 id 목록 (예: [\"3\", \"17\"])",
      },
    },
    required: ["club_ids"],
    additionalProperties: false,
  },
};

function fail(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

/** 글자 수를 셉니다. (한글도 한 글자로) */
function charCount(text: string) {
  return [...text].length;
}

/** 브라우저가 보낸 대화를 검사합니다. 문제가 있으면 안내 문구를 돌려줍니다. */
function parseTurns(body: unknown): { turns: ChatTurn[] } | { error: string } {
  const raw = (body as { messages?: unknown } | null)?.messages;
  const invalid = { error: "메시지를 다시 보내 주세요." };
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_USER_MESSAGES * 2) {
    return Array.isArray(raw) && raw.length > MAX_USER_MESSAGES * 2
      ? { error: TEXT_NEW_CHAT }
      : invalid;
  }

  const turns: ChatTurn[] = [];
  for (const item of raw) {
    const role = (item as { role?: unknown } | null)?.role;
    const content = (item as { content?: unknown } | null)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return invalid;

    const text = content.trim();
    if (text === "") return invalid;
    if (role === "user" && charCount(text) > MAX_MESSAGE_CHARS) return { error: TEXT_TOO_LONG };
    if (role === "assistant" && charCount(text) > MAX_ASSISTANT_CHARS) return invalid;
    turns.push({ role, content: text });
  }

  // 처음과 끝은 사용자 메시지여야 합니다.
  if (turns[0].role !== "user" || turns[turns.length - 1].role !== "user") return invalid;
  if (turns.filter((turn) => turn.role === "user").length > MAX_USER_MESSAGES) {
    return { error: TEXT_NEW_CHAT };
  }
  return { turns };
}

/** AI가 넘긴 id 중에서 실제로 있는 동아리만 골라 화면용 정보로 바꿉니다. */
function pickClubs(ids: unknown[], clubs: Club[]): ChatClub[] {
  const picked: ChatClub[] = [];
  for (const id of ids) {
    const club = clubs.find((item) => item.id === String(id).trim());
    if (club && !picked.some((item) => item.id === club.id)) {
      picked.push({
        id: club.id,
        name: club.name,
        division: club.division,
        activity: club.activity,
        clubType: club.clubType,
      });
    }
    if (picked.length === MAX_CLUBS) break;
  }
  return picked;
}

export async function POST(request: Request) {
  // 1) 키가 없으면 도우미만 "사용할 수 없음"으로 답합니다. (사이트의 다른 기능은 그대로 동작)
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return fail(503, TEXT_UNAVAILABLE);

  // 2) 보낸 내용 검사: 300자, 한 대화 10건
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "메시지를 다시 보내 주세요.");
  }
  const parsed = parseTurns(body);
  if ("error" in parsed) return fail(400, parsed.error);

  // 3) 같은 접속자가 너무 많이 보내면 잠시 막습니다.
  const limit = checkRateLimit(getClientKey(request));
  if (limit === "minute") return fail(429, TEXT_TOO_FAST);
  if (limit === "day") return fail(429, TEXT_DAILY_LIMIT);

  // 4) AI에게 줄 자료 준비 (동아리 전체 + 일정 + 가이드 + 오늘 날짜)
  let clubs: Club[];
  let systemText: string;
  try {
    const [clubList, events] = await Promise.all([getClubs(), getEvents()]);
    clubs = clubList;
    systemText = buildSystemPrompt(clubList, events);
  } catch {
    return fail(503, TEXT_UNAVAILABLE);
  }

  const client = new Anthropic({ apiKey, timeout: 30_000 });
  const messages: Anthropic.MessageParam[] = parsed.turns.map((turn) => ({
    role: turn.role,
    content: turn.content,
  }));

  // 5) 답변을 한 줄에 JSON 하나씩, 생기는 대로 흘려보냅니다. (스트리밍)
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: ChatStreamLine) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));

      try {
        let wroteText = false;
        const clubIds: unknown[] = [];

        // 보통 한 번에 끝납니다. AI가 글보다 추천 목록을 먼저 보낸 경우에만 한 번 더 물어 글을 받습니다.
        for (let round = 0; round < 2; round++) {
          const response = client.messages.stream(
            {
              model: MODEL,
              max_tokens: MAX_TOKENS,
              // 답하기 전에 짧게 "생각"하게 합니다. 시험해 보니 생각을 끄면 "최대 4개 추천" 같은 규칙을
              // 자주 어겼고, 켜면 지켰습니다. 대신 노력 수준은 낮게(low) 두어 생각이 길어지지 않게 합니다.
              thinking: { type: "adaptive" },
              output_config: { effort: "low" },
              // 규칙과 자료는 매번 똑같으므로 캐싱합니다. 5분 안에 다시 쓰이면 입력 비용이 1/10로 줄어듭니다.
              system: [{ type: "text", text: systemText, cache_control: { type: "ephemeral" } }],
              tools: [SHOW_CLUBS_TOOL],
              messages,
            },
            { signal: request.signal }, // 사용자가 창을 닫으면 호출도 멈춥니다.
          );

          for await (const event of response) {
            if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
              wroteText = true;
              send({ type: "text", text: event.delta.text });
            }
          }
          const message = await response.finalMessage();

          const toolCalls = message.content.filter(
            (block): block is Anthropic.ToolUseBlock =>
              block.type === "tool_use" && block.name === SHOW_CLUBS_TOOL.name,
          );
          for (const call of toolCalls) {
            const ids = (call.input as { club_ids?: unknown } | null)?.club_ids;
            if (Array.isArray(ids)) clubIds.push(...ids);
          }

          if (wroteText || message.stop_reason !== "tool_use") break;

          // 글 없이 추천 목록만 온 경우: "표시했다"고 알려 주고 답변 글을 이어서 받습니다.
          messages.push({ role: "assistant", content: message.content });
          messages.push({
            role: "user",
            content: toolCalls.map((call) => ({
              type: "tool_result" as const,
              tool_use_id: call.id,
              content: "화면에 표시했습니다. 이제 답변 글을 써 주세요.",
            })),
          });
        }

        if (!wroteText) {
          // 드물게 AI가 답을 내지 못한 경우
          send({
            type: "text",
            text: "그 질문에는 답하기 어려워요. 동아리 추천이나 동아리 개설 절차를 물어봐 주세요.",
          });
        }

        const picked = pickClubs(clubIds, clubs);
        if (picked.length > 0) send({ type: "clubs", clubs: picked });
      } catch (error) {
        if (!request.signal.aborted) {
          // 대화 내용은 남기지 않고, 실패 종류(상태 번호)만 기록합니다. 예: 401 키 오류, 400 크레딧 소진
          const status = error instanceof Anthropic.APIError ? error.status : "연결 실패";
          console.error("[도우미] Claude API 호출 실패:", status);
          send({ type: "error", message: TEXT_UNAVAILABLE });
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}
