"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, PenLine, Search } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { PRODUCTS } from "@/lib/reviews/constants";
import type { VendorCard } from "@/app/api/reviews/vendors/route";
import { Card, Page, PageTitle, Pill } from "../components/ui";

type Res = { ok: boolean; vendors: VendorCard[]; totalReviews: number };

export default function ReviewsPage() {
  const [q, setQ] = useState("");
  const [product, setProduct] = useState("");
  const { data, isLoading, isError } = useQuery({
    queryKey: ["reviews", "vendors", q.trim(), product],
    queryFn: () => apiFetch<Res>("/api/reviews/vendors", { query: { q: q.trim() || undefined, product: product || undefined } }),
  });

  return (
    <Page>
      <PageTitle
        eyebrow="후기"
        title="계약한 고객들의 진짜 후기"
        desc={data?.totalReviews ? `업체가 계약을 확인한 후기 ${data.totalReviews}개 · 아쉬운 점도 그대로 보여드려요` : "업체가 계약을 확인한 후기만 보여드려요. 아쉬운 점도 그대로."}
      />

      <Link href="/test/review" className="block">
        <Card tone="accent" className="flex items-center gap-4">
          <PenLine size={26} className="flex-none text-primary" aria-hidden />
          <span className="flex flex-1 flex-col">
            <b className="text-[16px]">결혼식을 마치셨나요?</b>
            <span className="text-[14px] text-fg-muted">1분 후기 남기기</span>
          </span>
          <ChevronRight size={20} className="text-primary" aria-hidden />
        </Card>
      </Link>

      <div className="flex flex-col gap-3">
        <label className="flex h-[52px] items-center gap-2 rounded-button bg-bg-subtle px-4">
          <Search size={18} className="text-fg-subtle" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="업체 이름으로 찾기" aria-label="업체 검색" className="h-full flex-1 bg-transparent text-[16px] outline-none placeholder:text-fg-subtle" />
        </label>
        <div className="flex flex-wrap gap-2">
          {["", ...PRODUCTS].map((p) => (
            <button
              key={p || "all"}
              type="button"
              onClick={() => setProduct(p)}
              aria-pressed={product === p}
              className={`rounded-full px-3.5 py-2 text-[14px] ${product === p ? "bg-fg-default font-semibold text-fg-on-primary" : "bg-bg-subtle text-fg-muted"}`}
            >
              {p || "전체"}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-card bg-bg-subtle" />)}
        </div>
      )}
      {isError && <p className="text-[14px] text-fg-muted">후기를 불러오지 못했어요. 잠시 후 다시 시도해주세요.</p>}

      {data && data.vendors.length === 0 && (
        <Card tone="subtle" className="text-center">
          <p className="text-[15px] font-semibold">{q || product ? "조건에 맞는 업체 후기가 아직 없어요" : "후기를 모으고 있어요"}</p>
          <p className="mt-1 text-[14px] leading-6 text-fg-muted">업체가 계약을 확인한 후기만 올라와요.<br />첫 후기를 남겨주시면 다음 신부님께 큰 도움이 돼요.</p>
        </Card>
      )}

      {data && data.vendors.length > 0 && (
        <div className="flex flex-col gap-2">
          {data.vendors.map((v) => (
            <Link key={v.vendor} href={`/test/reviews/${encodeURIComponent(v.vendor)}`} className="flex flex-col gap-2 rounded-card bg-bg-base p-4 ring-1 ring-border-default active:bg-bg-subtle">
              <div className="flex items-center justify-between gap-3">
                <b className="truncate text-[17px]">{v.vendor}</b>
                <span className="flex flex-none items-center gap-1 text-[13px] text-fg-muted">
                  후기 {v.total}
                  <ChevronRight size={16} aria-hidden />
                </span>
              </div>
              <div className="flex h-2 overflow-hidden rounded-full bg-bg-subtle" aria-label={`기대 이상 ${v.aboveRate}%`}>
                <div className="bg-primary" style={{ width: `${v.aboveRate}%` }} />
              </div>
              <span className="text-[13px]">
                기대 이상 <b>{v.aboveRate}%</b> <span className="text-fg-muted">({v.total}명 중)</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {v.goodTop && <Pill>좋았던 점 · {v.goodTop}</Pill>}
                {v.badTop && <Pill tone="danger">아쉬운 점 · {v.badTop}</Pill>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </Page>
  );
}
