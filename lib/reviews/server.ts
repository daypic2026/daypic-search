import { createHash } from "crypto";
import { getSupabaseAdmin } from "@/lib/supabase";
import { normalizeVendor } from "./constants";
import type { ReviewForStats } from "./stats";

/** 공개 집계용 컬럼 (contractor_name 은 첫 글자 계산에만 쓰고 응답엔 넣지 않는다) */
const STAT_COLUMNS =
  "id, expectation, keywords, opposite, scenes, q7_type, q7_answer, summary, consent, contractor_role, contractor_name, wedding_period, products, vendor_reply, created_at, vendor_name, artist_id";

type StatRow = Omit<ReviewForStats, "writer_initial"> & {
  contractor_name: string;
  vendor_name: string;
  artist_id: string | null;
};

function toStats(rows: StatRow[]): ReviewForStats[] {
  return rows.map((r) => {
    const rest: Partial<StatRow> = { ...r };
    delete rest.contractor_name;
    delete rest.vendor_name;
    delete rest.artist_id;
    return {
      ...(rest as Omit<ReviewForStats, "writer_initial">),
      writer_initial: r.contractor_name ? r.contractor_name.trim().charAt(0) : null,
    };
  });
}

/** 작가 id 로 연결됐거나, 고객이 적은 업체 이름이 작가 이름과 같은 후기 */
export async function fetchVerifiedForArtist(artistId: string): Promise<ReviewForStats[]> {
  const supabase = getSupabaseAdmin();
  const { data: artist } = await supabase.from("artists").select("id, name").eq("id", artistId).maybeSingle();
  if (!artist) return [];
  return fetchVerified({ artistId: artist.id, vendorName: artist.name });
}

export async function fetchVerified(opts: { artistId?: string; vendorName?: string }): Promise<ReviewForStats[]> {
  const supabase = getSupabaseAdmin();
  const ors: string[] = [];
  if (opts.artistId) ors.push(`artist_id.eq.${opts.artistId}`);
  const first = opts.vendorName?.trim().split(/\s+/)[0];
  if (first) ors.push(`vendor_name.ilike.%${first.replace(/[%,()]/g, "")}%`);
  if (!ors.length) return [];

  const { data, error } = await supabase
    .from("reviews")
    .select(STAT_COLUMNS)
    .eq("status", "verified")
    .or(ors.join(","))
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw error;

  const target = opts.vendorName ? normalizeVendor(opts.vendorName) : null;
  const rows = ((data ?? []) as unknown as StatRow[]).filter(
    (r) => (opts.artistId && r.artist_id === opts.artistId) || (target && normalizeVendor(r.vendor_name) === target),
  );
  return toStats(rows);
}

export function hashIp(ip: string): string {
  return createHash("sha256").update(`${process.env.NEXTAUTH_SECRET ?? "daypic"}:${ip}`).digest("hex").slice(0, 32);
}
