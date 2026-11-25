import {
  EXPECTATIONS,
  NEG_EXPECTATION,
  NONE,
  PORTFOLIO_MATCH,
  RECHOOSE,
} from "./constants";

/** 공개 집계에 필요한 최소 필드 (PII 없음) */
export type ReviewForStats = {
  id: string;
  expectation: string;
  keywords: string[];
  opposite: string[];
  scenes: string[];
  q7_type: string;
  q7_answer: string;
  summary: string;
  consent: string;
  contractor_role: string;
  wedding_period: string;
  products: string[];
  vendor_reply: string | null;
  created_at: string;
  /** 서버에서 이름 첫 글자만 계산해서 넣는다. 원본 이름은 절대 내보내지 않음 */
  writer_initial: string | null;
};

export type Distribution = { label: string; count: number }[];

export type PublicReview = {
  id: string;
  expectation: string;
  summary: string;
  good: string[];
  bad: string[];
  writer: string;
  period: string;
  products: string[];
  reply: string | null;
  createdAt: string;
};

export type ReviewSummary = {
  total: number;
  expectation: Distribution;
  rechoose: Distribution;
  portfolioMatch: Distribution;
  /** 기대 이상(앞 두 개) 비율, 0~100 */
  aboveExpectationRate: number | null;
  goodTop: Distribution;
  badTop: Distribution;
  noneCount: number;
  reviews: PublicReview[];
};

function countBy(labels: readonly string[], values: string[]): Distribution {
  return labels.map((label) => ({ label, count: values.filter((v) => v === label).length }));
}

function top(values: string[], limit: number): Distribution {
  const m = new Map<string, number>();
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([label, count]) => ({ label, count }));
}

export function roleWord(role: string): string {
  if (role === "신랑") return "신랑님";
  if (role === "가족") return "가족분";
  return "신부님";
}

export function writerLabel(consent: string, role: string, initial: string | null): string {
  if (consent === "initial" && initial) return `${initial}○○ ${roleWord(role)}`;
  return `익명의 ${roleWord(role)}`;
}

export function splitGoodBad(r: Pick<ReviewForStats, "expectation" | "keywords" | "opposite">) {
  const neg = r.expectation === NEG_EXPECTATION;
  const opp = r.opposite.filter((x) => x !== NONE);
  return { neg, good: neg ? opp : r.keywords, bad: neg ? r.keywords : opp, saidNone: !neg && r.opposite.includes(NONE) };
}

/** verified 후기 목록 → 공개 요약. stats_only 후기는 집계에만 쓰고 목록엔 넣지 않는다. */
export function summarize(rows: ReviewForStats[]): ReviewSummary {
  const goods: string[] = [];
  const bads: string[] = [];
  let noneCount = 0;
  for (const r of rows) {
    const { good, bad, saidNone } = splitGoodBad(r);
    goods.push(...good);
    bads.push(...bad);
    if (saidNone) noneCount += 1;
  }
  const exp = countBy(EXPECTATIONS, rows.map((r) => r.expectation));
  const above = exp[0].count + exp[1].count;

  return {
    total: rows.length,
    expectation: exp,
    rechoose: countBy(RECHOOSE, rows.filter((r) => r.q7_type === "rechoose").map((r) => r.q7_answer)),
    portfolioMatch: countBy(PORTFOLIO_MATCH, rows.filter((r) => r.q7_type === "portfolio_match").map((r) => r.q7_answer)),
    aboveExpectationRate: rows.length ? Math.round((above / rows.length) * 100) : null,
    goodTop: top(goods, 6),
    badTop: top(bads, 5),
    noneCount,
    reviews: rows
      .filter((r) => r.consent !== "stats_only")
      .map((r) => {
        const { good, bad } = splitGoodBad(r);
        return {
          id: r.id,
          expectation: r.expectation,
          summary: r.summary,
          good,
          bad,
          writer: writerLabel(r.consent, r.contractor_role, r.writer_initial),
          period: r.wedding_period,
          products: r.products,
          reply: r.vendor_reply,
          createdAt: r.created_at,
        };
      }),
  };
}
