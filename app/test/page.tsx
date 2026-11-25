import Link from "next/link";
import Image from "next/image";
import { BarChart3, ChevronRight, MessageSquareHeart, MessageSquareWarning, ShieldCheck } from "lucide-react";

const promises = [
  { icon: ShieldCheck, title: "계약한 고객만", desc: "업체가 계약 명단과 맞춰 확인한 후기만 공개해요" },
  { icon: MessageSquareWarning, title: "아쉬운 점도 그대로", desc: "좋은 점만 모으지 않아요. 업체는 고치거나 지울 수 없어요" },
  { icon: BarChart3, title: "별점 대신 분포", desc: "평균 4.8점 대신, 기대 대비 몇 명이 어땠는지 보여줘요" },
];

const concerns = [
  "A 업체가 더 싼데 괜찮을까?",
  "구성은 좋은데 추가비용이 생기진 않을까?",
  "후기가 좋은 업체가 정말 좋은 업체일까?",
  "결국 어디를 선택해야 하지?",
];

const steps = [
  ["견적 붙여넣기", "카톡, DM, 문자 견적 그대로 입력"],
  ["AI 비교 분석", "가격, 구성, 옵션, 추가비용 정리"],
  ["중요 기준 선택", "가격, 퀄리티, 신뢰도 우선순위 설정"],
  ["진짜 후기로 확인", "계약 고객이 남긴 좋은 점과 아쉬운 점"],
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-bg-base text-fg-default">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-10 px-5 pb-32 pt-8">
        <section className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <span className="rounded-full bg-primary-soft px-3 py-1.5 text-[12px] font-semibold text-primary-active">고봄</span>
            <div className="relative h-[84px] w-[104px] flex-none">
              <Image src="/daypic2/character1.png" alt="" fill priority className="object-contain" />
            </div>
          </div>
          <h1 className="-mt-6 text-[30px] font-bold leading-[1.3] tracking-[-0.03em] pc:text-[40px]">
            견적은 AI가 비교하고,
            <br />
            <span className="text-primary">선택은 진짜 후기로</span>
          </h1>
          <p className="text-[16px] leading-7 text-fg-muted">
            받은 견적을 같은 기준으로 정리하고, 그 업체와 실제로 계약한 고객들의 이야기로 확인하세요.
          </p>
          <Link href="/test/quote-add" className="flex h-[56px] items-center justify-center rounded-button bg-primary text-[17px] font-bold text-fg-on-primary active:bg-primary-active">
            견적 분석하기
          </Link>
          <Link href="/test/review" className="flex items-center gap-4 rounded-card bg-primary-soft px-5 py-4 ring-1 ring-primary/30">
            <MessageSquareHeart size={28} className="flex-none text-primary" aria-hidden />
            <span className="flex flex-1 flex-col">
              <b className="text-[16px]">결혼식을 마치셨나요?</b>
              <span className="text-[14px] text-fg-muted">1분 후기로 다음 신부님을 도와주세요</span>
            </span>
            <ChevronRight size={20} className="text-primary" aria-hidden />
          </Link>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-[22px] font-bold leading-[1.35]">고봄 후기는 이렇게 달라요</h2>
          <div className="flex flex-col gap-3">
            {promises.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 rounded-card bg-bg-subtle p-5">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-button bg-bg-base text-primary">
                  <Icon size={22} aria-hidden />
                </span>
                <span className="flex flex-col gap-1">
                  <b className="text-[16px]">{title}</b>
                  <span className="text-[14px] leading-6 text-fg-muted">{desc}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-[22px] font-bold leading-[1.35]">이런 고민 해본 적 있나요?</h2>
          <div className="flex flex-col gap-2">
            {concerns.map((c) => (
              <div key={c} className="rounded-card border border-border-default px-5 py-4 text-[15px] font-medium">{c}</div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-[22px] font-bold leading-[1.35]">이렇게 진행돼요</h2>
          <ol className="flex flex-col gap-4">
            {steps.map(([title, desc], i) => (
              <li key={title} className="flex items-center gap-4">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-primary text-[14px] font-bold text-fg-on-primary">{i + 1}</span>
                <span className="flex flex-col">
                  <b className="text-[16px]">{title}</b>
                  <span className="text-[14px] text-fg-muted">{desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-[22px] font-bold leading-[1.35]">이런 결과를 보여드려요</h2>
          <div className="flex flex-col gap-4 rounded-card bg-bg-base p-5 shadow-card ring-1 ring-border-default">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[13px] font-semibold text-primary">AI 추천 1위 · 예시</span>
                <p className="mt-1 text-[22px] font-bold">A 업체</p>
              </div>
              <div className="rounded-button bg-primary px-4 py-2 text-center text-fg-on-primary">
                <p className="text-[11px]">추천점수</p>
                <p className="text-[24px] font-bold leading-none">92</p>
              </div>
            </div>
            <ul className="flex flex-col gap-1.5 text-[14px]">
              <li>✓ 가격 대비 구성이 가장 안정적이에요</li>
              <li>✓ 추가비용 가능성이 낮아요</li>
              <li>✓ 선택한 기준과 가장 잘 맞아요</li>
            </ul>
            <div className="flex flex-col gap-2 rounded-button bg-bg-subtle p-4">
              <span className="text-[13px] font-semibold">계약 고객 24명의 후기</span>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-bg-base">
                <div className="w-[58%] bg-primary" />
                <div className="w-[25%] bg-primary/60" />
                <div className="w-[13%] bg-primary/25" />
                <div className="w-[4%] bg-danger/60" />
              </div>
              <span className="text-[13px] text-fg-muted">기대 이상 20명 · 기대만큼 3명 · 아쉬움 1명</span>
              <span className="self-start rounded-full bg-danger-soft px-2.5 py-1 text-[12px] font-semibold text-danger">아쉬운 점 1위 · 원본 전달이 늦었어요 3명</span>
            </div>
          </div>
        </section>

        <Link href="/test/quote-add" className="flex h-[56px] items-center justify-center rounded-button bg-primary text-[17px] font-bold text-fg-on-primary active:bg-primary-active">
          내 견적 분석하기
        </Link>
      </div>

    </main>
  );
}
