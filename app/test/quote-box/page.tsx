"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Card, Page, PageTitle, Pill, PrimaryButton, SecondaryButton, Section } from "../components/ui";

type QuoteStatus = "favorite" | "review" | "rejected";
type DetailTab = "summary" | "table" | "raw";
type ViewMode = "folders" | "category" | "detail";

type CategoryItem = {
  id: string;
  label: string;
  icon: string;
  description: string;
};

type QuoteItem = {
  id: string;
  category: string;
  categoryLabel: string;
  vendorName: string;
  price: string;
  expectedPrice: string;
  originalCount: string;
  retouchedCount: string;
  missingCount: number;
  rating: number;
  status: QuoteStatus;
  summary: string[];
  missingItems: string[];
  rawText: string;
  table: { label: string; value: string; memo: string }[];
};

const categories: CategoryItem[] = [
  { id: "wedding-snap", label: "본식스냅", icon: "📸", description: "스냅 견적 비교" },
  { id: "wedding-video", label: "본식영상", icon: "🎥", description: "영상 견적 비교" },
  { id: "iphone-snap", label: "아이폰스냅", icon: "📱", description: "아이폰스냅 비교" },
  { id: "weddinghall", label: "웨딩홀", icon: "🏛️", description: "홀 견적 비교" },
  { id: "dress", label: "드레스", icon: "👗", description: "드레스샵 비교" },
  { id: "hairmakeup", label: "헤어메이크업", icon: "💄", description: "헤메 견적 비교" },
  { id: "bouquet", label: "부케", icon: "💐", description: "부케 견적 비교" },
  { id: "mc", label: "사회자", icon: "🎤", description: "사회자 견적 비교" },
  { id: "invitation", label: "청첩장", icon: "💌", description: "청첩장 비교" },
  { id: "travel", label: "신혼여행", icon: "✈️", description: "여행 견적 비교" },
  { id: "interior", label: "인테리어", icon: "🛋️", description: "신혼집 견적 비교" },
];

