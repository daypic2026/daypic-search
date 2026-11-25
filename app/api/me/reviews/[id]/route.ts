import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { serverError } from "@/lib/error-response";
import { checkRateLimit, rateLimitedResponse, rateLimiters } from "@/lib/rate-limit";
import { belongsTo, getOwnerArtist } from "@/lib/reviews/owner";
import type { Database } from "@/lib/database.types";

type ReviewUpdate = Database["public"]["Tables"]["reviews"]["Update"];

type Body = { action?: "verify" | "reject" | "reply"; reply?: string };

/**
 * 작가가 할 수 있는 일: 계약 확인(verify) / 계약 없음(reject) / 답글(reply).
 * 후기 내용 수정·삭제는 불가능하다.
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const artist = await getOwnerArtist(req);
    if (!artist) return NextResponse.json({ ok: false, error: "작가 로그인이 필요해요." }, { status: 401 });

    const rl = await checkRateLimit(rateLimiters.mutation, `artist:${artist.id}`);
    if (!rl.ok) return rateLimitedResponse(rl);

    const { id } = await ctx.params;
    const supabase = getSupabaseAdmin();
    const { data: row } = await supabase.from("reviews").select("id, artist_id, vendor_name, status").eq("id", id).maybeSingle();
    if (!row || !belongsTo(artist, row)) {
      return NextResponse.json({ ok: false, error: "후기를 찾을 수 없어요." }, { status: 404 });
    }

    const body = (await req.json()) as Body;
    const now = new Date().toISOString();
    let patch: ReviewUpdate;
    if (body.action === "verify") patch = { status: "verified", verified_at: now, artist_id: artist.id };
    else if (body.action === "reject") patch = { status: "rejected", verified_at: null };
    else if (body.action === "reply") {
      const reply = (body.reply ?? "").trim().slice(0, 500);
      if (!reply) return NextResponse.json({ ok: false, error: "답글을 적어주세요." }, { status: 400 });
      patch = { vendor_reply: reply, vendor_replied_at: now };
    } else {
      return NextResponse.json({ ok: false, error: "action 이 올바르지 않아요." }, { status: 400 });
    }

    const { error } = await supabase.from("reviews").update(patch).eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError("me:reviews:patch", error, "처리하지 못했어요.");
  }
}
