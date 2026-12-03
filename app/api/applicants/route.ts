import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/access";
import { getApplicants } from "@/lib/sheets";
export const dynamic = "force-dynamic";
export async function GET() {
  if (!hasAccess()) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, data: await getApplicants() }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not load the 2027–28 roster." }, { status: 503 });
  }
}
