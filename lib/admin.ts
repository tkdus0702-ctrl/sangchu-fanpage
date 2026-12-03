import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_LIFETIME = 7 * 24 * 60 * 60;
export function adminSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Admin session secret missing or too short");
  return secret;
}
function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}
function sign(payload: string) {
  return createHmac("sha256", adminSecret()).update("sangchu-admin:" + payload).digest("hex");
}
export function passwordOK(password: string) {
  return !!process.env.ADMIN_PASSWORD && equal(password, process.env.ADMIN_PASSWORD);
}
export function makeAdminToken() {
  const payload = `${Math.floor(Date.now() / 1000) + ADMIN_LIFETIME}.${randomBytes(24).toString("hex")}`;
  return `${payload}.${sign(payload)}`;
}
export async function isAdmin() {
  try {
    const session = (await cookies()).get("admin_session")?.value;
    if (!session || !process.env.ADMIN_PASSWORD) return false;
    const parts = session.split(".");
    if (parts.length !== 3) return false;
    const [expiry, nonce, signature] = parts;
    if (!/^\d{1,12}$/.test(expiry) || !/^[a-f0-9]{48}$/.test(nonce) || !/^[a-f0-9]{64}$/.test(signature)) return false;
    const now = Math.floor(Date.now() / 1000);
    const expires = Number(expiry);
    return expires > now && expires <= now + ADMIN_LIFETIME && equal(signature, sign(`${expiry}.${nonce}`));
  } catch { return false; }
}
