"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, Copy, HelpCircle } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import type { ReviewSummary } from "@/lib/reviews/stats";
import ReviewSummaryView from "@/app/components/reviews/ReviewSummaryView";
import { Card, Page, PageTitle, Pill, PrimaryButton, Section } from "../components/ui";

type QuoteDraft = {
  category?: string;
  categoryLabel?: string;
  vendorName?: string;
  quoteText?: string;
};

type PreferenceItem = {
  id: string;
  title: string;
  desc?: string;
  rank: number;
};

type QuotePreference = {
  category?: string;
  categoryLabel?: string;
  combination?: {
    id: string;
    title: string;
    desc: string;
  } | null;
  preferences?: PreferenceItem[];
};

type StandardField = {
  id: string;
  label: string;
  value: string;
  status: "confirmed" | "missing" | "check";
  note: string;
};

type OptionItem = {
  id: string;
  title: string;
  price: string;
  desc: string;
  risk?: "low" | "medium" | "high";
};

const fallbackPreferences: PreferenceItem[] = [
  { id: "price", title: "가격", rank: 1 },
  { id: "composition", title: "구성", rank: 2 },
  { id: "extra-cost", title: "추가비용 없음", rank: 3 },
  { id: "contract", title: "계약 조건", rank: 4 },
  { id: "trust", title: "신뢰도", rank: 5 },
];

const standardFields: StandardField[] = [
  {
    id: "base-price",
    label: "기본 견적",
    value: "95만원",
    status: "confirmed",
    note: "스냅 + 영상 기준으로 확인됨",
  },
  {
    id: "shooting-person",
    label: "촬영 인원",
    value: "1인",
    status: "confirmed",
    note: "메인 작가 1인 촬영 기준",
  },
  {
    id: "shooting-range",
    label: "촬영 범위",
    value: "신부대기실~원판",
    status: "confirmed",
    note: "기본 촬영 범위 확인됨",
  },
  {
    id: "raw",
    label: "원본 제공",
    value: "전체 제공",
    status: "confirmed",
    note: "원본 파일 제공 명시",
  },
  {
    id: "retouch",
    label: "보정본",
    value: "40장",
    status: "confirmed",
    note: "정밀 보정본 수량 확인됨",
  },
  {
    id: "album",
    label: "앨범",
    value: "별도",
    status: "check",
    note: "앨범 추가 시 별도 비용 발생",
  },
  {
    id: "delivery",
    label: "납품 일정",
    value: "원본 2~3주",
    status: "confirmed",
    note: "보정본은 셀렉 후 약 60일",
  },
  {
    id: "contract",
    label: "계약서",
    value: "있음",
    status: "confirmed",
    note: "계약서 작성 및 계약금 조건 명시",
  },
  {
    id: "refund",
    label: "환불 규정",
    value: "있음",
    status: "confirmed",
    note: "취소 시점별 위약금 기준 명시",
  },
  {
    id: "travel-fee",
    label: "출장비",
    value: "별도",
    status: "check",
    note: "지역별 출장비 추가 가능",
  },
  {
    id: "storage",
    label: "원본 보관",
    value: "3개월",
    status: "confirmed",
    note: "최종 납품 완료일 기준",
  },
  {
    id: "correction-range",
    label: "보정 범위",
    value: "확인 필요",
    status: "check",
    note: "피부, 체형, 색감 보정 범위 확인 필요",
  },
];

const optionItems: OptionItem[] = [
  {
    id: "main-photographer",
    title: "대표 지정",
    price: "+30만원",
    desc: "대표 작가 촬영을 원하는 경우 추가",
    risk: "medium",
  },
  {
    id: "two-person",
    title: "2인 촬영 전환",
    price: "+40만원",
    desc: "다양한 각도와 하객 스케치 보완",
    risk: "medium",
  },
  {
    id: "makeup-shop",
    title: "메이크업샵 촬영",
    price: "+20만원",
    desc: "식전 3시간 전부터 촬영 시작",
    risk: "low",
  },
  {
    id: "reception",
    title: "연회장 또는 폐백",
    price: "+10만원",
    desc: "기본 촬영 범위 외 추가 촬영",
    risk: "low",
  },
  {
    id: "parent-album",
    title: "부모님 앨범",
    price: "+15만원",
    desc: "1권당 추가 비용",
    risk: "medium",
  },
  {
    id: "travel-fee",
    title: "출장비",
    price: "+5~30만원",
    desc: "지역에 따라 추가 발생",
    risk: "high",
  },
];

