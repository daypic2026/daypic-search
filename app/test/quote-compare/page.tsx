"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MessageSquareHeart, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import type { ReviewSummary } from "@/lib/reviews/stats";
import { Card, Page, PageTitle, Pill, PrimaryButton, SecondaryButton, Section } from "../components/ui";

type QuoteItem = {
  id: string;
  vendorName: string;
  categoryLabel: string;
  price: string;
  completeness: number;
  confirmedCount: number;
  missingCount: number;
  checkCount: number;
  checkItems?: string[];
  memo?: string;
};

type CompareDraft = {
  category?: string;
  quotes?: QuoteItem[];
};

const fallbackQuotes: QuoteItem[] = [
  {
    id: "quote-1",
    vendorName: "데이즈",
    categoryLabel: "본식스냅(서브,아이폰)",
    price: "95만원",
    completeness: 67,
    confirmedCount: 8,
    missingCount: 4,
    checkCount: 1,
    checkItems: ["계약서 제공 여부"],
  },
  {
    id: "quote-2",
    vendorName: "A스냅",
    categoryLabel: "본식스냅",
    price: "85만원",
    completeness: 52,
    confirmedCount: 6,
    missingCount: 5,
    checkCount: 3,
    checkItems: ["추가 비용 여부", "실제 촬영 작가", "원본 제공 기간"],
  },
  {
    id: "quote-3",
    vendorName: "B스냅",
    categoryLabel: "본식스냅",
    price: "120만원",
    completeness: 60,
    confirmedCount: 7,
    missingCount: 4,
    checkCount: 2,
    checkItems: ["출장비 포함 여부", "앨범 포함 여부"],
  },
];

export default function QuoteComparePage() {
  const [compareDraft, setCompareDraft] = useState<CompareDraft | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("quoteCompareDraft");

    if (saved) {
      try {
        setCompareDraft(JSON.parse(saved));
      } catch {
        setCompareDraft(null);
      }
    }
  }, []);

  const quotes =
    compareDraft?.quotes && compareDraft.quotes.length > 0
      ? compareDraft.quotes
      : fallbackQuotes;

  const rankedQuotes = useMemo(() => {
    return [...quotes].sort((a, b) => {
      if (b.completeness !== a.completeness) return b.completeness - a.completeness;
      if (a.checkCount !== b.checkCount) return a.checkCount - b.checkCount;
      return a.missingCount - b.missingCount;
    });
  }, [quotes]);

  const winner = rankedQuotes[0];
  const totalCheckCount = quotes.reduce((sum, q) => sum + q.checkCount, 0);
  const totalMissingCount = quotes.reduce((sum, q) => sum + q.missingCount, 0);
  const categoryLabel = winner?.categoryLabel || "견적";

  return (
    <Page cta={<PrimaryButton href="/test/quote-share">결과 공유하기 <ArrowRight size={18} aria-hidden /></PrimaryButton>}>
      <PageTitle
        back="/test/quote-box"
        eyebrow={`${categoryLabel} · ${quotes.length}곳 비교`}
        title={<>{winner.vendorName} 견적이<br />가장 명확해 보여요</>}
        desc="가격만이 아니라 확인된 정보, 빠진 항목, 계약 고객 후기를 함께 봤어요."
      />

      <div className="grid grid-cols-3 gap-2">
        {[
          ["비교 업체", `${quotes.length}곳`],
          ["확인 필요", `${totalCheckCount}건`],
          ["미확인", `${totalMissingCount}건`],
        ].map(([t, v]) => (
          <Card key={t} tone="subtle" className="!p-4 text-center">
            <p className="text-[12px] text-fg-muted">{t}</p>
            <p className="mt-1 text-[20px] font-bold">{v}</p>
          </Card>
        ))}
      </div>

      <Section title="견적별 비교" right={<span className="text-[13px] text-fg-muted">완성도순</span>}>
        <div className="flex flex-col gap-3">
          {rankedQuotes.map((quote, index) => {
            const top = quote.id === winner.id;
            return (
              <div key={quote.id} className={`flex flex-col gap-3 rounded-card p-5 ${top ? "bg-primary-soft ring-2 ring-primary" : "bg-bg-base ring-1 ring-border-default"}`}>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-[14px] font-bold ${top ? "bg-primary text-fg-on-primary" : "bg-bg-subtle text-fg-muted"}`}>{index + 1}</span>
                    <span className="flex flex-col">
                      <b className="text-[17px]">{quote.vendorName}</b>
                      <span className="text-[13px] text-fg-muted">{quote.categoryLabel}</span>
                    </span>
                  </span>
                  <span className="text-[18px] font-bold">{quote.price}</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-fg-muted">견적서 완성도</span>
                    <b>{quote.completeness}%</b>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-bg-subtle">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${quote.completeness}%` }} />
                  </div>
                  <span className="text-[12px] text-fg-muted">확인됨 {quote.confirmedCount} · 확인 필요 {quote.checkCount} · 미확인 {quote.missingCount}</span>
                </div>
                {quote.checkItems && quote.checkItems.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {quote.checkItems.map((c) => (
                      <Pill key={c} tone="warn">{c}</Pill>
                    ))}
                  </div>
                )}
                <ReviewLine vendor={quote.vendorName} />
              </div>
            );
          })}
        </div>
      </Section>

      <Card tone="subtle">
        <b className="text-[15px]">지금 단계에서는</b>
        <p className="mt-2 text-[14px] leading-6">
          {winner.vendorName} 견적이 가장 정보가 명확해요. 다만 최종 선택 전에 확인 필요 항목을 업체에 다시 물어보고, 계약서에 포함 항목과 별도 비용을 남기는 것이 좋아요.
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-2">
        <SecondaryButton href="/test/quote-box"><RotateCcw size={16} aria-hidden /> 다시 선택</SecondaryButton>
        <SecondaryButton href="/test/quote-add">새 견적 추가</SecondaryButton>
      </div>
    </Page>
  );
}

/** 업체 이름으로 계약 고객 후기 요약 한 줄 */
function ReviewLine({ vendor }: { vendor: string }) {
  const { data } = useQuery({
    queryKey: ["reviews", "summary-vendor", vendor],
    queryFn: () => apiFetch<{ ok: boolean; summary: ReviewSummary }>("/api/reviews/summary", { query: { vendor } }),
    retry: 0,
  });
  const s = data?.summary;
  return (
    <div className="flex items-center gap-2 border-t border-border-default pt-3 text-[13px]">
      <MessageSquareHeart size={16} className="text-primary" aria-hidden />
      {s && s.total > 0 ? (
        <span>
          계약 고객 <b>{s.total}명</b> · 기대 이상 <b>{s.aboveExpectationRate}%</b>
          {s.badTop[0] && <span className="text-fg-muted"> · 아쉬움 1위 {s.badTop[0].label}</span>}
        </span>
      ) : (
        <span className="text-fg-muted">아직 확인된 계약 고객 후기가 없어요</span>
      )}
    </div>
  );
}