const quotes: QuoteItem[] = [
  {
    id: "q1",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "위브스냅",
    price: "95만원",
    expectedPrice: "145~180만원",
    originalCount: "2,000장",
    retouchedCount: "40장",
    missingCount: 2,
    rating: 4.8,
    status: "favorite",
    summary: ["원본 전체 제공", "보정본 40장", "앨범 별도", "출장비 확인 필요"],
    missingItems: ["계약서 작성 여부", "원본 보관 기간"],
    rawText: "위브스냅 본식스냅 95만원\n원본 2,000장\n보정본 40장\n앨범 별도\n출장비 별도",
    table: [
      { label: "기본 견적", value: "95만원", memo: "스냅 기준" },
      { label: "원본", value: "2,000장", memo: "전체 제공" },
      { label: "보정본", value: "40장", memo: "정밀 보정" },
      { label: "앨범", value: "별도", memo: "추가 비용 가능" },
    ],
  },
  {
    id: "q2",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "모먼트스냅",
    price: "105만원",
    expectedPrice: "130~160만원",
    originalCount: "2,000장",
    retouchedCount: "50장",
    missingCount: 1,
    rating: 4.6,
    status: "favorite",
    summary: ["보정본 50장", "원본 2,000장", "앨범 포함 여부 확인 필요"],
    missingItems: ["앨범 포함 여부"],
    rawText: "모먼트스냅 105만원\n원본 2,000장\n보정본 50장",
    table: [
      { label: "기본 견적", value: "105만원", memo: "기본 구성" },
      { label: "원본", value: "2,000장", memo: "전체 제공" },
      { label: "보정본", value: "50장", memo: "수량 우수" },
      { label: "앨범", value: "확인 필요", memo: "문의 필요" },
    ],
  },
  {
    id: "q3",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "브릭스냅",
    price: "110만원",
    expectedPrice: "150~190만원",
    originalCount: "1,800장",
    retouchedCount: "40장",
    missingCount: 2,
    rating: 4.5,
    status: "favorite",
    summary: ["감성 결과물 강점", "대표 지정 비용 확인 필요"],
    missingItems: ["대표 지정 비용", "출장비"],
    rawText: "브릭스냅 110만원\n원본 1,800장\n보정본 40장",
    table: [
      { label: "기본 견적", value: "110만원", memo: "높은 편" },
      { label: "원본", value: "1,800장", memo: "평균 수준" },
      { label: "보정본", value: "40장", memo: "확인됨" },
      { label: "대표 지정", value: "확인 필요", memo: "추가비 가능" },
    ],
  },
  {
    id: "q4",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "스냅바이유",
    price: "90만원",
    expectedPrice: "120~150만원",
    originalCount: "2,000장",
    retouchedCount: "40장",
    missingCount: 3,
    rating: 4.3,
    status: "review",
    summary: ["가격 경쟁력 있음", "계약 조건 확인 필요"],
    missingItems: ["계약서", "환불 규정", "촬영 작가 공개 여부"],
    rawText: "스냅바이유 90만원\n원본 2,000장\n보정본 40장",
    table: [
      { label: "기본 견적", value: "90만원", memo: "가성비 우수" },
      { label: "원본", value: "2,000장", memo: "확인됨" },
      { label: "보정본", value: "40장", memo: "확인됨" },
      { label: "계약서", value: "확인 필요", memo: "중요" },
    ],
  },
  {
    id: "q5",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "그날의온도",
    price: "88만원",
    expectedPrice: "120~155만원",
    originalCount: "1,500장",
    retouchedCount: "30장",
    missingCount: 4,
    rating: 4.2,
    status: "review",
    summary: ["가격은 낮음", "미확인 항목이 많음"],
    missingItems: ["앨범", "출장비", "계약서", "환불 규정"],
    rawText: "그날의온도 88만원\n원본 1,500장\n보정본 30장",
    table: [
      { label: "기본 견적", value: "88만원", memo: "저렴한 편" },
      { label: "원본", value: "1,500장", memo: "적은 편" },
      { label: "보정본", value: "30장", memo: "적은 편" },
      { label: "확인 필요", value: "4건", memo: "주의" },
    ],
  },
  {
    id: "q6",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "필름은유",
    price: "115만원",
    expectedPrice: "150~200만원",
    originalCount: "2,000장",
    retouchedCount: "50장",
    missingCount: 2,
    rating: 4.4,
    status: "review",
    summary: ["보정본 수량 좋음", "최종가 확인 필요"],
    missingItems: ["추가 옵션 비용", "출장비"],
    rawText: "필름은유 115만원\n원본 2,000장\n보정본 50장",
    table: [
      { label: "기본 견적", value: "115만원", memo: "높은 편" },
      { label: "원본", value: "2,000장", memo: "확인됨" },
      { label: "보정본", value: "50장", memo: "수량 우수" },
      { label: "출장비", value: "확인 필요", memo: "지역별 상이" },
    ],
  },
  {
    id: "q7",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "기억의순간",
    price: "100만원",
    expectedPrice: "135~170만원",
    originalCount: "1,800장",
    retouchedCount: "40장",
    missingCount: 3,
    rating: 4.1,
    status: "review",
    summary: ["무난한 구성", "세부 조건 확인 필요"],
    missingItems: ["앨범", "작가 공개", "원본 보관"],
    rawText: "기억의순간 100만원\n원본 1,800장\n보정본 40장",
    table: [
      { label: "기본 견적", value: "100만원", memo: "평균 수준" },
      { label: "원본", value: "1,800장", memo: "확인됨" },
      { label: "보정본", value: "40장", memo: "확인됨" },
      { label: "원본 보관", value: "확인 필요", memo: "중요" },
    ],
  },
  {
    id: "q8",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "스냅하우스",
    price: "120만원",
    expectedPrice: "160~210만원",
    originalCount: "2,000장",
    retouchedCount: "40장",
    missingCount: 5,
    rating: 3.8,
    status: "rejected",
    summary: ["가격 높음", "미확인 항목 많음"],
    missingItems: ["앨범", "출장비", "계약서", "환불", "작가 공개"],
    rawText: "스냅하우스 120만원\n원본 2,000장\n보정본 40장",
    table: [
      { label: "기본 견적", value: "120만원", memo: "높은 편" },
      { label: "원본", value: "2,000장", memo: "확인됨" },
      { label: "보정본", value: "40장", memo: "확인됨" },
      { label: "계약 조건", value: "확인 필요", memo: "중요" },
    ],
  },
  {
    id: "q9",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "해피데이스냅",
    price: "85만원",
    expectedPrice: "130~175만원",
    originalCount: "1,500장",
    retouchedCount: "30장",
    missingCount: 6,
    rating: 3.5,
    status: "rejected",
    summary: ["최저가", "확인 필요 항목 많음"],
    missingItems: ["계약서", "환불", "앨범", "출장비", "작가 공개", "납품일"],
    rawText: "해피데이스냅 85만원\n원본 1,500장\n보정본 30장",
    table: [
      { label: "기본 견적", value: "85만원", memo: "최저가" },
      { label: "원본", value: "1,500장", memo: "적은 편" },
      { label: "보정본", value: "30장", memo: "적은 편" },
      { label: "확인 필요", value: "6건", memo: "주의" },
    ],
  },
  {
    id: "q10",
    category: "wedding-snap",
    categoryLabel: "본식스냅",
    vendorName: "스튜디오A",
    price: "130만원",
    expectedPrice: "170~230만원",
    originalCount: "2,000장",
    retouchedCount: "40장",
    missingCount: 5,
    rating: 3.7,
    status: "rejected",
    summary: ["가격대 높음", "추가 확인 필요"],
    missingItems: ["앨범", "출장비", "계약서", "환불", "원본 보관"],
    rawText: "스튜디오A 130만원\n원본 2,000장\n보정본 40장",
    table: [
      { label: "기본 견적", value: "130만원", memo: "높은 편" },
      { label: "원본", value: "2,000장", memo: "확인됨" },
      { label: "보정본", value: "40장", memo: "확인됨" },
      { label: "예상 최종가", value: "170~230만원", memo: "옵션 포함 시" },
    ],
  },
  {
    id: "v1",
    category: "wedding-video",
    categoryLabel: "본식영상",
    vendorName: "무드필름",
    price: "80만원",
    expectedPrice: "100~130만원",
    originalCount: "-",
    retouchedCount: "-",
    missingCount: 2,
    rating: 4.2,
    status: "review",
    summary: ["본식영상 1인 촬영", "하이라이트 영상 제공"],
    missingItems: ["원본 영상 제공 여부", "납품 기간"],
    rawText: "무드필름 본식영상 80만원\n하이라이트 영상 제공",
    table: [{ label: "기본 견적", value: "80만원", memo: "영상 기준" }],
  },
];

