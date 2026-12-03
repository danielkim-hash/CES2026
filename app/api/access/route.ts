import { NextResponse } from "next/server";
import { acceptsCode, COOKIE, LIFETIME, session } from "@/lib/access";

export async function POST(req: Request) {
  const form = await req.formData();
  const requested = form.get("returnTo");
  const path = typeof requested === "string" && /^\/applicant\/[0-9]+$/.test(requested) ? requested : "/";
  if (!acceptsCode(String(form.get("code") || ""))) {
    const url = new URL(path, req.url);
    url.searchParams.set("access", "retry");
    return NextResponse.redirect(url, 303);
  }
  const response = NextResponse.redirect(new URL(path, req.url), 303);
  response.cookies.set(COOKIE, session(Date.now() + LIFETIME * 1000), {
    httpOnly: true, sameSite: "strict", secure: new URL(req.url).protocol === "https:", path: "/", maxAge: LIFETIME
  });
  return response;
}
