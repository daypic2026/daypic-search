"use client";

import type { Distribution, ReviewSummary } from "@/lib/reviews/stats";

type Mine = { expectation?: string; q7Answer?: string; picked?: string[] };

const SEG = ["bg-primary", "bg-primary/60", "bg-primary/25", "bg-danger/60"];
const SHORT: Record<string, string> = {
  "훨씬 기대 이상이었어요": "훨씬 이상",
  "기대 이상이었어요": "기대 이상",
  "기대만큼이었어요": "기대만큼",
  "기대보다 아쉬웠어요": "아쉬움",
  "꼭 다시 고를래요": "꼭",
  "아마 그럴 것 같아요": "아마",
  "잘 모르겠어요": "모름",
  "다른 곳을 고를 것 같아요": "다른 곳",
  "거의 똑같았어요": "거의 같음",
  "대체로 비슷했어요": "대체로",
  "조금 달랐어요": "조금 다름",
  "많이 달랐어요": "많이 다름",
};

function DistBar({ title, dist, mine }: { title: string; dist: Distribution; mine?: string }) {
  const total = dist.reduce((s, d) => s + d.count, 0);
  if (!total) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-[13px] text-fg-muted">
        <span className="font-semibold text-fg-default">{title}</span>
        <span>{total}명</span>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full bg-bg-subtle">
        {dist.map((d, i) =>
          d.count ? (
            <div
              key={d.label}
              className={`${SEG[i]} ${d.label === mine ? "ring-2 ring-inset ring-fg-default" : ""}`}
              style={{ width: `${(d.count / total) * 100}%` }}
            />
          ) : null,
        )}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-fg-muted">
        {dist.map((d, i) => (
          <span key={d.label} className={`flex items-center gap-1 ${d.label === mine ? "font-bold text-fg-default" : ""}`}>
            <span className={`h-2 w-2 rounded-sm ${SEG[i]}`} />
            {SHORT[d.label] ?? d.label} {d.count}명{d.label === mine ? " · 나" : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function Chips({ title, dist, tone, picked = [] }: { title: string; dist: Distribution; tone: "good" | "bad"; picked?: string[] }) {
  if (!dist.length) return null;
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold">{title}</span>
      <div className="flex flex-wrap gap-1.5">
        {dist.map((d) => {
          const on = picked.includes(d.label);
          const cls =
            tone === "good"
              ? on ? "bg-primary text-fg-on-primary" : "bg-primary-soft text-primary-active"
              : on ? "bg-danger text-fg-on-primary" : "bg-danger-soft text-danger";
          return (
            <span key={d.label} className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${cls}`}>
              {d.label} <span className="font-normal opacity-80">{d.count}명</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

export default function ReviewSummaryView({
  summary,
  mine,
  showList = false,
}: {
  summary: ReviewSummary;
  mine?: Mine;
  showList?: boolean;
}) {
  if (!summary.total) {
    return (
      <div className="rounded-card bg-bg-subtle px-5 py-6 text-center text-[14px] leading-6 text-fg-muted">
        아직 업체가 확인한 후기가 없어요.
        <br />
        확인된 후기가 모이면 여기에 그대로 보여드려요.
      </div>
    );
  }

  const badWithNone: Distribution = summary.noneCount
    ? [...summary.badTop, { label: "딱히 없었어요", count: summary.noneCount }]
    : summary.badTop;

  return (
    <div className="flex flex-col gap-5">
      <DistBar title="계약할 때 기대한 것과 비교하면" dist={summary.expectation} mine={mine?.expectation} />
      <DistBar title="다시 결혼한다면 같은 업체를" dist={summary.rechoose} mine={mine?.q7Answer} />
      <DistBar title="포트폴리오와 실제 결과물" dist={summary.portfolioMatch} mine={mine?.q7Answer} />
      <Chips title="좋았던 점으로 많이 고른 것" dist={summary.goodTop} tone="good" picked={mine?.picked} />
      <Chips title="아쉬웠던 점으로 많이 고른 것" dist={badWithNone} tone="bad" picked={mine?.picked} />

      {showList && summary.reviews.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-border-default pt-5">
          {summary.reviews.slice(0, 20).map((r) => (
            <article key={r.id} className="flex flex-col gap-2 rounded-card border border-border-default p-4">
              <div className="flex items-center justify-between gap-2 text-[12px] text-fg-muted">
                <span className="font-semibold text-fg-default">{r.writer}</span>
                <span>{r.period} · {r.products.join(", ")}</span>
              </div>
              <span className="self-start rounded-full bg-primary-soft px-2.5 py-1 text-[12px] font-semibold text-primary-active">{r.expectation}</span>
              <p className="text-[14px] leading-6">{r.summary}</p>
              {r.bad.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {r.bad.map((b) => (
                    <span key={b} className="rounded-full bg-danger-soft px-2 py-1 text-[11px] text-danger">{b}</span>
                  ))}
                </div>
              )}
              {r.reply && (
                <div className="rounded-button bg-bg-subtle p-3 text-[13px] leading-5">
                  <span className="font-semibold">업체 답글 </span>
                  {r.reply}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
