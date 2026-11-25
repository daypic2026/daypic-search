import GobomHeader from "./components/GobomHeader";
import QuoteBottomNav from "./components/QuoteBottomNav";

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