const statusInfo: Record<QuoteStatus, { label: string; icon: string; desc: string }> = {
  favorite: { label: "관심업체", icon: "⭐", desc: "최종 후보" },
  review: { label: "검토중", icon: "🔎", desc: "비교 필요" },
  rejected: { label: "제외", icon: "✕", desc: "조건 제외" },
};

export default function QuoteBoxPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("folders");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeQuoteId, setActiveQuoteId] = useState<string>("q1");
  const [activeTab, setActiveTab] = useState<DetailTab>("summary");

  const selectedQuotes = useMemo(() => {
    if (!selectedCategory) return [];
    return quotes.filter((quote) => quote.category === selectedCategory);
  }, [selectedCategory]);

  const selectedCategoryInfo = categories.find((item) => item.id === selectedCategory);

  const activeQuote = selectedQuotes.find((quote) => quote.id === activeQuoteId);

  const grouped = useMemo(() => {
    return {
      favorite: selectedQuotes.filter((quote) => quote.status === "favorite"),
      review: selectedQuotes.filter((quote) => quote.status === "review"),
      rejected: selectedQuotes.filter((quote) => quote.status === "rejected"),
    };
  }, [selectedQuotes]);

  const openCategory = (categoryId: string) => {
    const firstQuote = quotes.find((quote) => quote.category === categoryId);
    setSelectedCategory(categoryId);
    setActiveQuoteId(firstQuote?.id || "");
    setActiveTab("summary");
    setViewMode("category");
  };

  const openDetail = (quoteId: string) => {
    setActiveQuoteId(quoteId);
    setActiveTab("summary");
    setViewMode("detail");
  };

  if (viewMode === "detail" && activeQuote && selectedCategoryInfo) {
    return <QuoteDetail quote={activeQuote} activeTab={activeTab} onTabChange={setActiveTab} onBack={() => setViewMode("category")} />;
  }

  if (viewMode === "category" && selectedCategoryInfo) {
    return (
      <CategoryList
        categoryInfo={selectedCategoryInfo}
        selectedQuotes={selectedQuotes}
        grouped={grouped}
        onBack={() => {
          setSelectedCategory(null);
          setViewMode("folders");
        }}
        onOpenDetail={openDetail}
      />
    );
  }

  return <FolderHome onOpenCategory={openCategory} />;
}

