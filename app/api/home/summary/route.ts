import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const [schedule, songs] = await Promise.allSettled([
    supabaseAdmin.from("stream_schedule").select("id,status,title,stream_date,scheduled_time").gte("stream_date", today).order("stream_date").order("scheduled_time").limit(8),
    supabaseAdmin.from("song_play_history").select("id,title,artist,sung_at").order("sung_at", { ascending: false }).limit(5),
  ]);
  const scheduleOk = schedule.status === "fulfilled" && !schedule.value.error;
  const songsOk = songs.status === "fulfilled" && !songs.value.error;
  return NextResponse.json({
    today,
    schedules: schedule.status === "fulfilled" && scheduleOk ? schedule.value.data : null,
    songs: songs.status === "fulfilled" && songsOk ? songs.value.data : null,
  }, { headers: { "Cache-Control": scheduleOk && songsOk ? "public, s-maxage=60" : "no-store" } });
}
