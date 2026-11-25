import type { NextRequest } from "next/server";
import { getAuthSession } from "@/lib/auth-helpers";
import { getSupabaseAdmin } from "@/lib/supabase";
import { normalizeVendor } from "./constants";

export type OwnerArtist = { id: string; name: string };

/** 로그인한 작가 본인의 artists 행. 없으면 null */
export async function getOwnerArtist(req: NextRequest): Promise<OwnerArtist | null> {
  const session = await getAuthSession(req);
  const supabase = getSupabaseAdmin();
  if (session.artistId) {
    const { data } = await supabase.from("artists").select("id, name").eq("id", session.artistId).maybeSingle();
    if (data) return data;
  }
  if (!session.kakaoId) return null;
  const { data } = await supabase.from("artists").select("id, name").eq("kakao_id", session.kakaoId).maybeSingle();
  return data ?? null;
}

export function belongsTo(artist: OwnerArtist, row: { artist_id: string | null; vendor_name: string }): boolean {
  return row.artist_id === artist.id || normalizeVendor(row.vendor_name) === normalizeVendor(artist.name);
}

/** 작가에게는 연락처 뒷자리 4개만 보여준다 (계약 명단 대조용) */
export function maskPhone(digits: string): string {
  return digits.length >= 4 ? `···-${digits.slice(-4)}` : "···";
}
