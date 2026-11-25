import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { serverError } from "@/lib/error-response";
import { fail } from "@/lib/reviews/respond";
import { belongsTo, getOwnerArtist, maskPhone } from "@/lib/reviews/owner";

/** 작가 대시보드: 내 업체로 들어온 후기 전체 (확인 대기 포함) */
export async function GET(req: NextRequest) {
  try {
    const artist = await getOwnerArtist(req);
    if (!artist) return fail(401, "UNAUTHORIZED", "작가 로그인이 필요해요.");

    const first = artist.name.trim().split(/\s+/)[0]?.replace(/[%,()]/g, "") ?? "";
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .or([`artist_id.eq.${artist.id}`, first ? `vendor_name.ilike.%${first}%` : ""].filter(Boolean).join(","))
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;

    const reviews = (data ?? [])
      .filter((r) => belongsTo(artist, r))
      .map((r) => {
        const safe: Partial<typeof r> = { ...r, contractor_phone: maskPhone(r.contractor_phone) };
        delete safe.ip_hash;
        return safe;
      });

    return NextResponse.json({ ok: true, artist, reviews });
  } catch (error) {
    return serverError("me:reviews", error, "후기를 불러오지 못했어요.");
  }
}
