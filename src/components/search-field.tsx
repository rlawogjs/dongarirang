// 검색창입니다. 흰 바탕 상자 안에 입력창이 있고, 홈과 동아리 목록에서는 오른쪽에 붉은 화살표 버튼이 붙습니다.
import { ArrowRight, Search } from "lucide-react";
import type { ComponentProps } from "react";

export function SearchField({
  submit = false,
  className = "",
  ...props
}: ComponentProps<"input"> & {
  /** true면 오른쪽에 "검색" 화살표 버튼을 붙입니다. false면 왼쪽에 돋보기 그림만 둡니다. */
  submit?: boolean;
}) {
  return (
    <div className="ui-search">
      {!submit && (
        <Search aria-hidden className="ml-2 size-5 shrink-0 text-muted-foreground" />
      )}
      <input
        type="search"
        name="q"
        placeholder="동아리 이름이나 활동 검색"
        aria-label="동아리 검색"
        enterKeyHint="search"
        autoComplete="off"
        {...props}
        // 글자 16px: 아이폰은 입력창 글자가 16px보다 작으면 화면을 자동으로 확대해서 이를 막기 위함
        className={`h-11 min-w-0 flex-1 bg-transparent px-2.5 text-[16px] outline-none placeholder:text-muted-foreground ${className}`}
      />
      {submit && (
        <button type="submit" aria-label="검색" className="ui-search-go">
          <ArrowRight aria-hidden className="size-5" />
        </button>
      )}
    </div>
  );
}
