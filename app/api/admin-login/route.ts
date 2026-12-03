import { NextResponse } from "next/server";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { adminSecret, ADMIN_LIFETIME, makeAdminToken, passwordOK } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const reply = (message: string, status: number) => NextResponse.json({ success: false, message }, { status, headers: { "Cache-Control": "private, no-store" } });
export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== new URL(request.url).origin)) return reply("잘못된 요청입니다.", 403);
    const body = await request.json().catch(() => null);
    const password = body?.password;
    if (typeof password !== "string" || !password || password.length > 1024) return reply("비밀번호를 입력해주세요.", 400);
    if (!process.env.ADMIN_PASSWORD) throw new Error("Admin password missing");
    const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.trim() : "local";
    if (!ip || (ip !== "local" && !isIP(ip))) throw new Error("Client IP unavailable");
    const key = createHmac("sha256", adminSecret()).update("sangchu-login:" + ip).digest("hex");
    const { data: allowed, error } = await supabaseAdmin.rpc("sangchu_reserve_login", { p_key: key });
    if (error || typeof allowed !== "boolean") throw new Error("Login limiter unavailable");
    if (!allowed) return reply("로그인 시도가 너무 많습니다. 15분 후 다시 시도해주세요.", 429);
    if (!passwordOK(password)) return reply("비밀번호가 올바르지 않습니다.", 401);
    const { error: resetError } = await supabaseAdmin.from("sangchu_login_limits").delete().eq("ip_key", key);
    if (resetError) throw new Error("Login limiter reset failed");
    const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "private, no-store" } });
    response.cookies.set("admin_session", makeAdminToken(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: ADMIN_LIFETIME });
    return response;
  } catch {
    return reply("관리자 로그인 설정 또는 DB 연결을 확인해주세요.", 503);
  }
}
