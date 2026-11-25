"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { Page, PageTitle } from "../components/ui";

const steps = [
  "견적 내용을 이해하고 있어요",
  "비교하기 쉽게 정리하고 있어요",
  "놓치기 쉬운 항목을 확인하고 있어요",
  "당신에게 맞는 추천을 만들고 있어요",
];

export default function QuoteProcessingPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(12);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 5, 96);

        if (next >= 30) setStepIndex(1);
        if (next >= 58) setStepIndex(2);
        if (next >= 82) setStepIndex(3);

        if (next >= 96) {
          clearInterval(timer);
          setTimeout(() => {
            router.push("/test/quote-preference");
          }, 900);
        }

        return next;
      });
    }, 380);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <Page>
      <PageTitle eyebrow="AI 분석 중" title={<>견적을 읽고<br />정리하고 있어요</>} desc="잠시만 기다려주세요. 보통 10초 안에 끝나요." />

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-[14px] font-semibold">
          <span className="text-primary">{steps[stepIndex]}</span>
          <span className="text-fg-muted">{progress}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-primary-soft">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <ol className="flex flex-col gap-4">
        {steps.map((step, index) => {
          const done = index < stepIndex;
          const now = index === stepIndex;
          return (
            <li key={step} className="flex items-center gap-3">
              <span
                className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-[13px] font-bold ${
                  done ? "bg-primary text-fg-on-primary" : now ? "bg-primary-soft text-primary-active ring-2 ring-primary" : "bg-bg-subtle text-fg-subtle"
                }`}
              >
                {done ? <Check size={16} aria-hidden /> : index + 1}
              </span>
              <span className={`text-[15px] ${done || now ? "font-semibold text-fg-default" : "text-fg-subtle"}`}>{step}</span>
            </li>
          );
        })}
      </ol>
    </Page>
  );
}
