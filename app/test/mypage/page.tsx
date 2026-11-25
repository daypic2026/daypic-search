"use client";

import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import { ChevronRight, MessageSquareHeart } from "lucide-react";
import { useMe } from "@/lib/queries/me";
import { Card, Page, PageTitle, Section } from "../components/ui";

const dataMenu = [
  ["저장된 견적", "/test/quote-box"],
  ["견적 분석 결과", "/test/quote-result"],
  ["견적 비교 결과", "/test/quote-compare"],
];

export default function MyPage() {
  const { data: me } = useMe();
  const loggedIn = !!me?.isLoggedIn;

  return (
    <Page>
      <PageTitle eyebrow="마이" title={loggedIn ? `${me?.name ?? ""}님` : "카카오로 시작해보세요"} desc={loggedIn ? "저장한 견적과 분석 결과를 한곳에서 볼 수 있어요." : "로그인하면 견적과 분석 결과가 저장돼요."} />

      {!loggedIn && (
        <button type="button" onClick={() => signIn("kakao", { callbackUrl: "/test/mypage" })} className="flex h-[56px] items-center justify-center rounded-button bg-[#FEE500] text-[16px] font-bold text-[#191919]">
          카카오로 시작하기
        </button>
      )}

      <Link href="/test/review" className="block">
        <Card tone="accent" className="flex items-center gap-4">
          <MessageSquareHeart size={28} className="flex-none text-primary" aria-hidden />
          <span className="flex flex-1 flex-col">
            <b className="text-[16px]">결혼식을 마치셨나요?</b>
            <span className="text-[14px] text-fg-muted">1분 후기로 다음 신부님을 도와주세요</span>
          </span>
          <ChevronRight size={20} className="text-primary" aria-hidden />
        </Card>
      </Link>

      <Section title="내 데이터">
        <div className="overflow-hidden rounded-card ring-1 ring-border-default">
          {dataMenu.map(([label, href]) => (
            <Link key={label} href={href} className="flex items-center justify-between border-b border-border-default px-4 py-4 text-[15px] last:border-b-0">
              {label}
              <ChevronRight size={18} className="text-fg-subtle" aria-hidden />
            </Link>
          ))}
        </div>
      </Section>

      {loggedIn && (
        <button type="button" onClick={() => signOut({ callbackUrl: "/test" })} className="text-left text-[14px] text-fg-muted">
          로그아웃
        </button>
      )}
    </Page>
  );
}
