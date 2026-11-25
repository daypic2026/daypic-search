"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn } from "next-auth/react";
import { useMe } from "@/lib/queries/me";

/** 고봄 전용 헤더. 로그인은 카카오 하나로 간단하게. */
export default function GobomHeader() {
  const pathname = usePathname();
  const { data: me, isLoading } = useMe();

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-border-default bg-bg-base/95 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[720px] items-center justify-between px-5">
        <Link href="/test" className="text-[20px] font-bold tracking-[-0.04em] text-fg-default">
          고<span className="text-primary">봄</span>
        </Link>
        {!isLoading &&
          (me?.isLoggedIn ? (
            <Link href="/test/mypage" className="text-[14px] font-semibold text-fg-muted">
              {me.name ? `${me.name}님` : "마이"}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => signIn("kakao", { callbackUrl: pathname || "/test" })}
              className="flex h-9 items-center rounded-full bg-[#FEE500] px-4 text-[13px] font-semibold text-[#191919]"
            >
              카카오로 시작
            </button>
          ))}
      </div>
    </header>
  );
}
