export type Period = "7" | "30" | "year" | "all";
export type Broadcast = { id: string | number; status: string; stream_date: string; scheduled_time: string | null; duration_minutes: number | null; vod_id: string | number | null; title: string | null };
export type Play = { id: string | number; song_id: string | number | null; title: string; artist: string | null; sung_at: string };
export type StatsData = { broadcasts: Broadcast[]; plays: Play[]; songCount: number | null; partial: boolean };
export function kstDay(date: Date) { return Number.isFinite(date.getTime()) ? new Date(date.getTime() + 9 * 3600000).toISOString().slice(0, 10) : ""; }
export function duration(value: number) { const n = Math.round(value); return `${Math.floor(n/60)}시간 ${n%60}분`; }
const dayMs = 86400000;
const dayNumber = (s: string) => Date.parse(s + "T00:00:00Z") / dayMs;
function groupMonths(dates: { date: string; value: number }[]) {
  const m = new Map<string, number>();
  for (const d of dates) { const key = d.date.slice(0,7); m.set(key, (m.get(key) || 0) + d.value); }
  return [...m].sort(([a],[b])=>a.localeCompare(b)).slice(-12).map(([label,value])=>({label,value}));
}
export function aggregate(data: StatsData, today: string, period: Period) {
  const cut = period === "all" ? "0000-01-01" : period === "year" ? today.slice(0,4)+"-01-01" : new Date((dayNumber(today)-Number(period)+1)*dayMs).toISOString().slice(0,10);
  const inRange = (d: string) => !!d && d >= cut && d <= today;
  const seen = new Set<string>();
  const b = data.broadcasts.filter(r => r.status === "completed" && inRange(r.stream_date)).filter(r => { const key = r.vod_id == null || r.vod_id === "" ? `id:${r.id}` : `vod:${r.vod_id}`; if(seen.has(key))return false; seen.add(key);return true; });
  const days = new Map<string, number>();
  for(const r of b) days.set(r.stream_date, (days.get(r.stream_date)||0)+1);
  const known = b.filter(r => typeof r.duration_minutes === "number" && Number.isFinite(r.duration_minutes) && r.duration_minutes >= 0);
  const minutes = known.reduce((a,r)=>a+r.duration_minutes!,0);
  const daily = new Map<string, { count: number; minutes: number }>();
  for (const r of known) {
    const entry = daily.get(r.stream_date) || { count: 0, minutes: 0 };
    entry.count++; entry.minutes += r.duration_minutes!; daily.set(r.stream_date, entry);
  }
  const completeDays = [...daily].filter(([date, entry]) => entry.count === days.get(date));
  const dailyAverage = completeDays.length ? completeDays.reduce((sum, [, entry]) => sum + entry.minutes, 0) / completeDays.length : null;
  const offDays = new Set(data.broadcasts.filter(r=>r.status==="off"&&inRange(r.stream_date)&&!days.has(r.stream_date)).map(r=>r.stream_date)).size;
  let streak=0,run=0,prev=-Infinity;
  for(const d of [...days.keys()].sort()){const n=dayNumber(d);run=n===prev+1?run+1:1;streak=Math.max(streak,run);prev=n;}
  const weekdays = ["월","화","수","목","금","토","일"].map((label,i)=>({label,value:b.filter(r=>(new Date(r.stream_date+"T00:00:00Z").getUTCDay()+6)%7===i).length}));
  const timeCounts = [0,0,0,0,0];
  for(const r of b){const t=r.scheduled_time; const h=t&&/^\d{2}:\d{2}/.test(t)?Number(t.slice(0,2)):NaN; timeCounts[Number.isFinite(h)&&h>=0&&h<24?Math.floor(h/6):4]++;}
  const p = data.plays.filter(r=>inRange(kstDay(new Date(r.sung_at))));
  const songs = new Map<string,{label:string;value:number}>();
  for(const r of p){const label=`${r.title} · ${r.artist || "가수 미등록"}`; const key=r.song_id==null?`text:${label.trim().toLowerCase()}`:`id:${r.song_id}`; const entry=songs.get(key); if(entry)entry.value++;else songs.set(key,{label,value:1});}
  return {dailyAverage, averageDays:completeDays.length,count:b.length,known:known.length,minutes,days:days.size,offDays,streak,multiDays:[...days.values()].filter(n=>n>=2).length,longest:known.reduce((a,r)=>Math.max(a,r.duration_minutes!),0),weekdays,times:["새벽","오전","오후","저녁","시간 미등록"].map((label,i)=>({label,value:timeCounts[i]})),months:groupMonths(known.map(r=>({date:r.stream_date,value:r.duration_minutes!}))),playCount:p.length,playMonths:groupMonths(p.map(r=>({date:kstDay(new Date(r.sung_at)),value:1}))),topSongs:[...songs.values()].sort((a,b)=>b.value-a.value||a.label.localeCompare(b.label)).slice(0,10),recent:[...p].sort((a,b)=>Date.parse(b.sung_at)-Date.parse(a.sung_at)).slice(0,10)};
}
