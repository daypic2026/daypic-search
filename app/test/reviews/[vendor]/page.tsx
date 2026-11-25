"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import type { ReviewSummary } from "@/lib/reviews/stats";
import ReviewSummaryView from "@/app/components/reviews/ReviewSummaryView";
import { Page, PageTitle, PrimaryButton } from "../../components/ui";

export default function VendorReviewsPage() {
  const vendor = decodeURIComponent(String(useParams().vendor ?? ""));
  const { data, isLoading, isError } = useQuery({
    queryKey: ["reviews", "summary-vendor", vendor],
    queryFn: () => apiFetch<{ ok: boolean; summary: ReviewSummary }>("/api/reviews/summary", { query: { vendor } }),
    enabled: vendor.length >= 2,
  });

  return (
    <Page cta={<PrimaryButton href={`/test/quote-add`}>이 업체 견적 분석하기</PrimaryButton>}>
      <PageTitle
        back="/test/reviews"
        eyebrow="업체 후기"
        title={vendor}
        desc={data?.summary.total ? `업체가 계약을 확인한 고객 ${data.summary.total}명의 응답이에요. 아쉬운 점도 그대로 보여드려요.` : undefined}
      />
      {isLoading && <div className="h-40 animate-pulse rounded-card bg-bg-subtle" />}
      {isError && <p className="text-[14px] text-fg-muted">후기를 불러오지 못했어요.</p>}
      {data && <ReviewSummaryView summary={data.summary} showList />}
    </Page>
  );
}
