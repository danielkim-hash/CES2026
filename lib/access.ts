import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "ces_2027_committee";
export const LIFETIME = 12 * 60 * 60;
function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
export function acceptsCode(code: string) {
  const configured = process.env.REVIEWER_ACCESS_CODE;
  return Boolean(configured && equal(code, configured));
}
export function session(expiry: number) {
  const code = process.env.REVIEWER_ACCESS_CODE;
  if (!code) throw new Error("Set the committee access code.");
  return expiry + "." + createHmac("sha256", code).update("ces-2027/" + expiry).digest("hex");
}
export function hasAccess() {
  const stored = cookies().get(COOKIE)?.value;
  if (!stored || !process.env.REVIEWER_ACCESS_CODE) return false;
  const expiry = Number(stored.split(".")[0]);
  return Number.isSafeInteger(expiry) && expiry > Date.now() && equal(session(expiry), stored);
}
