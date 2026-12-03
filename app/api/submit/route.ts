import { NextResponse } from "next/server";
import { hasAccess } from "@/lib/access";
import { recommendations, RUBRIC } from "@/lib/rubric";
import { saveSubmission } from "@/lib/sheets";

export async function POST(req: Request) {
  if (!hasAccess()) return NextResponse.json({ ok: false, error: "Committee sign-in required." }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || !Number.isInteger(body.applicantRow) || typeof body.applicantKey !== "string" ||
      typeof body.reviewer !== "string" || !body.reviewer.trim() || body.reviewer.length > 300 ||
      typeof body.comments !== "string" || body.comments.length > 10000 ||
      !recommendations.includes(body.recommendation) || typeof body.submissionId !== "string" ||
      !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(body.submissionId) ||
      RUBRIC.some(({ id }) => !Number.isInteger(body.scores?.[id]) || body.scores[id] < 1 || body.scores[id] > 5)) {
    return NextResponse.json({ ok: false, error: "Enter your name, a recommendation, and all eight scores." }, { status: 400 });
  }
  try {
    const { applicantRow, applicantKey, reviewer, recommendation, comments, scores, submissionId } = body;
    const saved = await saveSubmission({ applicantRow, applicantKey, reviewer, recommendation, comments, scores, submissionId });
    if (!saved) return NextResponse.json({ ok: false, error: "The roster changed. Reopen this application." }, { status: 409 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Submission could not be confirmed. Retry this review." }, { status: 503 });
  }
}
