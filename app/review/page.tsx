"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Camera, Check, ChevronRight, ClipboardCheck, Heart, ShieldCheck, Sparkles, Star } from "lucide-react";

type Question = {
  id: string;
  text: string;
  hint?: string;
  kind: "rating" | "choice" | "tags";
  options?: string[];
};

type Answer = number | string | string[];
type Answers = Record<string, Answer>;

const sections: { title: string; description: string; questions: Question[] }[] = [
  {
    title: "상담과 계약",
    description: "촬영을 결정하기까지 경험을 알려주세요.",
    questions: [
      { id: "consultation", text: "상담과 문의 응대는 만족스러웠나요?", kind: "rating" },
      { id: "contract", text: "계약 조건과 안내가 명확했나요?", kind: "rating" },
      { id: "preparation", text: "촬영 전 안내는 충분했나요?", kind: "rating", hint: "일정·촬영 범위·준비물 등을 생각해 주세요." },
    ],
  },
  {
    title: "촬영 당일",
    description: "현장에서 직접 경험한 내용을 평가해 주세요.",
    questions: [
      { id: "punctuality", text: "약속한 일정과 시간을 잘 지켰나요?", kind: "rating" },
      { id: "direction", text: "촬영 진행과 현장 리드는 어땠나요?", kind: "rating" },
      { id: "posing", text: "포즈와 구도 안내는 만족스러웠나요?", kind: "rating" },
      { id: "comfort", text: "작가의 소통과 배려는 어땠나요?", kind: "rating" },
    ],
  },
  {
    title: "사진 결과와 납품",
    description: "사진을 받은 뒤의 경험을 기준으로 답변해 주세요.",
    questions: [
      { id: "style", text: "사진 색감과 스타일이 기대에 맞았나요?", kind: "rating" },
      { id: "variety", text: "중요한 순간을 충분히 담았나요?", kind: "rating" },
      { id: "retouch", text: "보정 결과는 만족스러웠나요?", kind: "rating" },
      { id: "delivery", text: "결과물은 언제 전달받았나요?", kind: "choice", options: ["예정보다 빨리", "예정대로", "조금 늦게", "많이 늦게", "아직 받지 못했어요"] },
    ],
  },
  {
    title: "최종 선택 기준",
    description: "다른 예비부부가 참고할 수 있도록 알려주세요.",
    questions: [
      { id: "cost", text: "계약 후 추가 비용은 어땠나요?", kind: "choice", options: ["추가 비용 없음", "사전에 안내받음", "사전 안내 없는 비용 발생", "잘 모르겠어요"] },
      { id: "promise", text: "계약한 촬영·상품 구성은 지켜졌나요?", kind: "choice", options: ["모두 지켜졌어요", "일부 차이가 있었어요", "중요한 차이가 있었어요", "잘 모르겠어요"] },
      { id: "recommend", text: "다른 예비부부에게 추천하겠나요?", kind: "choice", options: ["적극 추천", "조건부 추천", "보통", "추천하지 않음"] },
      { id: "reasons", text: "선택할 때 중요했던 기준은 무엇이었나요?", hint: "최대 2개, 선택하지 않아도 괜찮아요.", kind: "tags", options: ["사진 스타일", "가격", "작가의 친절함", "촬영 진행 능력", "상담 응대", "포트폴리오", "납품 속도", "지인 추천"] },
    ],
  },
];

const strengths = [
  ["consultation", "상담 응대"], ["contract", "계약 안내"], ["preparation", "사전 안내"],
  ["punctuality", "시간 준수"], ["direction", "촬영 진행"], ["posing", "포즈 안내"],
  ["comfort", "친절한 소통"], ["style", "사진 스타일"], ["variety", "장면 구성"], ["retouch", "보정 만족도"],
];

const ratingText = ["", "매우 아쉬워요", "아쉬워요", "보통이에요", "만족스러워요", "매우 만족해요"];