export default function QuoteResultPage() {
  const [draft, setDraft] = useState<QuoteDraft | null>(null);
  const [preference, setPreference] = useState<QuotePreference | null>(null);

  useEffect(() => {
    const savedDraft = localStorage.getItem("quoteDraft");
    const savedPreference = localStorage.getItem("quotePreference");

    if (savedDraft) {
      try {
        setDraft(JSON.parse(savedDraft));
      } catch {
        setDraft(null);
      }
    }

    if (savedPreference) {
      try {
        setPreference(JSON.parse(savedPreference));
      } catch {
        setPreference(null);
      }
    }
  }, []);

  const categoryLabel =
    preference?.categoryLabel || draft?.categoryLabel || "견적";

  const vendorName = draft?.vendorName || "이 업체";

  const selectedPreferences =
    preference?.preferences && preference.preferences.length > 0
      ? preference.preferences
      : fallbackPreferences;

  const confirmedCount = standardFields.filter(
    (item) => item.status === "confirmed"
  ).length;

  const missingCount = standardFields.filter(
    (item) => item.status === "missing"
  ).length;

  const checkCount = standardFields.filter(
    (item) => item.status === "check"
  ).length;

  const totalCount = standardFields.length;
  const completeness = Math.round((confirmedCount / totalCount) * 100);

  const confirmedItems = standardFields.filter(
    (item) => item.status === "confirmed"
  );

  const checkItems = standardFields.filter((item) => item.status === "check");

  const missingItems = standardFields.filter(
    (item) => item.status === "missing"
  );

  const recommendation = useMemo(() => {
    return {
      level: "진행 검토 가능",
      desc: `${vendorName} 견적은 기본 구성과 계약 조건은 비교적 잘 정리되어 있어요. 다만 대표 지정, 2인 촬영, 앨범, 출장비 같은 옵션을 선택하면 실제 결제 금액이 크게 달라질 수 있어요.`,
      action:
        "기본 견적만 보고 결정하기보다, 필요한 옵션을 포함했을 때 최종 금액이 얼마인지 확인한 뒤 선택하는 것을 추천해요.",
    };
  }, [vendorName]);

  const questions = [
    "현재 견적에 출장비가 포함되어 있나요? 예식 지역 기준 최종 금액을 확인할 수 있을까요?",
    "대표 지정 또는 2인 촬영으로 변경하면 최종 견적은 얼마인가요?",
    "앨범 추가 시 페이지 수와 최종 비용은 어떻게 계산되나요?",
    "보정본의 보정 범위는 피부, 체형, 색감 중 어디까지 포함되나요?",
    "최종 견적과 포함 항목을 계약서에 모두 기재할 수 있나요?",
  ];

  return (
    <Page cta={<PrimaryButton href="/test/quote-box">견적함에 보관하기 <ArrowRight size={18} aria-hidden /></PrimaryButton>}>
      <PageTitle
        back="/test/quote-preference"
        eyebrow={`${categoryLabel} · ${vendorName}`}
        title={<>기본가는 괜찮지만,<br />옵션 포함 최종가를 봐야 해요</>}
        desc={recommendation.desc}
        right={<Link href="/test/quote-preference" className="text-[14px] font-semibold text-primary">기준 수정</Link>}
      />

      <div className="grid grid-cols-2 gap-3">
        <Card tone="subtle">
          <p className="text-[13px] text-fg-muted">기본 견적</p>
          <p className="mt-1 text-[24px] font-bold tracking-[-0.03em]">95만원</p>
          <p className="mt-1 text-[12px] text-fg-muted">현재 확인된 기본가</p>
        </Card>
        <Card tone="accent">
          <p className="text-[13px] text-primary-active">옵션 포함 예상</p>
          <p className="mt-1 whitespace-nowrap text-[20px] font-bold tracking-[-0.03em] text-primary-active">145~180만원</p>
          <p className="mt-1 text-[12px] text-fg-muted">대표·2인·앨범·출장비 포함 시</p>
        </Card>
      </div>

      <Section title="계약 전에 꼭 물어보세요" right={<Pill tone="warn">{checkItems.length + missingItems.length}개</Pill>}>
        <div className="flex flex-col gap-2">
          {[...checkItems, ...missingItems].map((item) => (
            <MissingRow key={item.id} item={item} />
          ))}
        </div>
        <Card tone="subtle" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <b className="text-[15px]">업체에 보낼 질문</b>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(questions.join("\n"))}
              className="flex items-center gap-1 text-[13px] font-semibold text-primary"
            >
              <Copy size={14} aria-hidden /> 전체 복사
            </button>
          </div>
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-[14px] leading-6">
            {questions.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ol>
        </Card>
      </Section>

      <Section title="견적서 완성도" right={<span className="text-[22px] font-bold text-primary">{completeness}%</span>}>
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
          <div className="h-full rounded-full bg-primary" style={{ width: `${completeness}%` }} />
        </div>
        <p className="text-[13px] text-fg-muted">
          표준 항목 {totalCount}개 중 확인됨 {confirmedCount} · 확인 필요 {checkCount} · 미확인 {missingCount}
        </p>
        <div className="overflow-hidden rounded-card ring-1 ring-border-default">
          {standardFields
            .filter((item) => item.status !== "missing")
            .map((item) => (
              <div key={item.id} className="grid grid-cols-[88px_1fr] gap-3 border-b border-border-default px-4 py-3 last:border-b-0">
                <span className="text-[13px] text-fg-muted">{item.label}</span>
                <span className="flex flex-col">
                  <span className="text-[14px] font-semibold">{item.value}</span>
                  {item.note && <span className="text-[12px] text-fg-muted">{item.note}</span>}
                </span>
              </div>
            ))}
        </div>
      </Section>

      <Section title="최종 금액을 바꾸는 옵션">
        <div className="flex flex-col gap-2">
          {optionItems.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3 rounded-card bg-bg-subtle p-4">
              <span className="flex flex-col gap-1">
                <span className="text-[15px] font-semibold">{item.title}</span>
                <span className="text-[13px] text-fg-muted">{item.desc}</span>
                <span className="mt-1">
                  <Pill tone={item.risk === "high" ? "danger" : item.risk === "medium" ? "warn" : "success"}>
                    {item.risk === "high" ? "금액 변동 큼" : item.risk === "medium" ? "선택 주의" : "부담 낮음"}
                  </Pill>
                </span>
              </span>
              <span className="flex-none text-[15px] font-bold text-primary">{item.price}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="AI 해석">
        <div className="overflow-hidden rounded-card ring-1 ring-border-default">
          {[
            ["기본가", "명확함", "기본 견적과 주요 제공 항목이 비교적 잘 정리되어 있어요.", true],
            ["옵션", "주의", "대표 지정, 2인 촬영, 앨범, 출장비에 따라 최종가가 달라져요.", false],
            ["계약 규정", "확인됨", "계약금, 잔금일, 취소 시점별 위약금 기준이 명시되어 있어요.", true],
            ["최종 비용", "확인 필요", "내가 선택할 옵션을 포함한 최종 견적을 다시 받아야 해요.", false],
          ].map(([t, v, d, ok]) => (
            <div key={String(t)} className="flex flex-col gap-1 border-b border-border-default px-4 py-3 last:border-b-0">
              <span className="flex items-center gap-2">
                <b className="text-[15px]">{t}</b>
                <Pill tone={ok ? "success" : "warn"}>{v}</Pill>
              </span>
              <span className="text-[13px] leading-5 text-fg-muted">{d}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="내 선택 기준">
        {preference?.combination && (
          <p className="text-[14px] text-fg-muted">
            <b className="text-fg-default">{preference.combination.title}</b> · {preference.combination.desc}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {selectedPreferences.map((item) => (
            <Pill key={`${item.id}-${item.rank}`}>
              {item.rank}순위 · {item.title}
            </Pill>
          ))}
        </div>
        <Card tone="subtle">
          <b className="text-[14px] text-primary">{recommendation.level}</b>
          <p className="mt-1 text-[14px] leading-6">{recommendation.action}</p>
        </Card>
      </Section>

      {draft?.vendorName && draft.vendorName !== "업체명 미정" && <VendorReviews vendor={draft.vendorName} />}
    </Page>
  );
}

function MissingRow({ item }: { item: StandardField }) {
  const missing = item.status === "missing";
  return (
    <div className={`flex items-start gap-3 rounded-card p-4 ${missing ? "bg-danger-soft" : "bg-warning-soft"}`}>
      <span className={`mt-0.5 ${missing ? "text-danger" : "text-warning"}`}>
        {missing ? <HelpCircle size={18} aria-hidden /> : <AlertTriangle size={18} aria-hidden />}
      </span>
      <span className="flex flex-col gap-0.5">
        <b className="text-[15px]">{item.label}</b>
        <span className="text-[14px] text-fg-default">{item.value}</span>
        {item.note && <span className="text-[13px] text-fg-muted">{item.note}</span>}
      </span>
    </div>
  );
}

/** 견적의 업체 이름으로 계약 고객 후기를 함께 보여준다 */
function VendorReviews({ vendor }: { vendor: string }) {
  const { data } = useQuery({
    queryKey: ["reviews", "summary-vendor", vendor],
    queryFn: () => apiFetch<{ ok: boolean; summary: ReviewSummary }>("/api/reviews/summary", { query: { vendor } }),
  });
  return (
    <Section title={`${vendor} 계약 고객 후기`}>
      {data ? <ReviewSummaryView summary={data.summary} /> : <div className="h-20 animate-pulse rounded-card bg-bg-subtle" />}
    </Section>
  );
}
