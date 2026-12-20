// 도우미 채팅에서 화면(브라우저)과 서버가 같이 쓰는 값입니다.
// 이 파일은 브라우저로도 전달되므로, 비밀 값(API 키 등)은 절대 넣지 않습니다.

/** 메시지 한 건의 최대 글자 수 */
export const MAX_MESSAGE_CHARS = 300;
/** 한 대화에서 보낼 수 있는 사용자 메시지 수 */
export const MAX_USER_MESSAGES = 10;

export const TEXT_UNAVAILABLE = "지금은 도우미를 사용할 수 없어요. 검색을 이용해 주세요.";
export const TEXT_NEW_CHAT = "새 대화를 시작해 주세요.";
export const TEXT_TOO_LONG = `메시지는 ${MAX_MESSAGE_CHARS}자까지 보낼 수 있어요.`;
export const TEXT_TOO_FAST = "잠시 후 다시 보내 주세요. 1분에 5번까지 보낼 수 있어요.";
export const TEXT_DAILY_LIMIT = "오늘은 도우미를 더 사용할 수 없어요. 내일 다시 이용해 주세요.";

/** 대화 한 줄 (서버로 보낼 때의 모양) */
export type ChatTurn = { role: "user" | "assistant"; content: string };

/** 답변 아래에 "누르면 상세 화면으로 가는 줄"로 보여 줄 동아리 */
export type ChatClub = {
  id: string;
  name: string;
  division: string;
  activity: string;
  clubType: string;
};

/**
 * 서버가 답변을 조금씩 흘려보낼 때 쓰는 한 줄의 모양입니다. (한 줄에 하나씩, JSON)
 * - text: 답변 글자 조각
 * - clubs: 추천한 동아리 목록
 * - error: 도중에 실패했을 때 보여 줄 문구
 */
export type ChatStreamLine =
  | { type: "text"; text: string }
  | { type: "clubs"; clubs: ChatClub[] }
  | { type: "error"; message: string };