function scoreLabel(score: number | null) {
  return score === null ? "평가 없음" : score.toFixed(1) + " / 5.0";
}

export default function GovomStandaloneReviewPage() {
  const [stage, setStage] = useState<"intro" | "survey" | "result">("intro");
  const [step, setStep] = useState(0);
  const [vendor, setVendor] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [memo, setMemo] = useState("");
  const section = sections[step];

  const put = (id: string, value: Answer) => setAnswers((previous) => ({ ...previous, [id]: value }));
  const scored = (id: string): number | null => typeof answers[id] === "number" ? answers[id] as number : null;
  const average = (ids: string[]) => {
    const values = ids.map(scored).filter((v): v is number => v !== null);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  };

  const overall = average(strengths.map(([id]) => id));
  const categories = useMemo(() => [
    { label: "상담·소통", score: average(["consultation", "preparation", "comfort"]) },
    { label: "현장 진행", score: average(["punctuality", "direction", "posing"]) },
    { label: "사진 결과", score: average(["style", "variety", "retouch"]) },
    { label: "계약 안내", score: average(["contract"]) },
  ], [answers]);

  const positives = strengths.filter(([id]) => (scored(id) ?? 0) >= 4).map(([, label]) => label);
  const cautions = strengths.filter(([id]) => (scored(id) ?? 5) <= 2).map(([, label]) => label);
  const extraChecks = [
    answers.cost === "사전 안내 없는 비용 발생" ? "사전 고지 없는 추가 비용" : null,
    answers.promise === "일부 차이가 있었어요" || answers.promise === "중요한 차이가 있었어요" ? "계약 구성과 실제 제공 차이" : null,
    answers.delivery === "조금 늦게" || answers.delivery === "많이 늦게" || answers.delivery === "아직 받지 못했어요" ? "결과물 납품 일정" : null,
  ].filter((v): v is string => !!v);

  const requiredQuestions = section.questions.filter((q) => q.id !== "reasons");
  const canAdvance = requiredQuestions.every((q) => answers[q.id] !== undefined);
  const answeredCount = Object.keys(answers).filter((id) => id !== "reasons").length;
  const displayVendor = vendor.trim() || "촬영 업체";

  const reset = () => {
    setAnswers({});
    setMemo("");
    setVendor("");
    setStep(0);
    setStage("intro");
  };

  return (
    <main className="min-h-screen bg-[#f9f7fb] text-[#292336]">
      <div className="mx-auto max-w-[520px] min-h-screen bg-white shadow-[0_0_80px_rgba(62,43,90,0.07)]">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#f0eaf4] bg-white/95 px-6 py-4 backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eee6fa] text-[#7653ad]"><Heart size={16} fill="currentColor" /></span>
            <span className="text-lg font-extrabold tracking-[-0.04em]">GOVOM <span className="font-medium text-[#a18cae]">후기</span></span>
          </div>
          <span className="text-xs font-semibold text-[#91849b]">본식스냅 · 체험판</span>
        </header>

        {stage === "intro" && (
          <div>
            <section className="relative overflow-hidden bg-[linear-gradient(140deg,#ede4fa,#fbf7fd_60%,#fbf0ef)] px-7 pb-12 pt-12">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-[#8467bb] shadow-sm"><Camera size={27} /></div>
              <p className="text-sm font-bold text-[#886eb4]">촬영을 마친 고객님께</p>
              <h1 className="mt-3 text-[34px] font-black leading-[1.23] tracking-[-0.06em]">결혼식 촬영,<br />어떠셨나요?</h1>
              <p className="mt-4 max-w-[340px] text-[15px] leading-7 text-[#71697a]">길게 쓰지 않아도 괜찮아요. 실제 경험을 선택하면 다음 예비부부를 위한 후기 카드가 완성돼요.</p>
              <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#6e5a86] shadow-sm"><ClipboardCheck size={15}/> 15문항 · 4개 단계 · 선택형 중심</div>
            </section>
            <section className="-mt-6 relative rounded-t-[28px] bg-white px-6 pb-10 pt-8">
              <label className="block text-sm font-bold">촬영 업체명</label>
              <input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="예: A스냅" maxLength={40} className="mt-2 w-full rounded-2xl border border-[#eae5ef] bg-[#fcfbfd] px-4 py-4 text-base outline-none focus:border-[#a28ad1]" />
              <div className="mt-7 space-y-5">
                <div className="flex items-start gap-3"><ShieldCheck className="mt-1 text-[#8467bb]" size={22} /><div><p className="font-bold">실제 경험을 중심으로</p><p className="text-sm leading-6 text-[#83798a]">상담, 현장, 결과물, 계약 이행을 나눠 평가해요.</p></div></div>
                <div className="flex items-start gap-3"><Sparkles className="mt-1 text-[#8467bb]" size={22} /><div><p className="font-bold">평가 기준이 한눈에</p><p className="text-sm leading-6 text-[#83798a]">좋았던 점과 확인할 점을 자동으로 정리해요.</p></div></div>
                <div className="flex items-start gap-3"><Heart className="mt-1 text-[#8467bb]" size={22} /><div><p className="font-bold">현재는 비공개 테스트</p><p className="text-sm leading-6 text-[#83798a]">답변은 서버에 저장하거나 공개하지 않아요.</p></div></div>
              </div>
              <button onClick={() => setStage("survey")} className="mt-9 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#30283a] py-4 text-base font-bold text-white">후기 시작하기 <ArrowRight size={18}/></button>
            </section>
          </div>
        )}

        {stage === "survey" && (
          <div className="px-6 pb-24 pt-8">
            <div className="flex items-center justify-between">
              <button onClick={() => step > 0 ? setStep(step-1) : setStage("intro")} className="flex items-center gap-1 text-sm font-semibold text-[#81768d]"><ArrowLeft size={17}/> 이전</button>
              <span className="text-xs font-bold text-[#8a6cbe]">{step + 1} / {sections.length} 단계</span>
            </div>
            <div className="mt-6 flex gap-1.5">
              {sections.map((s, i) => <div key={s.title} className={"h-1.5 flex-1 rounded-full " + (i <= step ? "bg-[#9876d3]" : "bg-[#ece7f0]")}/>)}
            </div>
            <p className="mt-9 text-sm font-bold text-[#9375c4]">STEP {step + 1}</p>
            <h1 className="mt-2 text-[29px] font-black tracking-[-0.055em]">{section.title}</h1>
            <p className="mt-2 text-sm text-[#81768d]">{section.description}</p>
            <p className="mt-3 text-xs text-[#a69aaf]">필수 답변 {answeredCount}/14개 완료</p>
            <div className="mt-9 space-y-9">
              {section.questions.map((q, index) => (
                <div key={q.id} className="border-b border-[#f1edf4] pb-8 last:border-0">
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 rounded-md bg-[#f1eafa] px-2 py-1 text-xs font-black text-[#8460b8]">Q{sections.slice(0, step).reduce((n, s) => n+s.questions.length, 0)+index+1}</span>
                    <div className="flex-1"><p className="text-[16px] font-bold leading-6">{q.text}</p>{q.hint && <p className="mt-1 text-xs leading-5 text-[#948a9e]">{q.hint}</p>}</div>
                  </div>
                  {q.kind === "rating" && (
                    <div className="mt-5">
                      <div className="flex justify-between gap-2">
                        {[1,2,3,4,5].map((value) => <button key={value} aria-label={value+"점"} onClick={() => put(q.id, value)} className="flex h-12 w-12 items-center justify-center rounded-xl hover:bg-[#f7f3fc]"><Star size={31} className={scored(q.id) !== null && value <= (scored(q.id) as number) ? "fill-[#9b80d6] text-[#9b80d6]" : "fill-[#f4f0f7] text-[#d9d1e2]"} /></button>)}
                      </div>
                      <p className="mt-3 text-center text-sm font-semibold text-[#8262b3]">{scored(q.id) !== null ? ratingText[scored(q.id) as number] : "별을 눌러 평가해 주세요"}</p>
                    </div>
                  )}
                  {q.kind === "choice" && (
                    <div className="mt-4 grid gap-2">
                      {q.options?.map((opt) => <button key={opt} onClick={() => put(q.id, opt)} className={"flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition " + (answers[q.id] === opt ? "border-[#b79cde] bg-[#f3edfc] text-[#684a9e]" : "border-[#ece7f0] bg-white text-[#615b6b]")}><span>{opt}</span>{answers[q.id] === opt ? <Check size={17}/> : <ChevronRight size={16} className="text-[#bbb3c3]"/>}</button>)}
                    </div>
                  )}
                  {q.kind === "tags" && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {q.options?.map((opt) => {
                        const selected = Array.isArray(answers[q.id]) ? answers[q.id] as string[] : [];
                        const active = selected.includes(opt);
                        return <button key={opt} onClick={() => put(q.id, active ? selected.filter(v => v !== opt) : selected.length < 2 ? [...selected,opt] : selected)} className={"rounded-full border px-3.5 py-2.5 text-sm font-semibold " + (active ? "border-[#b79cde] bg-[#f3edfc] text-[#704ba9]" : "border-[#ece7f0] text-[#7a7085]")}>{active ? "✓ " : ""}{opt}</button>;
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {step === sections.length-1 && (
              <div className="mt-5">
                <label className="block text-sm font-bold">다음 예비부부에게 한마디 <span className="font-normal text-[#a098aa]">(선택)</span></label>
                <textarea value={memo} onChange={(e) => setMemo(e.target.value)} maxLength={250} rows={4} placeholder="계약 전 알았으면 좋았을 점이나 특별히 좋았던 경험을 남겨주세요." className="mt-3 w-full resize-none rounded-2xl border border-[#eae5ef] bg-[#fcfbfd] p-4 text-sm leading-6 outline-none focus:border-[#a28ad1]"/>
                <p className="text-right text-xs text-[#a098aa]">{memo.length}/250</p>
              </div>
            )}
            <button disabled={!canAdvance} onClick={() => { if (step < sections.length - 1) {setStep(step+1); window.scrollTo({top:0,behavior:"smooth"});} else {setStage("result");window.scrollTo({top:0,behavior:"smooth"});} }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#30283a] py-4 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-35">{step === sections.length - 1 ? "후기 결과 보기" : "다음 단계"} <ArrowRight size={17}/></button>
          </div>
        )}

        {stage === "result" && (
          <div className="pb-20">
            <div className="bg-[linear-gradient(135deg,#f3eafb,#fbf8ff)] px-6 py-9">
              <p className="text-sm font-bold text-[#8a6cbe]">내 후기 미리보기 · 공개되지 않음</p>
              <h1 className="mt-2 text-[28px] font-black tracking-[-0.05em]">{displayVendor} 후기</h1>
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-[#736680]"><ShieldCheck size={15}/> 직접 입력한 평가 · 이용 확인 전</p>
              <div className="mt-6 flex items-center gap-3">
                <Star size={30} className="fill-[#9b80d6] text-[#9b80d6]"/>
                <span className="text-4xl font-black">{overall === null ? "—" : overall.toFixed(1)}</span><span className="self-end pb-1 text-sm text-[#877c92]">/ 5.0 · 10개 평가 평균</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#92859b]">이 점수는 작성자 1명의 응답을 요약한 수치이며 업체 전체 평점이 아니에요.</p>
            </div>
            <div className="space-y-6 px-6 pt-7">
              <section className="rounded-2xl border border-[#eee8f3] p-5">
                <h2 className="text-base font-bold">항목별 평가</h2>
                <div className="mt-5 space-y-4">
                  {categories.map(c => <div key={c.label} className="grid grid-cols-[84px_1fr_40px] items-center gap-3 text-sm"><span className="font-semibold text-[#665e70]">{c.label}</span><div className="h-2 overflow-hidden rounded-full bg-[#efeaf4]"><div className="h-full rounded-full bg-[#a58bdb]" style={{width:((c.score ?? 0)/5*100)+"%"}}/></div><span className="text-right font-bold">{c.score === null ? "—" : c.score.toFixed(1)}</span></div>)}
                </div>
              </section>
              <section className="rounded-2xl border border-[#eee8f3] p-5">
                <h2 className="text-base font-bold">계약·비용·전달 확인</h2>
                <div className="mt-4 space-y-4 text-sm">
                  {[["결과물 전달",answers.delivery],["추가 비용",answers.cost],["계약 구성",answers.promise],["추천 의향",answers.recommend]].map(([label,value])=><div key={String(label)} className="flex justify-between gap-4 border-b border-[#f3f0f5] pb-3 last:border-0"><span className="text-[#8b8194]">{label}</span><span className="text-right font-semibold">{typeof value==="string"?value:"미응답"}</span></div>)}
                </div>
              </section>
              <section className="rounded-2xl bg-[#f5f0fc] p-5">
                <h2 className="flex items-center gap-2 text-base font-bold"><Check className="text-[#8464b8]" size={18}/> 만족도가 높았던 항목</h2>
                <div className="mt-3 flex flex-wrap gap-2">{positives.length? positives.map(s=><span key={s} className="rounded-full bg-white px-3 py-2 text-xs font-semibold text-[#7253a8]">{s}</span>):<p className="text-sm text-[#8c8099]">높은 평가로 선택된 항목이 없어요.</p>}</div>
              </section>
              <section className="rounded-2xl bg-[#fff8f2] p-5">
                <h2 className="text-base font-bold">계약 전에 확인하면 좋은 점</h2>
                <div className="mt-3 flex flex-wrap gap-2">{[...cautions,...extraChecks].length ? [...cautions,...extraChecks].map((s,i)=><span key={s+i} className="rounded-full border border-[#f2dec9] bg-white px-3 py-2 text-xs font-semibold text-[#92653d]">{s}</span>):<p className="text-sm text-[#967e68]">현재 응답에서 특별한 우려 항목은 확인되지 않았어요. 이는 문제가 없음을 보증하지 않아요.</p>}</div>
              </section>
              {Array.isArray(answers.reasons) && (answers.reasons as string[]).length > 0 && <section className="rounded-2xl border border-[#eee8f3] p-5"><h2 className="text-base font-bold">이 업체를 선택할 때 중요했던 기준</h2><div className="mt-3 flex flex-wrap gap-2">{(answers.reasons as string[]).map(x=><span key={x} className="rounded-full bg-[#f3eef9] px-3 py-2 text-xs font-bold text-[#7757ab]">{x}</span>)}</div></section>}
              {memo.trim() && <section className="rounded-2xl border border-[#eee8f3] p-5"><h2 className="text-base font-bold">다음 예비부부에게 한마디</h2><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#665e70]">{memo}</p></section>}
              <div className="rounded-xl bg-[#f6f5f8] px-4 py-4 text-xs leading-6 text-[#82798d]">이 페이지는 후기 기능을 검증하기 위한 독립 프로토타입이야. 실제 이용 확인, DB 저장, 공개 심사는 아직 연결되지 않았어. 테스트 내용은 서버에 전송되지 않아.</div>
              <button onClick={reset} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#30283a] py-4 text-base font-bold text-white">새 후기 작성하기 <ArrowRight size={17}/></button>
              <button onClick={() => {setStep(sections.length-1);setStage("survey");}} className="flex w-full items-center justify-center py-2 text-sm font-semibold text-[#88759d]">답변 수정하기</button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
