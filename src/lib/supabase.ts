// Supabase에 연결하는 도구를 만드는 곳입니다.
// 주소와 공개용 키는 .env.local 파일에서 읽습니다. (읽기 전용 공개 키만 사용)
import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      ".env.local에 NEXT_PUBLIC_SUPABASE_URL과 NEXT_PUBLIC_SUPABASE_ANON_KEY를 넣어 주세요.",
    );
  }

  client = createClient(url, key, {
    // 로그인 기능이 없으므로 로그인 정보 저장·갱신 기능은 끕니다.
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}
