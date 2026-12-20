// 화면 내용을 불러오는 아주 짧은 동안 보여 주는 빈 자리입니다.
// (데이터를 30초마다 새로 받아 오기 때문에, Next.js가 이 자리 표시를 요구합니다.)
export default function Loading() {
  return <div className="min-h-96" aria-hidden />;
}
