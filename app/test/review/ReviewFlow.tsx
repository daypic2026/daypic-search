"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Frown, Laugh, Meh, Smile, Check } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api-client";
import {
  CONSENTS,
  DEFAULT_FOLLOW_UP,
  EXPECTATIONS,
  FOLLOW_UPS,
  NEG_EXPECTATION,
  NEG_FOLLOW_UPS,
  NEGATIVES,
  NONE,
  PERIODS,
  POSITIVES,
  PRODUCTS,
  ROLES,
  SCENE_REASONS,
  SCENES,
  formatPhone,
  isValidPhone,
  normalizePhone,
  q7For,
} from "@/lib/reviews/constants";
import { composeSummary } from "@/lib/reviews/compose";
import type { ReviewSummary } from "@/lib/reviews/stats";
import ReviewSummaryView from "@/app/components/reviews/ReviewSummaryView";

type Step = "vendor" | "contact" | "exp" | "kw" | "follow" | "opp" | "scene" | "why" | "q7" | "summary" | "consent" | "done";
const ORDER: Step[] = ["vendor", "contact", "exp", "kw", "follow", "opp", "scene", "why", "q7", "summary", "consent", "done"];
const QUESTION_COUNT = ORDER.length - 1;

const EXP_ICONS = [Laugh, Smile, Meh, Frown];
const EXP_SHORT = ["훨씬 기대 이상", "기대 이상", "기대만큼", "아쉬웠어요"];

type Answers = {
  vendor: string;
  period: string;
  products: string[];
  name: string;
  role: string;
  phone: string;
  agreed: boolean;
  expectation: string;
  keywords: string[];
  followUps: string[];
  opposite: string[];
  scenes: string[];
  sceneReasons: string[];
  q7Answer: string;
  summary: string;
  consent: string;
};

