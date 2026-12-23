// 분과마다 정해 둔 색을 꺼내 쓰는 곳입니다. 모든 화면이 이 파일만 씁니다.
// 실제 색 값은 src/app/globals.css 상단의 "분과 색"에 있습니다. (색을 바꾸려면 거기만 고치면 됩니다)
//
// 아래 글자들(bg-div-..., text-div-...)은 Tailwind 클래스 이름입니다.
// Tailwind는 파일에 "완성된 이름"으로 적혀 있는 것만 인식하므로, 이름을 조립하지 않고 전부 적어 둡니다.
import type { Division } from "@/lib/types";

export type DivisionColor = {
  /** 옅은 바탕 + 진한 글자 (분과 타일, 알약 배지, 선택 안 된 버튼) */
  soft: string;
  /** 진한 바탕 + 흰 글자 (선택된 버튼) */
  solid: string;
  /** 진한 색 바탕만 (카드 왼쪽 세로 막대) */
  bar: string;
  /** 옅은 색 바탕만 (상세 화면 위쪽 띠, 달력의 모집 기간 칸) */
  band: string;
};

const COLORS: Record<Division, DivisionColor> = {
  개인스포츠레저: {
    soft: "bg-div-individual-soft text-div-individual",
    solid: "bg-div-individual text-div-on",
    bar: "bg-div-individual",
    band: "bg-div-individual-soft",
  },
  팀스포츠레저: {
    soft: "bg-div-team-soft text-div-team",
    solid: "bg-div-team text-div-on",
    bar: "bg-div-team",
    band: "bg-div-team-soft",
  },
  공연예술: {
    soft: "bg-div-performance-soft text-div-performance",
    solid: "bg-div-performance text-div-on",
    bar: "bg-div-performance",
    band: "bg-div-performance-soft",
  },
  창작예술: {
    soft: "bg-div-creative-soft text-div-creative",
    solid: "bg-div-creative text-div-on",
    bar: "bg-div-creative",
    band: "bg-div-creative-soft",
  },
  종교봉사: {
    soft: "bg-div-service-soft text-div-service",
    solid: "bg-div-service text-div-on",
    bar: "bg-div-service",
    band: "bg-div-service-soft",
  },
  학술응용: {
    soft: "bg-div-academic-soft text-div-academic",
    solid: "bg-div-academic text-div-on",
    bar: "bg-div-academic",
    band: "bg-div-academic-soft",
  },
};

/** 목록에 없는 분과 이름이 들어왔을 때 쓰는 기본 색(옅은 면 + 강조색) */
const FALLBACK: DivisionColor = {
  soft: "bg-muted text-foreground",
  solid: "bg-primary text-primary-foreground",
  bar: "bg-primary",
  band: "bg-muted",
};

/** 분과 이름으로 그 분과의 색을 꺼냅니다. 예: divisionColor("공연예술").soft */
export function divisionColor(division: string): DivisionColor {
  return COLORS[division as Division] ?? FALLBACK;
}
