"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Camera, Flower2, Mail, Mic, Plane, Shirt, Sofa, Sparkles, Video } from "lucide-react";
import { Page, PageTitle, PrimaryButton, Section } from "../components/ui";

const categories = [
  { id: "wedding-snap", icon: Camera, title: "본식스냅" },
  { id: "wedding-video", icon: Video, title: "본식영상" },
  { id: "wedding-hall", icon: Building2, title: "웨딩홀" },
  { id: "dress", icon: Shirt, title: "드레스" },
  { id: "hairmakeup", icon: Sparkles, title: "헤어메이크업" },
  { id: "mc", icon: Mic, title: "사회자" },
  { id: "bouquet", icon: Flower2, title: "부케" },
  { id: "invitation", icon: Mail, title: "청첩장" },
  { id: "interior", icon: Sofa, title: "인테리어" },
  { id: "travel", icon: Plane, title: "여행" },
];

const inputCls =
  "w-full rounded-button border border-border-default bg-bg-base px-4 text-[16px] text-fg-default outline-none placeholder:text-fg-subtle focus:border-primary";

export default function QuoteAddPage() {
  const router = useRouter();

  const [selectedCategory, setSelectedCategory] = useState("wedding-snap");
  const [vendorName, setVendorName] = useState("");
  const [quoteText, setQuoteText] = useState("");
  const [hint, setHint] = useState("");

  const selectedCategoryLabel =
    categories.find((item) => item.id === selectedCategory)?.title ||
    "견적 분석";

  const canSubmit = quoteText.trim().length > 0;

  const handleSubmit = () => {
    if (!canSubmit) {
      setHint("견적 내용을 붙여넣어 주세요.");
      return;
    }

    const quoteData = {
      category: selectedCategory,
      categoryLabel: selectedCategoryLabel,
      vendorName: vendorName.trim() || "업체명 미정",
      quoteText: quoteText.trim(),
    };

    localStorage.setItem("quoteDraft", JSON.stringify(quoteData));

    router.push("/test/quote-processing");
  };

  return (
    <Page cta={<PrimaryButton onClick={handleSubmit} disabled={!canSubmit}>AI로 견적 분석하기</PrimaryButton>}>
      <PageTitle
        eyebrow="견적 분석"
        title={<>받은 견적을<br />그대로 붙여넣어 주세요</>}
        desc="카톡, DM, 문자로 받은 견적을 복사해서 넣으면 가격, 구성, 확인할 항목을 정리해요."
      />

      <Section title="어떤 견적이에요?">
        <div className="grid grid-cols-5 gap-2">
          {categories.map(({ id, icon: Icon, title }) => {
            const on = selectedCategory === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedCategory(id)}
                aria-pressed={on}
                className={`flex flex-col items-center gap-1.5 rounded-card py-3 text-[12px] font-semibold transition active:scale-[0.97] ${
                  on ? "bg-primary text-fg-on-primary" : "bg-bg-subtle text-fg-default"
                }`}
              >
                <Icon size={22} className={on ? "" : "text-primary"} aria-hidden />
                <span className="w-full truncate px-1">{title}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title={<>업체명 <span className="text-[14px] font-normal text-fg-muted">선택</span></>}>
        <input
          value={vendorName}
          onChange={(e) => setVendorName(e.target.value)}
          placeholder="상담받은 업체 이름"
          className={`${inputCls} h-[52px]`}
        />
        <p className="text-[13px] text-fg-muted">적어주면 그 업체의 계약 고객 후기도 함께 보여드려요.</p>
      </Section>

      <Section title="견적 내용" right={<span className="text-[13px] text-fg-subtle">{quoteText.length} / 5000</span>}>
        <textarea
          value={quoteText}
          onChange={(e) => {
            setQuoteText(e.target.value);
            setHint("");
          }}
          maxLength={5000}
          placeholder={`본식스냅 95만원\n본식영상 포함\n원본 2,000장 / 보정본 40장\n앨범 별도\n계약서 작성 가능 여부 문의`}
          className={`${inputCls} h-[260px] resize-none py-4 leading-7`}
        />
        <p role="alert" className="min-h-6 text-[14px] text-danger">{hint}</p>
      </Section>

      <Section title="이렇게 정리돼요">
        <ol className="flex flex-col gap-3">
          {["가격과 구성을 나눠서 정리해요", "빠진 확인 항목을 찾아요", "업체에 물어볼 질문을 만들어요"].map((t, i) => (
            <li key={t} className="flex items-center gap-3 text-[15px]">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-primary-soft text-[13px] font-bold text-primary-active">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Section>
    </Page>
  );
}
