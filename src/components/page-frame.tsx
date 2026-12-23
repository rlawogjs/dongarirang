// 화면의 틀 두 가지입니다. 모든 화면이 "위쪽 영역 + 아래 본문" 순서로 씁니다.
// - PageTop: 화면 맨 위의 제목 영역. 아래에 굵은 선(2px)이 그어집니다.
// - PageBody: 그 아래 본문.
// 두 틀 모두 안의 내용은 가운데로 맞춥니다. (휴대폰 최대 480px, 넓은 화면 1040px + 좌우 여백 32px)
import type { ReactNode } from "react";

export const CONTAINER = "mx-auto w-full max-w-[480px] px-5 md:max-w-[1104px] md:px-8";
/** 가이드·상세처럼 글 위주인 화면은 넓은 화면에서 글 폭을 720px로 좁힙니다. (왼쪽 정렬) */
const NARROW = "md:max-w-[720px]";

type FrameProps = { children: ReactNode; narrow?: boolean };

export function PageTop({ children, narrow = false }: FrameProps) {
  return (
    <div className={CONTAINER}>
      <div className="ui-top">
        <div className={narrow ? NARROW : undefined}>{children}</div>
      </div>
    </div>
  );
}

export function PageBody({ children, narrow = false }: FrameProps) {
  return (
    <div className={CONTAINER}>
      <div className={narrow ? NARROW : undefined}>{children}</div>
    </div>
  );
}
