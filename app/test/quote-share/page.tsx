"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Download } from "lucide-react";
import { Page, PageTitle, PrimaryButton } from "../components/ui";

export default function QuoteSharePage() {
  const cardRef = useRef<HTMLElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    if (!cardRef.current) return;
    setSaving(true);
    setError("");
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const a = document.createElement("a");
      a.href = url;
      a.download = "gobom-quote.png";
      a.click();
    } catch {
      setError("이미지를 만들지 못했어요. 화면을 캡처해서 공유해주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Page cta={<PrimaryButton onClick={save} disabled={saving}><Download size={18} aria-hidden /> {saving ? "만드는 중…" : "이미지 저장하기"}</PrimaryButton>}>
      <PageTitle back="/test/quote-compare" eyebrow="공유" title="비교 결과를 공유해보세요" desc="예비 신랑이나 부모님께 보내기 좋게 한 장으로 정리했어요." />

      <article ref={cardRef} className="mx-auto flex w-full max-w-[360px] flex-col gap-5 rounded-card bg-bg-base p-6 shadow-card ring-1 ring-border-default">
        <div className="flex items-center justify-between">
          <span className="text-[18px] font-bold tracking-[-0.04em]">
            고<span className="text-primary">봄</span>
          </span>
          <span className="text-[12px] text-fg-muted">AI 견적 비교</span>
        </div>

        <div>
          <p className="text-[13px] text-fg-muted">본식스냅 · 3곳 비교</p>
          <h2 className="mt-1 text-[26px] font-bold leading-[1.3]">
            데이즈 견적이<br />가장 명확해요
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {[["확인됨", "8"], ["확인 필요", "1"], ["미확인", "4"]].map(([l, v]) => (
            <div key={l} className="rounded-button bg-bg-subtle py-3">
              <p className="text-[11px] text-fg-muted">{l}</p>
              <p className="text-[18px] font-bold">{v}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 rounded-button bg-warning-soft p-4">
          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-warning">
            <AlertTriangle size={15} aria-hidden /> 계약 전에 확인할 것
          </span>
          {["계약서 제공 여부", "추가 비용 발생 가능성", "실제 촬영 작가 공개 여부"].map((t) => (
            <span key={t} className="text-[14px]">· {t}</span>
          ))}
        </div>

        <p className="border-t border-border-default pt-4 text-center text-[13px] text-fg-muted">
          견적은 AI가 비교하고, 선택은 진짜 후기로 · 고봄
        </p>
      </article>

      <p role="alert" className="min-h-6 text-center text-[14px] text-danger">{error}</p>
    </Page>
  );
}
