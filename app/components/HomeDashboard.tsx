"use client";

import Link from "next/link";
import LatestNotices from "./LatestNotices";
import { useEffect, useRef, useState } from "react";

type Live = { status: "live" | "offline" | "unknown"; title: string | null };
type Schedule = { id: number; status: string; title: string | null; stream_date: string; scheduled_time: string | null };
type Song = { id: number; title: string; artist: string; sung_at: string };
type Summary = { today: string; schedules: Schedule[] | null; songs: Song[] | null };
const card = "rounded-2xl border border-[#dce6bd] bg-white p-5 sm:p-6";
const day = 86400000;
function kstDate() { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
function dayNumber(date: string) { return Date.parse(date + "T00:00:00Z") / day; }
function formatDate(value: string) { return value.slice(5).replace("-", "."); }

export default function HomeDashboard() {
  const [live, setLive] = useState<Live | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const refreshLive = useRef<(() => void) | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let liveBusy = false;
    async function loadLive(force = false) {
      if (document.hidden || liveBusy) return;
      liveBusy = true;
      setLiveLoading(true);
      try {
        const res = await fetch(force ? `/api/home/live?refresh=1&t=${Date.now()}` : "/api/home/live", { signal: controller.signal, ...(force ? { cache: "no-store" as const } : {}) });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) setLive(data);
      } catch { if (!controller.signal.aborted) setLive({ status: "unknown", title: null }); }
      finally { liveBusy = false; if (!controller.signal.aborted) setLiveLoading(false); }
    }
    async function loadSummary() {
      try {
        const res = await fetch("/api/home/summary", { signal: controller.signal });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!controller.signal.aborted) { setSummary(data); setFailed(false); }
      } catch { if (!controller.signal.aborted) setFailed(true); }
    }
    function refresh() { if (!document.hidden) { setToday(kstDate()); void loadLive(); } }
    function onVisible() { if (!document.hidden) { refresh(); void loadSummary(); } }
    refreshLive.current = () => { void loadLive(true); };
    refresh(); void loadSummary();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", onVisible);
    return () => { refreshLive.current = null; controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  const elapsed = today ? dayNumber(today) - dayNumber("2024-12-28") + 1 : null;
  const year = today ? Number(today.slice(0, 4)) : 0;
  const birthday = today ? `${year + (today.slice(5) > "02-16" ? 1 : 0)}-02-16` : "";
  const remaining = today ? dayNumber(birthday) - dayNumber(today) : null;
  const milestone = elapsed !== null && elapsed > 0 ? Math.ceil(elapsed / 100) * 100 : null;
  const milestoneDate = milestone === null ? "" : new Date((dayNumber("2024-12-28") + milestone - 1) * day).toISOString().slice(0, 10);
  const anniversaryYear = today ? Math.max(2025, year + (today.slice(5) > "12-28" ? 1 : 0)) : 0;
  const anniversaryDate = today ? `${anniversaryYear}-12-28` : "";
  const occasions = today && milestone !== null ? [
    { title: `데뷔 ${milestone.toLocaleString("ko-KR")}일`, date: milestoneDate },
    { title: `데뷔 ${anniversaryYear - 2024}주년`, date: anniversaryDate },
    { title: "상츄 생일", date: birthday },
  ].sort((a, b) => a.date.localeCompare(b.date)) : [];
  const status = live?.status === "live" ? "방송 중" : live?.status === "offline" ? "오프라인" : live ? "확인 불가" : "확인 중…";
  const schedules = summary?.schedules?.filter(s => !today || s.stream_date >= today).slice(0, 5);
  return (
    <section className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className={`${card} relative`}>
          <button type="button" onClick={() => refreshLive.current?.()} disabled={liveLoading} aria-label="방송 상태 새로고침" title="방송 상태 새로고침" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-lg text-[#416b36] transition hover:bg-[#edf3dd] focus-visible:outline-2 focus-visible:outline-[#416b36] disabled:opacity-50">
            <svg className={`h-4 w-4 ${liveLoading ? "motion-safe:animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 7a7 7 0 0 1 11.5-1L20 12M4 12l2.4 6A7 7 0 0 0 17.9 17"/></svg>
          </button>
          <a href="https://play.sooplive.com/hiyam2411" target="_blank" rel="noopener noreferrer" className="block rounded-lg pr-7 focus-visible:outline-2 focus-visible:outline-[#416b36]">
          <p className="text-xs font-bold tracking-widest text-[#526344]">LIVE STATUS</p>
          <p className="mt-3 text-xl font-black" aria-live="polite">{live?.status === "live" ? "● " : ""}{status} <span className="text-sm">↗</span></p>
          <p className="mt-2 break-words text-sm leading-6 text-[#526344]">{live?.title || "SOOP 방송으로 이동"}</p>
        </a>
        </div>
        <div className={card}><p className="text-xs font-bold tracking-widest text-[#526344]">DEBUT</p><p className="mt-3 text-2xl font-black tabular-nums text-[#416b36]">{elapsed === null ? "—" : `${elapsed.toLocaleString("ko-KR")}일째`}</p><p className="mt-2 text-sm">2024.12.28 · 첫날 포함</p></div>
        <div className={card}><p className="text-xs font-bold tracking-widest text-[#526344]">BIRTHDAY</p><p className="mt-3 text-2xl font-black tabular-nums text-[#416b36]">{remaining === null ? "—" : remaining === 0 ? "D-DAY" : `D-${remaining}`}</p><p className="mt-2 text-sm">2월 16일 · 생일</p></div>
      </div>
      <section className={card}>
        <h2 className="text-xl font-black text-[#416b36]">다가오는 기념일</h2>
        <p className="mt-1 text-xs text-[#526344]">한국 시간 기준 · 데뷔 당일을 1일째로 계산</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {occasions.map(event => {
            const days = dayNumber(event.date) - dayNumber(today);
            return <div key={event.title} className="rounded-xl border border-[#dce6bd] bg-[#f7f9e9] p-4">
              <p className="text-sm font-bold text-[#416b36]">{event.title}</p>
              <p className="mt-2 text-2xl font-black tabular-nums text-[#416b36]">{days === 0 ? "D-DAY" : `D-${days}`}</p>
              <p className="mt-1 text-xs text-[#526344]">{event.date.replace(/-/g, ".")}</p>
            </div>;
          })}
          {!occasions.length && <p className="text-sm text-[#526344]">기념일을 계산하는 중…</p>}
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className={card}>
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black text-[#416b36]">방송 일정</h2><Link href="/schedule" className="text-sm font-bold">전체 일정 →</Link></div>
          <div className="mt-4 divide-y divide-[#e6ebd6]">
            {schedules?.map(s => <div key={s.id} className="flex items-start gap-3 py-3"><span className="shrink-0 text-sm font-bold tabular-nums">{formatDate(s.stream_date)}</span><div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{s.title || (s.status === "off" ? "휴방" : "방송")}</p><p className="mt-1 text-xs text-[#526344]">{s.status === "off" ? "휴방" : s.status === "completed" ? "방송 완료" : "방송 예정"}{s.scheduled_time && s.status !== "off" ? ` · ${s.scheduled_time.slice(0,5)}` : ""}</p></div></div>)}
            {!schedules?.length && <p className="py-5 text-sm text-[#526344]">{failed || (summary && summary.schedules === null) ? "일정을 불러오지 못했어요." : !summary ? "일정을 불러오는 중…" : "등록된 예정 일정이 없어요."}</p>}
          </div>
        </section>
        <section className={card}>
          <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black text-[#416b36]">최근 부른 노래</h2><Link href="/songbook" className="text-sm font-bold">노래책 →</Link></div>
          <div className="mt-4 divide-y divide-[#e6ebd6]">
            {summary?.songs?.map((song, i) => <div key={song.id} className="flex items-center gap-3 py-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf3dd] text-sm font-bold text-[#416b36]">{i+1}</span><div className="min-w-0 flex-1"><p className="break-words text-sm font-bold">{song.title}</p><p className="mt-1 break-words text-xs text-[#526344]">{song.artist}</p></div></div>)}
            {!summary?.songs?.length && <p className="py-5 text-sm text-[#526344]">{failed || (summary && summary.songs === null) ? "노래 기록을 불러오지 못했어요." : !summary ? "노래 기록을 불러오는 중…" : "아직 등록된 노래 기록이 없어요."}</p>}
          </div>
        </section>
      </div>
      <LatestNotices />
    </section>
  );
}
