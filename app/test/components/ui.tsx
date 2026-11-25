import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** 고봄 화면 공통 틀: 탭바(64px) 위로 여백, 가운데 정렬 */
export function Page({ children, cta }: { children: React.ReactNode; cta?: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-bg-base text-fg-default">
      <div className={`mx-auto flex w-full max-w-[720px] flex-col gap-8 px-5 pt-6 ${cta ? "pb-48" : "pb-28"}`}>{children}</div>
      {cta && (
        <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 z-40 w-full max-w-[720px] -translate-x-1/2 bg-bg-base/95 px-5 pb-3 pt-3">
          {cta}
        </div>
      )}
    </main>
  );
}

/** 화면 제목. 큰 장식 카드 대신 제목 한 줄과 설명 한 줄 */
export function PageTitle({ back, eyebrow, title, desc, right }: { back?: string; eyebrow?: string; title: React.ReactNode; desc?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {(back || right) && (
        <div className="-mt-2 flex h-9 items-center justify-between">
          {back ? (
            <Link href={back} aria-label="뒤로" className="-ml-2 flex h-9 w-9 items-center justify-center">
              <ChevronLeft size={24} aria-hidden />
            </Link>
          ) : <span />}
          {right}
        </div>
      )}
      {eyebrow && <span className="text-[13px] font-semibold text-primary">{eyebrow}</span>}
      <h1 className="text-[26px] font-bold leading-[1.35] tracking-[-0.03em]">{title}</h1>
      {desc && <p className="text-[15px] leading-6 text-fg-muted">{desc}</p>}
    </section>
  );
}

export function Section({ title, right, children }: { title?: React.ReactNode; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      {(title || right) && (
        <div className="flex items-center justify-between gap-3">
          {title && <h2 className="text-[18px] font-bold">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Card({ children, className = "", tone = "plain" }: { children: React.ReactNode; className?: string; tone?: "plain" | "subtle" | "accent" | "warn" }) {
  const toneCls = {
    plain: "bg-bg-base ring-1 ring-border-default",
    subtle: "bg-bg-subtle",
    accent: "bg-primary-soft",
    warn: "bg-warning-soft",
  }[tone];
  return <div className={`rounded-card p-5 ${toneCls} ${className}`}>{children}</div>;
}

export function Pill({ children, tone = "accent" }: { children: React.ReactNode; tone?: "accent" | "warn" | "danger" | "muted" | "success" }) {
  const cls = {
    accent: "bg-primary-soft text-primary-active",
    warn: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
    muted: "bg-bg-subtle text-fg-muted",
    success: "bg-success-soft text-success",
  }[tone];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold ${cls}`}>{children}</span>;
}

const btnBase = "flex h-[56px] w-full items-center justify-center gap-2 rounded-button text-[17px] font-bold transition active:scale-[0.99]";

export function PrimaryButton({ children, onClick, disabled, href }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; href?: string }) {
  const cls = `${btnBase} ${disabled ? "bg-bg-disabled text-fg-disabled" : "bg-primary text-fg-on-primary active:bg-primary-active"}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return (
    <button type="button" onClick={onClick} aria-disabled={disabled} className={cls}>
      {children}
    </button>
  );
}

export function SecondaryButton({ children, onClick, href }: { children: React.ReactNode; onClick?: () => void; href?: string }) {
  const cls = `${btnBase} h-[52px] bg-bg-subtle text-[16px] text-fg-default`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{children}</button>;
}