function FolderHome({ onOpenCategory }: { onOpenCategory: (id: string) => void }) {
  const withQuotes = categories.filter((c) => quotes.some((q) => q.category === c.id));
  const empty = categories.filter((c) => !quotes.some((q) => q.category === c.id));
  return (
    <Page>
      <PageTitle
        eyebrow="견적함"
        title="받은 견적을 업종별로 모아요"
        right={<Link href="/test/quote-add" className="flex items-center gap-1 text-[14px] font-semibold text-primary"><Plus size={16} aria-hidden /> 견적 추가</Link>}
      />

      <Section title="정리 중인 견적">
        <div className="flex flex-col gap-2">
          {withQuotes.map((category) => {
            const list = quotes.filter((q) => q.category === category.id);
            const favoriteCount = list.filter((q) => q.status === "favorite").length;
            const missingCount = list.reduce((sum, q) => sum + q.missingCount, 0);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onOpenCategory(category.id)}
                className="flex items-center gap-4 rounded-card bg-bg-base p-4 text-left ring-1 ring-border-default active:scale-[0.99]"
              >
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-button bg-primary-soft text-[22px]">{category.icon}</span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="text-[16px]">{category.label}</b>
                  <span className="text-[13px] text-fg-muted">관심 {favoriteCount} · 확인 필요 {missingCount}건</span>
                </span>
                <span className="text-[18px] font-bold text-primary">{list.length}</span>
                <ChevronRight size={18} className="text-fg-subtle" aria-hidden />
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="아직 비어 있는 업종">
        <div className="grid grid-cols-3 gap-2">
          {empty.map((category) => (
            <Link key={category.id} href="/test/quote-add" className="flex flex-col items-center gap-1 rounded-card bg-bg-subtle py-4 text-[13px] text-fg-muted">
              <span className="text-[20px]">{category.icon}</span>
              {category.label}
            </Link>
          ))}
        </div>
      </Section>
    </Page>
  );
}

function CategoryList({
  categoryInfo,
  selectedQuotes,
  grouped,
  onBack,
  onOpenDetail,
}: {
  categoryInfo: CategoryItem;
  selectedQuotes: QuoteItem[];
  grouped: Record<QuoteStatus, QuoteItem[]>;
  onBack: () => void;
  onOpenDetail: (id: string) => void;
}) {
  return (
    <Page cta={<PrimaryButton href="/test/quote-compare">관심 업체 비교하기 <ArrowRight size={18} aria-hidden /></PrimaryButton>}>
      <section className="flex flex-col gap-2">
        <button type="button" onClick={onBack} aria-label="견적함으로" className="-ml-2 flex h-9 w-9 items-center justify-center">
          <ChevronLeft size={24} aria-hidden />
        </button>
        <h1 className="text-[26px] font-bold">{categoryInfo.label} 견적 {selectedQuotes.length}개</h1>
      </section>

      {(["favorite", "review", "rejected"] as QuoteStatus[]).map((status) =>
        grouped[status].length ? (
          <Section key={status} title={<>{statusInfo[status].label} <span className="text-primary">{grouped[status].length}</span></>}>
            <div className="flex flex-col gap-2">
              {grouped[status].map((quote) => (
                <button
                  key={quote.id}
                  type="button"
                  onClick={() => onOpenDetail(quote.id)}
                  className={`flex items-center justify-between gap-3 rounded-card p-4 text-left ring-1 ring-border-default active:scale-[0.99] ${status === "rejected" ? "bg-bg-subtle opacity-70" : "bg-bg-base"}`}
                >
                  <span className="flex min-w-0 flex-col gap-1.5">
                    <b className="truncate text-[16px]">{quote.vendorName}</b>
                    <span className="flex flex-wrap gap-1.5">
                      <Pill tone="muted">원본 {quote.originalCount}</Pill>
                      <Pill tone="muted">보정 {quote.retouchedCount}</Pill>
                      {quote.missingCount > 0 && <Pill tone="warn">확인 필요 {quote.missingCount}</Pill>}
                    </span>
                  </span>
                  <span className="flex flex-none items-center gap-1 text-[16px] font-bold">
                    {quote.price}
                    <ChevronRight size={18} className="text-fg-subtle" aria-hidden />
                  </span>
                </button>
              ))}
            </div>
          </Section>
        ) : null,
      )}

      <SecondaryButton href="/test/quote-add"><Plus size={16} aria-hidden /> 이 업종에 견적 추가</SecondaryButton>
    </Page>
  );
}

function QuoteDetail({
  quote,
  activeTab,
  onTabChange,
  onBack,
}: {
  quote: QuoteItem;
  activeTab: DetailTab;
  onTabChange: (tab: DetailTab) => void;
  onBack: () => void;
}) {
  const tabs: [DetailTab, string][] = [["summary", "요약"], ["table", "견적표"], ["raw", "원문"]];
  return (
    <Page cta={<PrimaryButton href="/test/quote-preference">이 견적 분석 보기 <ArrowRight size={18} aria-hidden /></PrimaryButton>}>
      <section className="flex flex-col gap-2">
        <button type="button" onClick={onBack} aria-label="목록으로" className="-ml-2 flex h-9 w-9 items-center justify-center">
          <ChevronLeft size={24} aria-hidden />
        </button>
        <span className="text-[13px] font-semibold text-primary">{quote.categoryLabel}</span>
        <h1 className="text-[26px] font-bold">{quote.vendorName}</h1>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <Card tone="subtle">
          <p className="text-[13px] text-fg-muted">기본 견적</p>
          <p className="mt-1 text-[24px] font-bold">{quote.price}</p>
        </Card>
        <Card tone="accent">
          <p className="text-[13px] text-primary-active">예상 최종가</p>
          <p className="mt-1 text-[22px] font-bold text-primary-active">{quote.expectedPrice}</p>
        </Card>
      </div>

      <div className="flex gap-1 rounded-button bg-bg-subtle p-1" role="tablist">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeTab === key}
            onClick={() => onTabChange(key)}
            className={`h-10 flex-1 rounded-button text-[14px] font-semibold ${activeTab === key ? "bg-bg-base text-fg-default shadow-card" : "text-fg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "summary" && (
        <div className="flex flex-col gap-3">
          <Card>
            <b className="text-[15px]">핵심 요약</b>
            <ul className="mt-3 flex flex-col gap-2">
              {quote.summary.map((item) => (
                <li key={item} className="flex gap-2 text-[14px]">
                  <CheckCircle2 size={17} className="mt-0.5 flex-none text-primary" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </Card>
          {quote.missingItems.length > 0 && (
            <Card tone="warn">
              <b className="text-[15px] text-warning">확인 필요 {quote.missingCount}건</b>
              <ul className="mt-3 flex flex-col gap-2">
                {quote.missingItems.map((item) => (
                  <li key={item} className="flex gap-2 text-[14px]">
                    <AlertTriangle size={16} className="mt-0.5 flex-none text-warning" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {activeTab === "table" && (
        <div className="overflow-hidden rounded-card ring-1 ring-border-default">
          {quote.table.map((row) => (
            <div key={row.label} className="grid grid-cols-[88px_1fr] gap-3 border-b border-border-default px-4 py-3 last:border-b-0">
              <span className="text-[13px] text-fg-muted">{row.label}</span>
              <span className="flex flex-col">
                <span className="text-[14px] font-semibold">{row.value}</span>
                <span className="text-[12px] text-fg-muted">{row.memo}</span>
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "raw" && (
        <pre className="whitespace-pre-wrap rounded-card bg-bg-subtle p-5 font-sans text-[14px] leading-7 text-fg-default">{quote.rawText}</pre>
      )}
    </Page>
  );
}
