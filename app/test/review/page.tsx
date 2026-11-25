import { Suspense } from "react";
import ReviewFlow from "./ReviewFlow";

export const metadata = { title: "후기 남기기 | DayPic" };

export default function ReviewPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-bg-base" />}>
      <ReviewFlow />
    </Suspense>
  );
}