const EMPTY: Answers = {
  vendor: "", period: "", products: [], name: "", role: "", phone: "", agreed: false,
  expectation: "", keywords: [], followUps: [], opposite: [], scenes: [], sceneReasons: [],
  q7Answer: "", summary: "", consent: "",
};

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Chip({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-[15px] transition active:scale-[0.97] ${
        on ? "border-primary bg-primary font-semibold text-fg-on-primary" : "border-border-default bg-bg-base text-fg-default"
      }`}
    >
      {on && <Check size={15} aria-hidden />}
      {label}
    </button>
  );
}

function ListOption({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`flex min-h-[56px] items-center justify-between rounded-card px-5 text-left text-[16px] transition active:scale-[0.99] ${
        on ? "bg-primary font-semibold text-fg-on-primary" : "bg-bg-subtle text-fg-default"
      }`}
    >
      {label}
      {on && <Check size={18} aria-hidden />}
    </button>
  );
}

const inputCls =
  "h-[52px] w-full rounded-button border border-border-default bg-bg-base px-4 text-[16px] text-fg-default outline-none placeholder:text-fg-subtle focus:border-primary";

export default function ReviewFlow() {
  const params = useSearchParams();
  const artistId = params.get("a") ?? "";
  const [a, setA] = useState<Answers>(() => ({ ...EMPTY, vendor: params.get("v") ?? "" }));
  const [step, setStep] = useState<Step>("vendor");
  const [hint, setHint] = useState("");
  const [sending, setSending] = useState(false);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);

  const set = (patch: Partial<Answers>) => {
    setHint("");
    setA((prev) => ({ ...prev, ...patch }));
  };

  const neg = a.expectation === NEG_EXPECTATION;
  const follow = neg ? (["언제 그렇게 느끼셨어요?", [...NEG_FOLLOW_UPS]] as [string, string[]]) : FOLLOW_UPS[a.keywords[0]] ?? DEFAULT_FOLLOW_UP;
  const q7 = q7For(a.period);
  const digits = normalizePhone(a.phone);
  const idx = ORDER.indexOf(step);

  const go = (s: Step) => {
    setHint("");
    setStep(s);
    window.scrollTo({ top: 0 });
  };
  const next = () => go(ORDER[idx + 1]);
  const back = () => go(ORDER[Math.max(0, idx - 1)]);

  // 정리 단계에 들어올 때 문장이 비어 있으면(처음이거나 앞 답이 바뀌었으면) 다시 만든다
  useEffect(() => {
    if (step === "summary" && !a.summary) set({ summary: composeSummary(a) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step !== "done" || summary) return;
    apiFetch<{ ok: boolean; summary: ReviewSummary }>("/api/reviews/summary", {
      query: artistId ? { artistId } : { vendor: a.vendor.trim() },
    })
      .then((r) => setSummary(r.summary))
      .catch(() => setSummary(null));
  }, [step, summary, artistId, a.vendor]);

  async function submit(consent: string) {
    set({ consent });
    setSending(true);
    try {
      await apiFetch("/api/reviews", {
        body: {
          artistId: artistId || undefined,
          vendorName: a.vendor,
          period: a.period,
          products: a.products,
          name: a.name,
          role: a.role,
          phone: digits,
          privacyAgreed: a.agreed,
          expectation: a.expectation,
          keywords: a.keywords,
          followUps: a.followUps,
          opposite: a.opposite,
          scenes: a.scenes,
          sceneReasons: a.sceneReasons,
          q7Answer: a.q7Answer,
          summary: a.summary,
          consent,
        },
      });
      go("done");
    } catch (e) {
      const body = e instanceof ApiError ? (e.body as { error?: { message?: string } | string } | null) : null;
      const msg = typeof body?.error === "object" ? body.error.message : body?.error;
      setHint(msg || "저장하지 못했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setSending(false);
    }
  }

  // 단계별 "다음" 조건
  const ready: Partial<Record<Step, [boolean, string]>> = {
    vendor: [a.vendor.trim().length >= 2 && !!a.period && a.products.length > 0, "업체 이름, 예식 시기, 촬영 종류를 모두 알려주세요."],
    contact: [a.name.trim().length >= 2 && !!a.role && isValidPhone(digits) && a.agreed, "이름, 나는, 연락처, 동의를 모두 채워주세요."],
    kw: [a.keywords.length > 0, "하나 이상 골라주세요."],
    follow: [a.followUps.length > 0, "하나 이상 골라주세요."],
    opp: [a.opposite.length > 0, "없으면 \"딱히 없었어요\"를 눌러주세요."],
    scene: [a.scenes.length > 0, "하나 이상 골라주세요."],
    why: [a.sceneReasons.length > 0, "하나 이상 골라주세요."],
    summary: [a.summary.trim().length >= 5, "후기 문장을 확인해주세요."],
  };
  const tryNext = () => {
    const r = ready[step];
    if (r && !r[0]) return setHint(r[1]);
    next();
  };

  const multi = (key: "keywords" | "followUps" | "scenes" | "sceneReasons", options: readonly string[]) => (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip key={o} label={o} on={a[key].includes(o)} onClick={() => set({ [key]: toggle(a[key], o), summary: "" } as Partial<Answers>)} />
      ))}
    </div>
  );

  let title = "";
  let sub = "";
  let body: React.ReactNode = null;
  let cta: React.ReactNode = (
    <button type="button" onClick={tryNext} className="h-[56px] w-full rounded-button bg-primary text-[17px] font-bold text-fg-on-primary active:bg-primary-active">
      {step === "summary" ? "네, 맞아요" : "다음"}
    </button>
  );

  switch (step) {
    case "vendor":
      title = "어떤 업체에서\n촬영하셨어요?";
      sub = "1분이면 끝나요. 타이핑 없이 대부분 터치로 답해요.";
      body = (
        <div className="flex flex-col gap-6">
          <input aria-label="업체 이름" className={inputCls} value={a.vendor} onChange={(e) => set({ vendor: e.target.value })} placeholder="업체 이름 (예: ○○스냅)" />
          <div className="flex flex-col gap-3">
            <span className="text-[15px] font-semibold">예식은 언제였어요?</span>
            <div className="flex flex-wrap gap-2">
              {PERIODS.map((p) => <Chip key={p} label={p} on={a.period === p} onClick={() => set({ period: p })} />)}
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-[15px] font-semibold">어떤 촬영이었어요? <span className="font-normal text-fg-muted">여러 개</span></span>
            <div className="flex flex-wrap gap-2">
              {PRODUCTS.map((p) => <Chip key={p} label={p} on={a.products.includes(p)} onClick={() => set({ products: toggle(a.products, p) })} />)}
            </div>
          </div>
        </div>
      );
      break;
    case "contact":
      title = "계약하신 분 정보를\n알려주세요";
      sub = `${a.vendor.trim()}의 계약 정보와 맞춰 실제 고객 후기인지 확인하는 데만 써요. 후기에는 공개되지 않아요.`;
      body = (
        <div className="flex flex-col gap-5">
          <label className="flex flex-col gap-2 text-[14px] font-semibold">
            계약자 이름
            <input className={inputCls} value={a.name} onChange={(e) => set({ name: e.target.value })} placeholder="계약할 때 쓴 이름" autoComplete="name" />
          </label>
          <div className="flex flex-col gap-2">
            <span className="text-[14px] font-semibold">나는</span>
            <div className="grid grid-cols-3 gap-2">
              {ROLES.map((r) => <ListOption key={r} label={r} on={a.role === r} onClick={() => set({ role: r })} />)}
            </div>
          </div>
          <label className="flex flex-col gap-2 text-[14px] font-semibold">
            연락처 <span className="-mt-1 text-[13px] font-normal text-fg-muted">고객 확인과 후기 진행 알림용</span>
            <input className={inputCls} type="tel" inputMode="numeric" value={formatPhone(digits)} onChange={(e) => set({ phone: e.target.value })} placeholder="010-0000-0000" autoComplete="tel" />
          </label>
          <button
            type="button"
            onClick={() => set({ agreed: !a.agreed })}
            aria-pressed={a.agreed}
            className={`flex items-start gap-3 rounded-card border p-4 text-left ${a.agreed ? "border-primary bg-primary-soft" : "border-border-default"}`}
          >
            <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-md border-2 border-primary ${a.agreed ? "bg-primary text-fg-on-primary" : ""}`}>
              {a.agreed && <Check size={14} aria-hidden />}
            </span>
            <span className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold">[필수] 개인정보 수집·이용 동의</span>
              <span className="text-[12px] leading-5 text-fg-muted">이름·연락처 · 고객 확인과 후기 진행 알림에만 사용 · 동의하지 않으면 후기를 남길 수 없어요</span>
            </span>
          </button>
        </div>
      );
      break;
    case "exp":
      title = `${a.vendor.trim()}, 계약할 때 기대한 것과 비교하면 어떠셨어요?`;
      body = (
        <div className="grid grid-cols-2 gap-3">
          {EXPECTATIONS.map((e, i) => {
            const Icon = EXP_ICONS[i];
            const on = a.expectation === e;
            return (
              <button
                key={e}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const changed = e !== a.expectation;
                  set(changed ? { expectation: e, keywords: [], followUps: [], opposite: [], summary: "" } : {});
                  next();
                }}
                className={`flex h-[120px] flex-col justify-between rounded-card p-4 text-left text-[16px] font-semibold transition active:scale-[0.97] ${
                  on ? "bg-primary text-fg-on-primary" : "bg-bg-subtle text-fg-default"
                }`}
              >
                <Icon size={30} className={on ? "" : i === 3 ? "text-danger" : "text-primary"} aria-hidden />
                {EXP_SHORT[i]}
              </button>
            );
          })}
        </div>
      );
      cta = null;
      break;
    case "kw":
      title = neg ? "어떤 점이 아쉬우셨어요?" : "어떤 점이 좋으셨어요?";
      sub = "여러 개 골라도 돼요.";
      body = multi("keywords", neg ? NEGATIVES : POSITIVES);
      break;
    case "follow":
      title = follow[0];
      sub = neg ? "업체에 그대로 전달할게요. 여러 개 골라도 돼요." : "여러 개 골라도 돼요.";
      body = multi("followUps", follow[1]);
      break;
    case "opp": {
      title = neg ? "그래도 좋았던 점이 있다면요?" : "솔직하게, 아쉬웠던 점은 없었어요?";
      sub = "작은 것도 괜찮아요. 아쉬운 점도 함께 있어야 믿을 수 있는 후기가 돼요.";
      const opts = [...(neg ? POSITIVES : NEGATIVES), NONE];
      body = (
        <div className="flex flex-wrap gap-2">
          {opts.map((o) => (
            <Chip
              key={o}
              label={o}
              on={a.opposite.includes(o)}
              onClick={() =>
                set({ summary: "", opposite: o === NONE ? (a.opposite.includes(NONE) ? [] : [NONE]) : toggle(a.opposite.filter((x) => x !== NONE), o) })
              }
            />
          ))}
        </div>
      );
      break;
    }
    case "scene":
      title = "그날 기억에 남는 장면은요?";
      sub = "여러 개 골라도 돼요.";
      body = multi("scenes", SCENES);
      break;
    case "why":
      title = "그 장면들이 좋았던 이유는요?";
      sub = "여러 개 골라도 돼요.";
      body = multi("sceneReasons", SCENE_REASONS);
      break;
    case "q7":
      title = q7.question;
      body = (
        <div className="flex flex-col gap-2">
          {q7.options.map((o) => (
            <ListOption key={o} label={o} on={a.q7Answer === o} onClick={() => { set({ q7Answer: o }); next(); }} />
          ))}
        </div>
      );
      cta = null;
      break;
    case "summary":
      title = "이렇게 정리해봤어요.\n맞는지 확인해주세요.";
      sub = "고치고 싶은 부분은 직접 고쳐도 돼요.";
      body = (
        <textarea
          aria-label="후기 문장"
          value={a.summary}
          onChange={(e) => set({ summary: e.target.value })}
          rows={8}
          className="w-full rounded-card border border-border-default bg-bg-subtle p-4 text-[16px] leading-7 outline-none focus:border-primary"
        />
      );
      break;
    case "consent":
      title = "후기는 어디까지\n소개해도 될까요?";
      sub = "업체가 계약 사실을 확인한 뒤에 공개돼요.";
      body = (
        <div className="flex flex-col gap-2">
          {CONSENTS.map((c) => (
            <ListOption key={c.value} label={c.label} on={a.consent === c.value} onClick={() => !sending && submit(c.value)} />
          ))}
          {sending && <p className="text-[14px] text-fg-muted">저장하는 중…</p>}
        </div>
      );
      cta = null;
      break;
    case "done":
      break;
  }

  if (step === "done") {
    const picked = [...a.keywords, ...a.opposite];
    return (
      <main className="min-h-screen bg-bg-subtle pb-16 text-fg-default">
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4 px-5 pt-8">
          <h1 className="whitespace-pre-line text-[26px] font-bold leading-[1.35]">{"후기가 접수됐어요.\n고마워요!"}</h1>
          <p className="text-[15px] leading-6 text-fg-muted">
            {a.vendor.trim()}가 계약 정보를 확인하면 후기에 &quot;예약 확인&quot; 배지가 붙고 공개돼요. 확인이 끝나면 {formatPhone(digits)}로 알려드릴게요.
          </p>

          <section className="flex flex-col gap-3 rounded-card bg-bg-base p-5 shadow-card">
            <div className="flex items-center justify-between">
              <b className="text-[16px]">{a.vendor.trim()}</b>
              <span className="rounded-full bg-warning-soft px-2.5 py-1 text-[12px] font-semibold text-warning">업체 확인 중</span>
            </div>
            <span className="self-start rounded-full bg-primary-soft px-3 py-1.5 text-[13px] font-semibold text-primary-active">{a.expectation}</span>
            <p className="text-[15px] leading-7">{a.summary}</p>
          </section>

          {neg && (
            <section className="flex flex-col gap-3 rounded-card border border-danger/40 bg-bg-base p-5">
              <b className="text-[16px]">아쉬웠던 점이 업체에 전달돼요</b>
              <p className="text-[14px] leading-6 text-fg-muted">솔직하게 남겨주셔서 고마워요. 업체는 후기를 고치거나 지울 수 없고, 답글만 달 수 있어요. 답글이 달리면 알려드릴게요.</p>
            </section>
          )}

          <section className="flex flex-col gap-4 rounded-card bg-bg-base p-5 shadow-card">
            <b className="text-[16px]">다른 분들은 어떻게 답했을까?</b>
            {summary ? (
              <ReviewSummaryView summary={summary} mine={{ expectation: a.expectation, q7Answer: a.q7Answer, picked }} />
            ) : (
              <p className="text-[14px] text-fg-muted">불러오는 중…</p>
            )}
          </section>

          <Link href="/test" className="flex h-[52px] items-center justify-center rounded-button bg-fg-default text-[16px] font-bold text-fg-on-primary">
            데이픽 둘러보기
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg-base text-fg-default">
      <div className="mx-auto flex min-h-screen w-full max-w-[520px] flex-col px-5">
        <header className="sticky top-[77px] z-10 flex flex-col gap-3 bg-bg-base pb-2 pt-4">
          <div className="flex h-9 items-center justify-between">
            {idx > 0 ? (
              <button type="button" onClick={back} aria-label="이전 질문" className="-ml-2 flex h-9 w-9 items-center justify-center rounded-button">
                <ChevronLeft size={24} aria-hidden />
              </button>
            ) : (
              <span className="text-[15px] font-bold">
                day<span className="text-primary">pic</span> <span className="font-medium text-fg-muted">후기</span>
              </span>
            )}
            <span className="text-[13px] text-fg-muted">
              {idx + 1} / {QUESTION_COUNT}
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-primary-soft">
            <div className="h-1 rounded-full bg-primary transition-all" style={{ width: `${((idx + 1) / QUESTION_COUNT) * 100}%` }} />
          </div>
        </header>

        <section className="flex flex-1 flex-col gap-3 pb-6 pt-6">
          <h1 className="whitespace-pre-line text-[24px] font-bold leading-[1.38] tracking-[-0.02em]">{title}</h1>
          {sub && <p className="text-[15px] leading-6 text-fg-muted">{sub}</p>}
          <div className="mt-5">{body}</div>
        </section>

        <footer className="sticky bottom-0 flex flex-col gap-2 bg-bg-base pb-6 pt-3">
          <p role="alert" className="min-h-6 text-[14px] text-danger">{hint}</p>
          {cta}
        </footer>
      </div>
    </main>
  );
}
