import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/access";
import { getApplicantByRow } from "@/lib/sheets";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: {params: { row: string }}) {
  if (!hasAccess()) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const person = await getApplicantByRow(Number(params.row));
    if (!person) return NextResponse.json({ ok: false, error: "Application not found." }, { status: 404 });
    return NextResponse.json({ ok: true, data: person }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not load this application." }, { status: 503 });
  }
}
