import { NextResponse } from "next/server";

/** 디자인.md §26 envelope: { ok: false, error: { code, message } } */
export function fail(status: number, code: string, message: string) {
  return NextResponse.json({ ok: false, error: { code, message } }, { status });
}
