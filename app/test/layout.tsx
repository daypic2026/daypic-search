import GobomHeader from "./components/GobomHeader";
import QuoteBottomNav from "./components/QuoteBottomNav";

export const metadata = {
  title: "고봄 | 견적은 AI가 비교하고, 선택은 진짜 후기로",
  description: "웨딩 촬영 견적을 붙여넣으면 AI가 비교하고, 계약 고객의 후기로 선택을 도와드려요.",
};

export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <GobomHeader />
      {children}
      <QuoteBottomNav />
    </>
  );
}
