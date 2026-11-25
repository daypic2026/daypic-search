"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, Home, MessageSquareHeart, PlusCircle, User } from "lucide-react";

const navItems = [
  { label: "홈", href: "/test", icon: Home },
  { label: "견적 분석", href: "/test/quote-add", icon: PlusCircle },
  { label: "견적함", href: "/test/quote-box", icon: FolderOpen },
  { label: "후기", href: "/test/review", icon: MessageSquareHeart },
  { label: "마이", href: "/test/mypage", icon: User },
];

export default function QuoteBottomNav() {
  const pathname = usePathname();

  // 후기 남기기는 질문에만 집중하도록 탭바를 숨긴다
  if (pathname === "/test/review") return null;

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[720px] -translate-x-1/2 border-t border-border-default bg-bg-base/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="grid h-16 grid-cols-5 text-center">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = href === "/test" ? pathname === "/test" : pathname.startsWith(href);
          return (
            <Link key={label} href={href} className={`flex flex-col items-center justify-center gap-1 ${active ? "text-primary" : "text-fg-subtle"}`}>
              <Icon size={22} strokeWidth={active ? 2.4 : 1.8} aria-hidden />
              <span className="text-[11px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
