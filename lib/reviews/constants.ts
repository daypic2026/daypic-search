/**
 * 후기 모음 — 질문·선택지 단일 출처.
 * 클라이언트(후기 남기기 화면)와 서버(API 검증)가 같은 목록을 쓴다.
 */

export const PERIODS = ["최근 3개월 안", "3~6개월 전", "6개월~1년 전", "1년도 더 전"] as const;
export const PRODUCTS = ["본식스냅", "웨딩영상", "스튜디오 촬영", "야외 스냅", "아이폰 스냅"] as const;
export const ROLES = ["신부", "신랑", "가족"] as const;

export const EXPECTATIONS = [
  "훨씬 기대 이상이었어요",
  "기대 이상이었어요",
  "기대만큼이었어요",
  "기대보다 아쉬웠어요",
] as const;
export const NEG_EXPECTATION = "기대보다 아쉬웠어요";

export const POSITIVES = [
  "원본도 보정본처럼 예뻤어요",
  "원본이 빨리 왔어요",
  "어두운 홀도 잘 나왔어요",
  "부모님이 좋아하셨어요",
  "촬영 내내 편안했어요",
  "포트폴리오랑 똑같았어요",
  "보정본이 자연스러웠어요",
  "하객 사진도 많았어요",
  "동선을 잘 리드해줬어요",
  "앨범 구성이 좋았어요",
  "영상까지 만족스러웠어요",
  "가격 대비 만족스러웠어요",
] as const;

export const NEGATIVES = [
  "원본 전달이 늦었어요",
  "포트폴리오와 달랐어요",
  "놓친 장면이 있었어요",
  "하객 사진이 적었어요",
  "보정이 과하거나 부족했어요",
  "색감이 생각과 달랐어요",
  "소통·응대가 느렸어요",
  "당일 진행이 서툴렀어요",
  "어두운 홀에서 아쉬웠어요",
  "추가 비용이 생겼어요",
  "앨범이 늦게 왔어요",
  "원하는 컷을 요청하기 어려웠어요",
  "가격이 부담됐어요",
] as const;

export const NONE = "딱히 없었어요";

export const FOLLOW_UPS: Record<string, [string, string[]]> = {
  "어두운 홀도 잘 나왔어요": ["어두운 홀이었는데 어떤 점이 좋았어요?", ["얼굴이 선명했어요", "분위기가 살아 있었어요", "조명 연출이 예뻤어요", "노이즈가 없었어요", "드레스 디테일이 살았어요", "촛불·샹들리에가 예뻤어요"]],
  "원본도 보정본처럼 예뻤어요": ["원본을 처음 봤을 때 어떠셨어요?", ["보정본인 줄 알았어요", "색감이 마음에 들었어요", "버릴 사진이 없었어요", "흔들린 사진이 거의 없었어요", "표정이 다 좋았어요", "양이 넉넉했어요"]],
  "원본이 빨리 왔어요": ["원본 받고 어떻게 하셨어요?", ["바로 부모님께 보냈어요", "감사 인사에 썼어요", "SNS에 바로 올렸어요", "친구들과 나눴어요", "앨범 셀렉을 빨리 했어요", "신혼여행 가서 봤어요"]],
};
export const DEFAULT_FOLLOW_UP: [string, string[]] = [
  "조금 더 알려주실래요?",
  ["기대 이상이었어요", "딱 기대만큼이었어요", "주변에 추천했어요", "다시 봐도 좋아요"],
];
export const NEG_FOLLOW_UPS = ["상담할 때", "계약할 때", "촬영 당일 준비", "본식 중", "원본 받을 때", "보정본 받을 때", "앨범 받을 때"] as const;

export const SCENES = [
  "메이크업·대기실", "신부 대기실", "신랑 입장", "신부 입장", "혼주 인사", "반지 교환", "성혼 선언",
  "축가·축사", "부모님께 인사", "원판 단체", "폐백", "퇴장", "플라워 샤워", "하객 스냅",
] as const;

export const SCENE_REASONS = [
  "표정이 자연스러워서", "분위기가 그대로 담겨서", "빛이 예뻐서", "가족이 함께라서", "구도가 좋아서",
  "감정이 느껴져서", "드레스가 예쁘게 나와서", "친구들이 함께라서", "다시 봐도 설레서", "액자로 걸고 싶어서",
] as const;

export const RECHOOSE = ["꼭 다시 고를래요", "아마 그럴 것 같아요", "잘 모르겠어요", "다른 곳을 고를 것 같아요"] as const;
export const PORTFOLIO_MATCH = ["거의 똑같았어요", "대체로 비슷했어요", "조금 달랐어요", "많이 달랐어요"] as const;

export const CONSENTS = [
  { value: "initial", label: "이니셜로 공개해도 좋아요" },
  { value: "anonymous", label: "익명으로만 공개해주세요" },
  { value: "stats_only", label: "통계로만 써주세요" },
] as const;

export type Period = (typeof PERIODS)[number];
export type Role = (typeof ROLES)[number];
export type Expectation = (typeof EXPECTATIONS)[number];
export type ConsentValue = (typeof CONSENTS)[number]["value"];

/** 예식이 6개월 이상 지났으면 "다시 고르겠냐" 질문, 아니면 포트폴리오 일치도 질문 */
export function isPastCustomer(period: string): boolean {
  return period === "6개월~1년 전" || period === "1년도 더 전";
}

export function q7For(period: string): { type: "rechoose" | "portfolio_match"; question: string; options: readonly string[] } {
  return isPastCustomer(period)
    ? { type: "rechoose", question: "다시 결혼한다면, 같은 업체를 고르실 건가요?", options: RECHOOSE }
    : { type: "portfolio_match", question: "상담 때 본 포트폴리오와 실제 받은 결과물, 얼마나 비슷했나요?", options: PORTFOLIO_MATCH };
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9]/g, "").slice(0, 11);
}

export function isValidPhone(digits: string): boolean {
  return /^01[0-9]{8,9}$/.test(digits);
}

export function formatPhone(digits: string): string {
  if (digits.length > 7) return `${digits.slice(0, 3)}-${digits.slice(3, digits.length - 4)}-${digits.slice(-4)}`;
  if (digits.length > 3) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return digits;
}

export function normalizeVendor(name: string): string {
  return name.replace(/\s+/g, "").toLowerCase();
}
