import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";
const PAGE = 500;
const LIMIT = 40;
async function streams() {
  const rows = [];
  for (let i = 0; i < LIMIT; i++) {
    const { data, error } = await supabaseAdmin.from("stream_schedule")
      .select("id,status,stream_date,scheduled_time,duration_minutes,vod_id,title")
      .in("status", ["completed", "off"]).order("stream_date", { ascending: false }).order("id")
      .range(i * PAGE, (i + 1) * PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) return { rows, partial: false };
  }
  return { rows, partial: true };
}
async function plays() {
  const rows = [];
  for (let i = 0; i < LIMIT; i++) {
    const { data, error } = await supabaseAdmin.from("song_play_history")
      .select("id,song_id,title,artist,sung_at").order("sung_at", { ascending: false }).order("id")
      .range(i * PAGE, (i + 1) * PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) return { rows, partial: false };
  }
  return { rows, partial: true };
}
export async function GET() {
  try {
    const [broadcasts, songs, count] = await Promise.all([
      streams(), plays(), supabaseAdmin.from("songs").select("id", { count: "exact", head: true }),
    ]);
    if (count.error) throw count.error;
    return NextResponse.json({ broadcasts: broadcasts.rows, plays: songs.rows, songCount: count.count, partial: broadcasts.partial || songs.partial }, {
      headers: { "Cache-Control": broadcasts.partial || songs.partial ? "no-store" : "public, s-maxage=300, stale-while-revalidate=60" },
    });
  } catch (error) {
    console.error("Statistics query failed", error);
    return NextResponse.json({ error: "통계 조회에 실패했습니다." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
