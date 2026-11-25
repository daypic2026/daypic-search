"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, ShieldCheck } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { NEG_EXPECTATION } from "@/lib/reviews/constants";
import type { Database } from "@/lib/database.types";

type Row = Omit<Database["public"]["Tables"]["reviews"]["Row"], "ip_hash">;
type MineResponse = { ok: boolean; artist: { id: string; name: string }; reviews: Row[] };

const TABS = [
  { key: "pending", label: "확인 대기" },
  { key: "verified", label: "공개됨" },
  { key: "rejected", label: "계약 없음" },
] as const;

export default function ArtistReviewsPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pending");
  const [replyFor, setReplyFor] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.reviews.mine(),
    queryFn: () => apiFetch<MineResponse>("/api/me/reviews"),
  });

  const act = useMutation({
    mutationFn: (v: { id: string; action: "verify" | "reject" | "reply"; reply?: string }) =>
      apiFetch(`/api/me/reviews/${v.id}`, { method: "PATCH", body: { action: v.action, reply: v.reply } }),
    onSuccess: () => {
      setReplyFor(null);
      setReply("");
      qc.invalidateQueries({ queryKey: queryKeys.reviews.mine() });
    },
  });

  if (isLoading) return <main className="min-h-screen bg-bg-subtle" />;

  if (error instanceof ApiError && error.status === 401) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-bg-subtle px-5 text-center">
        <p className="text-[16px]">작가 계정으로 로그인하면 후기를 관리할 수 있어요.</p>
        <Link href="/login" className="rounded-button bg-primary px-5 py-3 font-bold text-fg-on-primary">로그인</Link>
      </main>
    );
  }

  const artist = data?.artist;
  const reviews = data?.reviews ?? [];
  const link =
    artist && typeof window !== "undefined"
      ? `${window.location.origin}/test/review?a=${encodeURIComponent(artist.id)}&v=${encodeURIComponent(artist.name)}`
      : "";
  const list = reviews.filter((r) => r.status === tab);
  const count = (k: string) => reviews.filter((r) => r.status === k).length;

  return (
    <main className="min-h-screen bg-bg-subtle pb-32 text-fg-default">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-5 pt-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-bold">후기 관리</h1>
          <p className="text-[14px] text-fg-muted">고객이 남긴 후기를 계약 명단과 맞춰 확인해주세요. 확인한 후기만 공개돼요.</p>
        </div>

        <section className="flex flex-col gap-3 rounded-card bg-bg-base p-5 shadow-card">
          <b className="text-[15px]">고객에게 보낼 후기 링크</b>
          <div className="flex gap-2">
            <input readOnly value={link} aria-label="후기 링크" className="h-11 min-w-0 flex-1 rounded-button border border-border-default bg-bg-subtle px-3 text-[13px] text-fg-muted" />
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true))}
              className="flex h-11 items-center gap-1.5 rounded-button bg-primary px-4 text-[14px] font-bold text-fg-on-primary"
            >
              <Copy size={16} aria-hidden />
              {copied ? "복사됨" : "복사"}
            </button>
          </div>
          <p className="text-[12px] text-fg-muted">결혼한 지 1년이 지난 고객에게 보내도 괜찮아요. 시기에 맞춰 질문이 바뀌어요.</p>
        </section>

        <div className="flex gap-2" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-2 text-[14px] font-semibold ${tab === t.key ? "bg-fg-default text-fg-on-primary" : "bg-bg-base text-fg-muted"}`}
            >
              {t.label} {count(t.key)}
            </button>
          ))}
        </div>

        {list.length === 0 && (
          <div className="rounded-card bg-bg-base px-5 py-10 text-center text-[14px] text-fg-muted">
            {tab === "pending" ? "확인할 후기가 없어요. 위 링크를 고객에게 보내보세요." : "아직 없어요."}
          </div>
        )}

        {list.map((r) => {
          const neg = r.expectation === NEG_EXPECTATION;
          return (
            <article key={r.id} className="flex flex-col gap-3 rounded-card bg-bg-base p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[15px] font-bold">
                  {r.contractor_name} <span className="font-normal text-fg-muted">{r.contractor_role} · {r.contractor_phone}</span>
                </span>
                <span className="text-[12px] text-fg-muted">{r.wedding_period} · {r.products.join(", ")}</span>
              </div>
              <span className={`self-start rounded-full px-3 py-1 text-[12px] font-semibold ${neg ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary-active"}`}>{r.expectation}</span>
              <p className="text-[14px] leading-6">{r.summary}</p>
              <p className="text-[12px] text-fg-muted">{r.q7_answer}</p>
              {r.vendor_reply && (
                <div className="rounded-button bg-bg-subtle p-3 text-[13px]"><b>내 답글</b> {r.vendor_reply}</div>
              )}

              {replyFor === r.id ? (
                <div className="flex flex-col gap-2">
                  <textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} aria-label="답글" className="rounded-button border border-border-default p-3 text-[14px]" placeholder="고객에게 남길 답글" />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => act.mutate({ id: r.id, action: "reply", reply })} className="h-10 rounded-button bg-primary px-4 text-[14px] font-bold text-fg-on-primary">답글 등록</button>
                    <button type="button" onClick={() => setReplyFor(null)} className="h-10 rounded-button px-4 text-[14px] text-fg-muted">취소</button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {r.status === "pending" && (
                    <>
                      <button type="button" onClick={() => act.mutate({ id: r.id, action: "verify" })} className="flex h-10 items-center gap-1.5 rounded-button bg-primary px-4 text-[14px] font-bold text-fg-on-primary">
                        <ShieldCheck size={16} aria-hidden /> 계약 고객이 맞아요
                      </button>
                      <button type="button" onClick={() => act.mutate({ id: r.id, action: "reject" })} className="h-10 rounded-button border border-border-default px-4 text-[14px]">계약 명단에 없어요</button>
                    </>
                  )}
                  <button type="button" onClick={() => { setReplyFor(r.id); setReply(r.vendor_reply ?? ""); }} className="h-10 rounded-button border border-border-default px-4 text-[14px]">
                    {r.vendor_reply ? "답글 고치기" : "답글 달기"}
                  </button>
                </div>
              )}
            </article>
          );
        })}

        {act.error && <p role="alert" className="text-[14px] text-danger">처리하지 못했어요. 다시 시도해주세요.</p>}
        <p className="text-center text-[12px] text-fg-muted">후기 내용은 업체가 고치거나 지울 수 없어요. 답글로 설명해주세요.</p>
      </div>
    </main>
  );
}
