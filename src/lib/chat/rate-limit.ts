// 같은 접속자가 너무 많이 보내는 것을 막습니다. (분당 5건, 하루 30건)
// 추가 서비스 없이 서버 메모리에 "언제 보냈는지"만 잠깐 적어 두는 방식이라 완벽하지는 않습니다.
// (Vercel에서는 서버가 여러 대로 나뉘거나 다시 켜지면 횟수가 초기화될 수 있습니다.)
// 저장하는 것은 접속 주소(IP)와 시각뿐이고, 대화 내용은 저장하지 않습니다.
import "server-only";

const PER_MINUTE = 5;
const PER_DAY = 30;
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** 접속자별로 최근 하루 동안 보낸 시각 목록 */
const sentTimes = new Map<string, number[]>();

/** 요청을 보낸 접속자의 주소를 알아냅니다. (Vercel이 x-forwarded-for에 넣어 줍니다) */
export function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** 보내도 되면 "ok"를 돌려주고 횟수를 1 올립니다. 아니면 어떤 제한에 걸렸는지 알려 줍니다. */
export function checkRateLimit(key: string): "ok" | "minute" | "day" {
  const now = Date.now();

  // 기록이 너무 많이 쌓이면 하루가 지난 것들을 지웁니다.
  if (sentTimes.size > 5000) {
    for (const [otherKey, times] of sentTimes) {
      if (times.every((time) => now - time >= DAY)) sentTimes.delete(otherKey);
    }
  }

  const recent = (sentTimes.get(key) ?? []).filter((time) => now - time < DAY);
  let result: "ok" | "minute" | "day" = "ok";
  if (recent.length >= PER_DAY) result = "day";
  else if (recent.filter((time) => now - time < MINUTE).length >= PER_MINUTE) result = "minute";

  if (result === "ok") recent.push(now);
  sentTimes.set(key, recent);
  return result;
}
