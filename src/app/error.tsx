// 데이터를 불러오다 실패했을 때(예: Supabase 연결 실패) 빈 화면 대신 보여 주는 화면입니다.
"use client";

import { useEffect } from "react";

import { PageBody } from "@/components/page-frame";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    // 원인을 찾을 수 있게 개발자 도구(콘솔)에 기록해 둡니다.
    console.error(error);
  }, [error]);

  return (
    <main className="pt-6 md:pt-10">
      <PageBody narrow>
        <p
          role="alert"
          className="border-y border-border py-12 text-center text-muted-foreground"
        >
          정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
        <div className="mt-4 flex justify-center">
          <Button variant="outline" onClick={() => retry()}>
            다시 시도
          </Button>
        </div>
      </PageBody>
    </main>
  );
}
