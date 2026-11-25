import { NextRequest, NextResponse } from "next/server";
import { serverError } from "@/lib/error-response";
import { fail } from "@/lib/reviews/respond";
import { checkRateLimit, getClientIp, rateLimitedResponse, rateLimiters } from "@/lib/rate-limit";
import { fetchVerified, fetchVerifiedForArtist } from "@/lib/reviews/server";
import { summarize } from "@/lib/reviews/stats";

/**
 * 공개 후기 요약. 업체가 계약을 확인한(verified) 후기만 집계한다.
 * GET /api/reviews/summary?artistId=recXXX  또는  ?vendor=위브스냅
 */
export async function GET(request: NextRequest) {
  try {
    const rl = await checkRateLimit(rateLimiters.search, `ip:${getClientIp(request)}`);
    if (!rl.ok) return rateLimitedResponse(rl);

    const artistId = request.nextUrl.searchParams.get("artistId")?.trim() ?? "";
    const vendor = request.nextUrl.searchParams.get("vendor")?.trim().slice(0, 60) ?? "";
    if (!artistId && vendor.length < 2) {
      return fail(400, "VALIDATION", "artistId 또는 vendor 가 필요해요.");
    }

    const rows = artistId ? await fetchVerifiedForArtist(artistId) : await fetchVerified({ vendorName: vendor });
    return NextResponse.json(
      { ok: true, summary: summarize(rows) },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (error) {
    return serverError("reviews:summary", error, "후기를 불러오지 못했어요.");
  }
}
