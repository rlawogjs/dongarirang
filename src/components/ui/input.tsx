// shadcn/ui 입력창을 디자인 규칙(높이 44px, 모서리 12px, 테두리 #C9D0DB)에 맞춘 것입니다.
import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        // 글자 16px: 아이폰은 입력창 글자가 16px보다 작으면 화면을 자동으로 확대해서 이를 막기 위함
        "h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
