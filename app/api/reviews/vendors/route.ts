import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { serverError } from "@/lib/error-response";
import { checkRateLimit, getClientIp, rateLimitedResponse, rateLimiters } from "@/lib/rate-limit";
import { NEG_EXPECTATION, NONE, normalizeVendor } from "@/lib/reviews/constants";

export type VendorCard = {
  vendor: string;
  total: number;
  aboveRate: number;
  badTop: string | null;
  goodTop: string | null;
  products: string[];
  latestAt: string;
};

/**
 * 후기 탭: 업체가 계약을 확인한 후기가 있는 업체 목록. 후기 많은 순.
 * GET /api/reviews/vendors?q=스냅&product=본식스냅
 */
export async function GET(request: NextRequest) {
  try {
    const rl = await checkRateLimit(rateLimiters.search, `ip:${getClientIp(request)}`);
    if (!rl.ok) return rateLimitedResponse(rl);

    const q = normalizeVendor(request.nextUrl.searchParams.get("q") ?? "");
    const product = request.nextUrl.searchParams.get("product") ?? "";

    const { data, error } = await getSupabaseAdmin()
      .from("reviews")
      .select("vendor_name, expectation, keywords, opposite, products, created_at")
      .eq("status", "verified")
      .order("created_at", { ascending: false })
      .limit(3000);
    if (error) throw error;

    const groups = new Map<string, NonNullable<typeof data>>();
    for (const r of data ?? []) {
      const key = normalizeVendor(r.vendor_name);
      if (q && !key.includes(q)) continue;
      if (product && !r.products.includes(product)) continue;
      groups.set(key, [...(groups.get(key) ?? []), r]);
    }

    const top = (values: string[]) => {
      const m = new Map<string, number>();
      for (const v of values) m.set(v, (m.get(v) ?? 0) + 1);
      return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    };

    const vendors: VendorCard[] = [...groups.values()]
      .map((rows) => {
        const goods: string[] = [];
        const bads: string[] = [];
        for (const r of rows) {
          const neg = r.expectation === NEG_EXPECTATION;
          const opp = r.opposite.filter((x) => x !== NONE);
          goods.push(...(neg ? opp : r.keywords));
          bads.push(...(neg ? r.keywords : opp));
        }
        const above = rows.filter((r) => r.expectation === "훨씬 기대 이상이었어요" || r.expectation === "기대 이상이었어요").length;
        return {
          vendor: rows[0].vendor_name,
          total: rows.length,
          aboveRate: Math.round((above / rows.length) * 100),
          goodTop: top(goods),
          badTop: top(bads),
          products: [...new Set(rows.flatMap((r) => r.products))],
          latestAt: rows[0].created_at,
        };
      })
      .sort((a, b) => b.total - a.total || b.latestAt.localeCompare(a.latestAt));

    return NextResponse.json(
      { ok: true, vendors, totalReviews: vendors.reduce((s, v) => s + v.total, 0) },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (error) {
    return serverError("reviews:vendors", error, "후기를 불러오지 못했어요.");
  }
}
