"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { ReviewSummary } from "@/lib/reviews/stats";
import ReviewSummaryView from "@/app/components/reviews/ReviewSummaryView";

/** 업체가 계약을 확인한 실제 고객 후기만 보여준다. 수집 전이면 빈 상태를 정직하게 보여준다. */
export default function ArtistReviews({ artistId }: { artistId: string }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: queryKeys.reviews.summary(artistId),
    queryFn: () => apiFetch<{ ok: boolean; summary: ReviewSummary }>("/api/reviews/summary", { query: { artistId } }),
  });

  return (
    <section className="mt-6 flex flex-col gap-5 rounded-card border border-border-default bg-bg-base p-5 shadow-card pc:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-[24px] font-bold tracking-[-0.03em] text-fg-default">고객 후기</h2>
        <p className="text-[13px] text-fg-muted">
          {data?.summary.total
            ? `업체가 계약을 확인한 실제 고객 ${data.summary.total}명의 응답이에요. 아쉬운 점도 그대로 보여드려요.`
            : "업체가 계약을 확인한 실제 고객 후기만 보여드려요."}
        </p>
      </div>
      {isLoading && <div className="h-24 animate-pulse rounded-card bg-bg-subtle" />}
      {isError && <p className="text-[14px] text-fg-muted">후기를 불러오지 못했어요.</p>}
      {data && <ReviewSummaryView summary={data.summary} showList />}
    </section>
  );
}
