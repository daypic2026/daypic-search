import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { serverError } from "@/lib/error-response";
import { fail } from "@/lib/reviews/respond";
import { makeRecordId } from "@/lib/ids";
import { checkRateLimit, getClientIp, rateLimitedResponse, rateLimiters } from "@/lib/rate-limit";
import {
  CONSENTS,
  DEFAULT_FOLLOW_UP,
  EXPECTATIONS,
  FOLLOW_UPS,
  NEG_EXPECTATION,
  NEG_FOLLOW_UPS,
  NEGATIVES,
  NONE,
  PERIODS,
  POSITIVES,
  PRODUCTS,
  ROLES,
  SCENE_REASONS,
  SCENES,
  isValidPhone,
  normalizePhone,
  q7For,
} from "@/lib/reviews/constants";
import { hashIp } from "@/lib/reviews/server";

type Body = {
  artistId?: string;
  vendorName?: string;
  period?: string;
  products?: string[];
  name?: string;
  role?: string;
  phone?: string;
  privacyAgreed?: boolean;
  expectation?: string;
  keywords?: string[];
  followUps?: string[];
  opposite?: string[];
  scenes?: string[];
  sceneReasons?: string[];
  q7Answer?: string;
  summary?: string;
  consent?: string;
};

const bad = (message: string) => fail(400, "VALIDATION", message);

/** 배열이 허용 목록 안의 값만, 중복 없이, 1개 이상 들어있는지 */
function pickAll(value: unknown, allowed: readonly string[], min = 1): string[] | null {
  if (!Array.isArray(value)) return null;
  const out = [...new Set(value.filter((v): v is string => typeof v === "string"))];
  if (out.length < min || out.some((v) => !allowed.includes(v))) return null;
  return out;
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rl = await checkRateLimit(rateLimiters.review, `ip:${ip}`);
    if (!rl.ok) return rateLimitedResponse(rl);

    const b = (await request.json()) as Body;
    const supabase = getSupabaseAdmin();

    // 업체: 작가 링크로 들어왔으면 작가 이름을 쓰고, 아니면 고객이 적은 이름
    let artistId: string | null = null;
    let vendorName = (b.vendorName ?? "").trim().slice(0, 60);
    if (b.artistId) {
      const { data: artist } = await supabase.from("artists").select("id, name").eq("id", b.artistId).maybeSingle();
      if (artist) {
        artistId = artist.id;
        if (!vendorName) vendorName = artist.name;
      }
    }
    if (vendorName.length < 2) return bad("업체 이름을 적어주세요.");

    const period = b.period ?? "";
    if (!(PERIODS as readonly string[]).includes(period)) return bad("예식 시기를 골라주세요.");
    const products = pickAll(b.products, PRODUCTS);
    if (!products) return bad("촬영 종류를 골라주세요.");

    const name = (b.name ?? "").trim().slice(0, 20);
    if (name.length < 2) return bad("계약자 이름을 적어주세요.");
    const role = b.role ?? "";
    if (!(ROLES as readonly string[]).includes(role)) return bad("신부·신랑·가족 중에 골라주세요.");
    const phone = normalizePhone(b.phone ?? "");
    if (!isValidPhone(phone)) return bad("연락처를 확인해주세요.");
    if (b.privacyAgreed !== true) return bad("개인정보 수집·이용에 동의해주세요.");

    const expectation = b.expectation ?? "";
    if (!(EXPECTATIONS as readonly string[]).includes(expectation)) return bad("기대 대비 질문에 답해주세요.");
    const neg = expectation === NEG_EXPECTATION;

    const keywords = pickAll(b.keywords, neg ? NEGATIVES : POSITIVES);
    if (!keywords) return bad("키워드를 하나 이상 골라주세요.");
    const followAllowed = neg ? NEG_FOLLOW_UPS : (FOLLOW_UPS[keywords[0]] ?? DEFAULT_FOLLOW_UP)[1];
    const followUps = pickAll(b.followUps, followAllowed);
    if (!followUps) return bad("꼬리 질문에 답해주세요.");
    const oppAllowed = [...(neg ? POSITIVES : NEGATIVES), NONE];
    const opposite = pickAll(b.opposite, oppAllowed);
    if (!opposite || (opposite.includes(NONE) && opposite.length > 1)) return bad("반대쪽 질문에 답해주세요.");
    const scenes = pickAll(b.scenes, SCENES);
    if (!scenes) return bad("기억에 남는 장면을 골라주세요.");
    const sceneReasons = pickAll(b.sceneReasons, SCENE_REASONS);
    if (!sceneReasons) return bad("장면이 좋았던 이유를 골라주세요.");

    const q7 = q7For(period);
    const q7Answer = b.q7Answer ?? "";
    if (!q7.options.includes(q7Answer)) return bad("마지막 질문에 답해주세요.");

    const summary = (b.summary ?? "").trim().slice(0, 1000);
    if (summary.length < 5) return bad("정리된 후기 문장을 확인해주세요.");
    const consent = b.consent ?? "";
    if (!CONSENTS.some((c) => c.value === consent)) return bad("공개 범위를 골라주세요.");

    const id = makeRecordId();
    const { error } = await supabase.from("reviews").insert({
      id,
      artist_id: artistId,
      vendor_name: vendorName,
      source: artistId ? "artist_link" : "general",
      wedding_period: period,
      products,
      contractor_name: name,
      contractor_role: role,
      contractor_phone: phone,
      privacy_agreed_at: new Date().toISOString(),
      expectation,
      keywords,
      follow_ups: followUps,
      opposite,
      scenes,
      scene_reasons: sceneReasons,
      q7_type: q7.type,
      q7_answer: q7Answer,
      summary,
      consent,
      ip_hash: hashIp(ip),
    });

    if (error) {
      if (error.code === "23505") {
        return fail(409, "DUPLICATE", "이 연락처로 이미 이 업체 후기를 남기셨어요.");
      }
      return serverError("reviews:create", error, "후기를 저장하지 못했어요. 잠시 후 다시 시도해주세요.", 500, { dbError: true });
    }

    return NextResponse.json({ ok: true, id, status: "pending" }, { status: 201 });
  } catch (error) {
    return serverError("reviews:create", error, "후기를 저장하지 못했어요.", 500, { dbError: true });
  }
}
