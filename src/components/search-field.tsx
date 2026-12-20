// 돋보기 아이콘이 붙은 검색창입니다. 홈과 동아리 목록에서 같이 씁니다.
import { Search } from "lucide-react";
import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";

export function SearchField(props: ComponentProps<"input">) {
  return (
    <div className="relative">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        type="search"
        name="q"
        placeholder="동아리 이름이나 활동 검색"
        aria-label="동아리 검색"
        enterKeyHint="search"
        autoComplete="off"
        {...props}
        // 검색창은 테두리를 2px, 기본 글자색으로 또렷하게 합니다.
        className={`border-2 border-foreground pl-10 ${props.className ?? ""}`}
      />
    </div>
  );
}
