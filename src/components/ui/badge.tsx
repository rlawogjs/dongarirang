// shadcn/ui 배지를 디자인 규칙(모서리 4px, 그림자 없음)에 맞춘 것입니다.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const badgeVariants = cva(
  "type-sub inline-flex h-6 w-fit shrink-0 items-center justify-center rounded-sm border px-1.5 font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        // 남색 테두리 + 남색 글씨 (예: 준동아리)
        outline: "border-primary bg-background text-primary",
        // 옅은 면 바탕 (예: 일정 종류)
        muted: "border-transparent bg-muted text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "outline",
    },
  }
)

function Badge({
  className,
  variant = "outline",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
