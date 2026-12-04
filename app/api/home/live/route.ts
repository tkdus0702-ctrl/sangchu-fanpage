import { NextResponse } from "next/server";

const SOOP_API_URL = "https://api-channel.sooplive.com/v1.1/channel/hiyam2411/home/section/broad";

export async function GET(request: Request) {
  const fresh = new URL(request.url).searchParams.get("refresh") === "1";
  try {
    const response = await fetch(SOOP_API_URL, {
      headers: { Accept: "application/json", ...(fresh ? { "Cache-Control": "no-cache" } : {}) },
      ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: 60 } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("SOOP response error");
    const text = await response.text();
    const data = text.trim() ? JSON.parse(text) : null;
    const status = !text.trim() ? "offline" : data?.broadNo && data?.broadStart ? "live" : "unknown";
    return NextResponse.json({ status, title: status === "live" && typeof data?.broadTitle === "string" ? data.broadTitle : null }, {
      headers: { "Cache-Control": fresh || status === "unknown" ? "no-store" : "public, s-maxage=60" },
    });
  } catch {
    return NextResponse.json({ status: "unknown", title: null }, { headers: { "Cache-Control": "no-store" } });
  }
}
