// 어느 화면에서든 도우미 채팅 창을 여는 방법입니다.
// 채팅 창(chat-widget.tsx)은 공통 틀에 하나만 있고, 여는 버튼은 여러 화면에 흩어져 있어서
// "열어 주세요"라는 신호를 브라우저에 보내고, 채팅 창이 그 신호를 듣고 열리는 방식으로 연결합니다.

/** 브라우저 안에서 주고받는 신호 이름 */
export const OPEN_CHAT_EVENT = "dongarirang:open-chat";

export type OpenChatDetail = { question?: string };

/** 채팅 창을 엽니다. question을 주면 열리면서 그 질문을 바로 보냅니다. */
export function openChat(question?: string) {
  window.dispatchEvent(
    new CustomEvent<OpenChatDetail>(OPEN_CHAT_EVENT, { detail: { question } }),
  );
}
