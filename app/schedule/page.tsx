
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Schedule = {
  id: number;
  status: "scheduled" | "completed" | "off";
  title: string | null;
  stream_date: string;
  scheduled_time: string | null;
  duration_minutes: number | null;
  vod_id: string | null;
  is_manually_edited: boolean;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function formatDuration(minutes: number | null) {
  if (minutes === null) return "시간 미등록";

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours === 0) return `${mins}분`;
  if (mins === 0) return `${hours}시간`;
  return `${hours}시간 ${mins}분`;
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState("");

  const [todayString, setTodayString] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date(2000, 0, 1));
  const [selectedDate, setSelectedDate] = useState("");
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    setTodayString(today);
    setSelectedDate(today);
    setCurrentMonth(new Date(today + "T00:00:00"));
    const timer = window.setInterval(() => setTodayString(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formDate, setFormDate] = useState(selectedDate);
  const [formTitle, setFormTitle] = useState("");
  const [formStatus, setFormStatus] = useState<
    "scheduled" | "completed" | "off"
  >("scheduled");
  const [formDuration, setFormDuration] = useState("");
  const [formTime, setFormTime] = useState("00:00");

  const fetchSchedules = useCallback(async () => {
    setLoadError("");
    try {
      const response = await fetch("/api/schedule", {
        cache: "no-store",
      });
      const result = await response.json();

      if (!response.ok || !result.success || !Array.isArray(result.schedules)) throw new Error("조회 실패");
      setSchedules(result.schedules);
    } catch (error) {
      console.error("방송 일정 조회 실패:", error);
      setLoadError("방송 기록을 불러오지 못했습니다. 다시 조회해 주세요.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const checkAdmin = () => {
      fetch("/api/admin-check", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => setIsAdmin(data.success))
        .catch(() => setIsAdmin(false));
    };

    fetchSchedules();
    checkAdmin();

    window.addEventListener("admin-status-change", checkAdmin);

    return () => {
      window.removeEventListener("admin-status-change", checkAdmin);
    };
  }, [fetchSchedules]);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((firstDay + lastDate) / 7) * 7;

    return Array.from({ length: total }, (_, index) => {
      const day = index - firstDay + 1;

      if (day < 1 || day > lastDate) return null;

      return [
        year,
        String(month + 1).padStart(2, "0"),
        String(day).padStart(2, "0"),
      ].join("-");
    });
  }, [year, month]);

  const byDate = useMemo(() => {
    const map = new Map<string, Schedule[]>();
    for (const item of schedules) {
      const list = map.get(item.stream_date) ?? [];
      list.push(item);
      map.set(item.stream_date, list);
    }
    for (const list of map.values()) list.sort((a,b) => (a.scheduled_time ?? "99:99").localeCompare(b.scheduled_time ?? "99:99"));
    return map;
  }, [schedules]);
  const selectedSchedules = byDate.get(selectedDate) ?? [];
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthRecords = schedules.filter(item => item.stream_date.startsWith(monthPrefix + "-"));
  const completed = monthRecords.filter(item => item.status === "completed");
  const broadcastDays = new Set(completed.map(item => item.stream_date));
  const activeDays = new Set(monthRecords.filter(item => item.status !== "off").map(item => item.stream_date));
  const offDays = new Set(monthRecords.filter(item => item.status === "off" && !activeDays.has(item.stream_date)).map(item => item.stream_date));
  const totalMinutes = completed.reduce((sum,item) => sum + (item.duration_minutes ?? 0), 0);
  const missingDuration = completed.filter(item => item.duration_minutes === null).length;
  const statusLabel = (item: Schedule) => item.status === "off" ? "휴방" : item.status === "completed" ? "완료" : "예정";
  const eventTitle = (item: Schedule) => item.status === "off" ? "휴방" : item.title || (item.status === "completed" ? "방송 기록" : "예정 방송");
  const eventColor = (item: Schedule) => item.status === "off" ? "border-[#a3a3a3] bg-[#f0f0f0] text-[#555]" : item.status === "completed" ? "border-[#77994c] bg-[#e8f0da] text-[#416b36]" : "border-[#c4a044] bg-[#fff3ce] text-[#765a19]";
  function goToday() {
    if (!todayString) return;
    setCurrentMonth(new Date(todayString + "T00:00:00"));
    setSelectedDate(todayString);
  }

  function openAddModal() {
    setEditingId(null);
    setFormDate(selectedDate);
    setFormTitle("");
    setFormStatus("scheduled");
    setFormDuration("");
    setFormTime("00:00");
    setModalOpen(true);
  }

  function openEditModal(item: Schedule) {
    setEditingId(item.id);
    setFormDate(item.stream_date);
    setFormTitle(item.title ?? "");
    setFormStatus(item.status);
    setFormDuration(
      item.duration_minutes === null
        ? ""
        : String(item.duration_minutes)
    );
    setFormTime(item.scheduled_time?.slice(0, 5) ?? "00:00");
    setModalOpen(true);
  }

  async function syncSoopVods() {
    if (syncing) return;

    if (!confirm("SOOP 다시보기를 동기화할까요?")) return;

    setSyncing(true);
    setSyncMessage("");

    try {
      const response = await fetch("/api/schedule/sync", {
        method: "POST",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message ?? "동기화에 실패했습니다.");
        return;
      }

      await fetchSchedules();

      setSyncMessage(
        `동기화 완료! VOD ${result.totalVods}개 · 일정 연결 ${result.matchedCount}개 · 신규 방송 ${result.insertedCount}개 · 자동 휴방 ${result.offCount}개`
      );
    } catch (error) {
      console.error("SOOP 동기화 실패:", error);
      alert("동기화 중 오류가 발생했습니다.");
    } finally {
      setSyncing(false);
    }
  }

  async function saveSchedule() {
    if (!formDate) {
      alert("날짜를 선택해주세요.");
      return;
    }

    const duration =
      formDuration.trim() === "" ? null : Number(formDuration);

    if (
      duration !== null &&
      (!Number.isInteger(duration) || duration < 0)
    ) {
      alert("방송 시간은 0 이상의 분 단위 숫자로 입력해주세요.");
      return;
    }

    const body = {
      id: editingId,
      status: formStatus,
      title: formTitle.trim() || null,
      stream_date: formDate,
      scheduled_time: formTime || null,
      duration_minutes: duration,
    };

    try {
      const response = await fetch("/api/schedule", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message ?? "저장에 실패했습니다.");
        return;
      }

      setModalOpen(false);
      setSelectedDate(formDate);
      setCurrentMonth(new Date(formDate + "T00:00:00"));
      await fetchSchedules();
    } catch {
      alert("저장 중 오류가 발생했습니다.");
    }
  }

  async function deleteSchedule(id: number) {
    if (!confirm("이 방송 기록을 삭제할까요?")) return;

    try {
      const response = await fetch("/api/schedule", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        alert(result.message ?? "삭제에 실패했습니다.");
        return;
      }

      await fetchSchedules();
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    }
  }

  function moveMonth(amount: number) {
    const next = new Date(year, month + amount, 1);
    setCurrentMonth(next);
    setSelectedDate(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-01`);
  }

  if (!todayString || !selectedDate) return <div className="p-8 text-center text-[#416b36]">방송 일정을 준비하는 중...</div>;

  return (
    <div className="min-h-screen bg-[#f7f9e9] px-3 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[1280px]">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.24em] text-[#71874f]">SANGCHU STREAM</p>
            <h1 className="mt-1 text-3xl font-black text-[#416b36] sm:text-4xl">방송 일정</h1>
            <p className="mt-1 text-sm text-[#61754f]">유상츄의 방송 일정과 지난 방송 기록</p>
          </div>
          <a href="https://www.sooplive.com/station/hiyam2411" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#dce8c6] bg-white px-4 py-2 text-sm font-bold text-[#416b36]">SOOP 방송국 ↗</a>
        </header>
        <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          {[
            { label: "이번 달 방송", value: `${completed.length}회`, note: "완료된 방송" },
            { label: "총 방송 시간", value: formatDuration(totalMinutes), note: missingDuration ? `시간 미등록 ${missingDuration}건 제외` : "등록된 방송 시간" },
            { label: "방송한 날", value: `${broadcastDays.size}일`, note: "날짜 기준" },
            { label: "휴방일", value: `${offDays.size}일`, note: "등록된 휴방 기준" },
          ].map(card => <div key={card.label} className="min-w-0 rounded-xl border border-[#dce8c6] bg-white p-3 sm:p-4">
            <p className="text-xs font-bold text-[#61754f]">{card.label}</p>
            <p className="mt-1 text-xl font-black text-[#416b36] sm:text-2xl">{loading || loadError ? "—" : card.value}</p>
            <p className="mt-1 text-xs text-[#61754f]">{card.note}</p>
          </div>)}
        </div>
        {loadError && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#fff3ce] p-3 text-sm text-[#765a19]">{loadError}<button onClick={() => {setLoading(true); void fetchSchedules();}} className="font-bold underline">다시 조회</button></div>}
        <div className="overflow-hidden rounded-2xl border border-[#dce8c6] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dce8c6] p-3 sm:p-5">
            <div className="flex items-center gap-2 sm:gap-4">
              <button aria-label="이전 달" onClick={() => moveMonth(-1)} className="rounded-lg border border-[#dce8c6] px-3 py-2 font-bold text-[#416b36] hover:bg-[#edf3df]">‹</button>
              <h2 className="text-lg font-black text-[#416b36] sm:text-2xl">{year}년 {month + 1}월</h2>
              <button aria-label="다음 달" onClick={() => moveMonth(1)} className="rounded-lg border border-[#dce8c6] px-3 py-2 font-bold text-[#416b36] hover:bg-[#edf3df]">›</button>
              <button onClick={goToday} className="rounded-lg bg-[#edf3df] px-3 py-2 text-xs font-bold text-[#416b36]">오늘</button>
            </div>
            <div className="flex rounded-lg bg-[#f0f4e7] p-1">
              {([ ["calendar", "달력"], ["list", "목록"] ] as const).map(([id,label]) => <button key={id} aria-pressed={view === id} onClick={() => setView(id)} className={`rounded-md px-4 py-2 text-xs font-bold ${view === id ? "bg-white text-[#416b36] shadow-sm" : "text-[#61754f]"}`}>{label}</button>)}
            </div>
          </div>
          {view === "calendar" ? (
            <div className="grid grid-cols-7 gap-px bg-[#e2e9d5]">
              {WEEKDAYS.map((day,index) => <div key={day} className={`bg-[#f5f7ee] py-3 text-center text-sm font-bold ${index === 0 ? "text-[#a94444]" : index === 6 ? "text-[#365e9a]" : "text-[#61754f]"}`}>{day}</div>)}
              {calendarDays.map((date,index) => {
                if (!date) return <div key={`empty-${index}`} className="min-h-20 bg-[#f5f7f0] sm:min-h-28" />;
                const daySchedules = byDate.get(date) ?? [];
                const isSelected = selectedDate === date;
                const isToday = todayString === date;
                return <button key={date} onClick={() => setSelectedDate(date)} aria-pressed={isSelected} aria-label={`${date}, 기록 ${daySchedules.length}건`} className={`relative flex min-h-20 min-w-0 flex-col gap-1 p-1 text-left sm:min-h-28 sm:p-2 ${isSelected ? "z-10 bg-[#f0f5e1] ring-2 ring-inset ring-[#77994c]" : "bg-white hover:bg-[#f7f9f0]"}`}>
                  <span className="flex items-center justify-between gap-1">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold sm:text-sm ${isToday ? "bg-[#416b36] text-white" : "text-[#416b36]"}`}>{Number(date.slice(-2))}</span>
                    {isToday && <span className="hidden text-[10px] font-bold text-[#416b36] md:inline">TODAY</span>}
                  </span>
                  {daySchedules.slice(0,2).map(item => <span key={item.id} title={`${statusLabel(item)} · ${eventTitle(item)}`} className={`block min-w-0 rounded border-l-2 px-1 py-1 text-[10px] leading-tight sm:px-2 sm:text-xs ${eventColor(item)}`}>
                    <span className="block truncate font-bold">{item.status !== "off" && item.scheduled_time ? item.scheduled_time.slice(0,5) + " " : ""}{statusLabel(item)}</span>
                    {item.status !== "off" && <span className="hidden truncate sm:block">{eventTitle(item)}</span>}
                  </span>)}
                  {daySchedules.length > 2 && <span className="text-[10px] font-bold text-[#61754f]">+{daySchedules.length-2}건</span>}
                </button>;
              })}
            </div>
          ) : (
            <div className="divide-y divide-[#e2e9d5]">
              {calendarDays.filter((date): date is string => Boolean(date && byDate.has(date))).map(date => <button key={date} onClick={() => {setSelectedDate(date); document.getElementById("schedule-detail")?.scrollIntoView({behavior:"smooth",block:"start"});}} aria-pressed={selectedDate===date} className={`flex w-full items-start gap-3 p-3 text-left sm:p-4 ${selectedDate===date?"bg-[#edf3df]":"hover:bg-[#f7f9f0]"}`}>
                <span className="w-16 shrink-0 text-sm font-black text-[#416b36]">{Number(date.slice(-2))}일 ({WEEKDAYS[new Date(date+"T00:00:00").getDay()]})</span>
                <span className="min-w-0 flex-1 space-y-2">{(byDate.get(date) ?? []).map(item => <span key={item.id} className="flex flex-wrap items-center gap-2 text-sm text-[#416b36]"><span className={`rounded border-l-2 px-2 py-1 text-xs font-bold ${eventColor(item)}`}>{statusLabel(item)}</span>{item.status!=="off" && <span className="font-bold">{item.scheduled_time?.slice(0,5) ?? "시간 미정"}</span>}<span className="min-w-0 break-words">{eventTitle(item)}</span></span>)}</span>
              </button>)}
              {!monthRecords.length && <p className="p-8 text-center text-sm text-[#61754f]">{loading ? "조회 중..." : "등록된 기록이 없습니다."}</p>}
            </div>
          )}
          <div className="flex flex-wrap gap-4 p-3 text-xs font-semibold text-[#61754f] sm:px-5">
            <span className="rounded border-l-2 border-[#77994c] bg-[#e8f0da] px-2 py-1 text-[#416b36]">방송 완료</span>
            <span className="rounded border-l-2 border-[#c4a044] bg-[#fff3ce] px-2 py-1 text-[#765a19]">방송 예정</span>
            <span className="rounded border-l-2 border-[#a3a3a3] bg-[#f0f0f0] px-2 py-1 text-[#555]">휴방</span>
            <span className="ml-auto self-center">날짜를 선택하면 상세 기록을 볼 수 있어요.</span>
          </div>
        </div>

        <div id="schedule-detail" className="mt-5 scroll-mt-24 rounded-2xl border border-[#dce8c6] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-widest text-[#9ab477]">
                SELECTED DATE
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#416b36]">
                {Number(selectedDate.slice(5, 7))}월{" "}
                {Number(selectedDate.slice(8, 10))}일 {WEEKDAYS[new Date(selectedDate + "T00:00:00").getDay()]}요일
              </h2>
            </div>

            {isAdmin && (
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={syncSoopVods}
                  disabled={syncing}
                  className="rounded-full border border-[#dce8c6] bg-white px-5 py-3 text-sm font-bold text-[#63824c] shadow-sm hover:bg-[#f7f9f0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {syncing ? "⏳ 동기화 중..." : "📡 SOOP 동기화"}
                </button>

                <button
                  onClick={openAddModal}
                  className="rounded-full bg-[#8caf59] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#739b45]"
                >
                  + 방송 기록 추가
                </button>
              </div>
            )}
          </div>

          {syncMessage && (
            <p className="mb-4 rounded-xl bg-[#edf5df] px-4 py-3 text-sm font-bold text-[#63824c]">
              {syncMessage}
            </p>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-[#82936e]">
              방송 기록을 불러오는 중...
            </p>
          ) : selectedSchedules.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f9f0] py-12 text-center">
              <p className="text-3xl">🌱</p>
              <p className="mt-3 font-bold text-[#6f845c]">
                등록된 방송 기록이 없어요.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedSchedules.map((item) => (
                <div
                  key={item.id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 ${
                    item.status === "off"
                      ? "bg-[#eeeeee]"
                      : "bg-[#f7f9f0]"
                  }`}
                >
                  <div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        item.status === "completed"
                          ? "bg-[#e4efd5] text-[#628744]"
                          : item.status === "off"
                            ? "bg-[#e5e5e5] text-[#777777]"
                            : "bg-[#fff2c9] text-[#a48635]"
                      }`}
                    >
                      {item.status === "completed"
                        ? "방송 완료"
                        : item.status === "off"
                          ? "휴방"
                          : "방송 예정"}
                    </span>

                    <h3
                      className={`mt-3 font-bold ${
                        item.status === "off"
                          ? "text-[#777777]"
                          : "text-[#416b36]"
                      }`}
                    >
                      {item.title ||
                        (item.status === "completed"
                          ? "방송 기록"
                          : "예정 방송")}
                    </h3>

                    {item.status !== "off" && item.scheduled_time && (
                      <p className="mt-1 text-sm font-bold text-[#8caf59]">
                        {item.status === "completed" ? "방송 시작" : "예정 시간"} · {item.scheduled_time.slice(0, 5)}
                      </p>
                    )}

                    {item.status === "completed" && (
                      <p className="mt-1 text-sm text-[#82936e]">
                        방송 시간 · {formatDuration(item.duration_minutes)}
                      </p>
                    )}

                    {item.vod_id && (
                      <p className="mt-1 text-xs text-[#a0ad91]">
                        SOOP 자동 수집 기록
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                  {item.status === "completed" && item.vod_id && (
                    <a href={`https://vod.sooplive.com/player/${encodeURIComponent(item.vod_id)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#416b36] px-4 py-2 text-xs font-bold text-white">다시보기 ↗</a>
                  )}
                  {isAdmin && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="rounded-full border border-[#dce8c6] px-4 py-2 text-xs font-bold text-[#63824c] hover:bg-white"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => deleteSchedule(item.id)}
                        className="rounded-full border border-rose-100 px-4 py-2 text-xs font-bold text-rose-400 hover:bg-white"
                      >
                        삭제
                      </button>
                    </div>
                  )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {modalOpen && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-black/40 p-4">
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-[#f7f9e9] p-5 shadow-xl">
              <h2 className="text-2xl font-black text-[#416b36]">
                {editingId ? "방송 기록 수정" : "방송 기록 추가"}
              </h2>

              <div className="mt-6 space-y-4">
                <label className="block text-sm font-bold text-[#617750]">
                  방송 날짜
                  <input
                    type="date"
                    value={formDate}
                    onChange={(event) => setFormDate(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#dce8c6] bg-white p-3 outline-none focus:border-[#8caf59]"
                  />
                </label>

                <label className="block text-sm font-bold text-[#617750]">
                  예정 방송 시간 (선택)
                  <input
                    type="time"
                    value={formTime}
                    onChange={(event) => setFormTime(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#dce8c6] bg-white p-3 outline-none focus:border-[#8caf59]"
                  />
                </label>

                <label className="block text-sm font-bold text-[#617750]">
                  방송 제목 (선택)
                  <input
                    value={formTitle}
                    onChange={(event) => setFormTitle(event.target.value)}
                    placeholder="방송 제목을 입력해주세요."
                    className="mt-2 w-full rounded-xl border border-[#dce8c6] bg-white p-3 outline-none focus:border-[#8caf59]"
                  />
                </label>

                <label className="block text-sm font-bold text-[#617750]">
                  구분
                  <select
                    value={formStatus}
                    onChange={(event) =>
                      setFormStatus(
                        event.target.value as
                          | "scheduled"
                          | "completed"
                          | "off"
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-[#dce8c6] bg-white p-3 outline-none focus:border-[#8caf59]"
                  >
                    <option value="scheduled">방송 예정</option>
                    <option value="completed">방송 완료</option>
                    <option value="off">휴방</option>
                  </select>
                </label>

                {formStatus === "completed" && (
                  <label className="block text-sm font-bold text-[#617750]">
                    방송 시간 (분)
                    <input
                      type="number"
                      min="0"
                      value={formDuration}
                      onChange={(event) =>
                        setFormDuration(event.target.value)
                      }
                      placeholder="예: 332"
                      className="mt-2 w-full rounded-xl border border-[#dce8c6] bg-white p-3 outline-none focus:border-[#8caf59]"
                    />
                  </label>
                )}
              </div>

              <div className="mt-7 flex gap-3">
                <button
                  onClick={() => setModalOpen(false)}
                  className="flex-1 rounded-full border border-[#dce8c6] py-3 text-sm font-bold text-[#71845f]"
                >
                  취소
                </button>
                <button
                  onClick={saveSchedule}
                  className="flex-1 rounded-full bg-[#8caf59] py-3 text-sm font-bold text-white hover:bg-[#739b45]"
                >
                  저장하기
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
