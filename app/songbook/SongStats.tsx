"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type PlayRecord = {
  id: number;
  queue_id: number | null;
  song_id: string | number | null;
  title: string;
  artist: string;
  sung_at: string;
};

type Period = "7" | "30" | "all";

type Props = {
  isAdmin: boolean;
};

const formatDate = (value: string) =>
  new Date(value).toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function SongStats({ isAdmin }: Props) {
  const [records, setRecords] = useState<PlayRecord[]>([]);
  const [period, setPeriod] = useState<Period>("7");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/song-play-history", {
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "기록을 불러오지 못했습니다.");
      }
      const rows = Array.isArray(result)
  ? result
  : result.history ?? result.records ?? result.data ?? [];
      setRecords(rows);
    } catch (error) {
      console.error(error);
      alert("노래 기록을 불러오지 못했어요.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRecords();
  }, [fetchRecords]);

  const filteredRecords = useMemo(() => {
    if (period === "all") return records;
    const days = Number(period);
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return records.filter((record) => new Date(record.sung_at).getTime() >= cutoff);
  }, [records, period]);

  const ranking = useMemo(() => {
    const grouped = new Map<string, { title: string; artist: string; count: number; latest: string }>();
    for (const record of filteredRecords) {
      const key = `${record.title.trim().toLowerCase()}|||${record.artist.trim().toLowerCase()}`;
      const current = grouped.get(key);
      if (current) {
        current.count += 1;
        if (new Date(record.sung_at).getTime() > new Date(current.latest).getTime()) {
          current.latest = record.sung_at;
        }
      } else {
        grouped.set(key, {
          title: record.title,
          artist: record.artist,
          count: 1,
          latest: record.sung_at,
        });
      }
    }
    return [...grouped.values()].sort(
      (a, b) => b.count - a.count || new Date(b.latest).getTime() - new Date(a.latest).getTime()
    );
  }, [filteredRecords]);

  const addRecord = async () => {
    const title = prompt("노래 제목을 입력해주세요.");
    if (!title?.trim()) return;
    const artist = prompt("가수를 입력해주세요.");
    if (!artist?.trim()) return;
    const dateInput = prompt(
      "부른 날짜와 시간 (예: 2026-12-02T14:30)\n비워두면 현재 시간으로 저장합니다."
    );
    if (dateInput === null) return;

    const payload: Record<string, unknown> = {
      title: title.trim(),
      artist: artist.trim(),
    };
    if (dateInput.trim()) {
      const parsed = new Date(dateInput);
      if (Number.isNaN(parsed.getTime())) {
        alert("날짜 형식이 올바르지 않습니다.");
        return;
      }
      payload.sung_at = parsed.toISOString();
    }

    setSaving(true);
    try {
      const response = await fetch("/api/song-play-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "저장 실패");
      await fetchRecords();
    } catch (error) {
      console.error(error);
      alert("기록을 추가하지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const editRecord = async (record: PlayRecord) => {
    const title = prompt("노래 제목", record.title);
    if (title === null || !title.trim()) return;
    const artist = prompt("가수", record.artist);
    if (artist === null || !artist.trim()) return;
    const dateValue = new Date(record.sung_at);
    const localDate = new Date(
      dateValue.getTime() - dateValue.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);
    const dateInput = prompt("부른 날짜와 시간 (YYYY-MM-DDTHH:mm)", localDate);
    if (dateInput === null) return;
    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
      alert("날짜 형식이 올바르지 않습니다.");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/song-play-history", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: record.id,
          title: title.trim(),
          artist: artist.trim(),
          sung_at: parsed.toISOString(),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "수정 실패");
      await fetchRecords();
    } catch (error) {
      console.error(error);
      alert("기록을 수정하지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const deleteRecord = async (record: PlayRecord) => {
    if (!confirm(`"${record.title}" 기록을 삭제할까요?`)) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/song-play-history?id=${record.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "삭제 실패");
      await fetchRecords();
    } catch (error) {
      console.error(error);
      alert("기록을 삭제하지 못했어요.");
    } finally {
      setSaving(false);
    }
  };

  const uniqueSongs = new Set(
    filteredRecords.map((r) => `${r.title.trim().toLowerCase()}|||${r.artist.trim().toLowerCase()}`)
  ).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#416b36]">노래 통계</h2>
          <p className="mt-1 text-sm text-[#82936e]">
            실제 완료 처리된 노래 기록을 기준으로 집계합니다. (12월 1일 이후 기록)
          </p>
        </div>
        {isAdmin && (
          <button
            type="button"
            onClick={addRecord}
            disabled={saving}
            className="rounded-xl bg-[#8caf59] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#739b45] disabled:opacity-50"
          >
            + 기록 추가
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ["7", "최근 7일"],
          ["30", "최근 30일"],
          ["all", "전체 기간"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setPeriod(value)}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              period === value
                ? "bg-[#8caf59] text-white"
                : "border border-[#dce8c6] bg-white text-[#82936e] hover:bg-[#f7f9f0]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#dce8c6] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#82936e]">총 부른 횟수</p>
          <p className="mt-2 text-3xl font-extrabold text-[#416b36]">{filteredRecords.length.toLocaleString("ko-KR")}</p>
        </div>
        <div className="rounded-2xl border border-[#dce8c6] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#82936e]">부른 곡 수</p>
          <p className="mt-2 text-3xl font-extrabold text-[#416b36]">{uniqueSongs.toLocaleString("ko-KR")}</p>
        </div>
        <div className="rounded-2xl border border-[#dce8c6] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#82936e]">가장 많이 부른 곡</p>
          <p className="mt-2 truncate text-lg font-extrabold text-[#416b36]">
            {ranking[0]?.title ?? "-"}
          </p>
          <p className="text-xs text-[#82936e]">{ranking[0]?.artist ?? "기록 없음"}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-[#dce8c6] bg-white shadow-sm">
          <div className="border-b border-[#e7eedc] px-5 py-4">
            <h3 className="font-extrabold text-[#416b36]">곡별 순위</h3>
          </div>
          {loading ? (
            <p className="p-6 text-sm text-[#82936e]">불러오는 중...</p>
          ) : ranking.length === 0 ? (
            <p className="p-6 text-sm text-[#82936e]">아직 기록이 없습니다.</p>
          ) : (
            <ol className="divide-y divide-[#edf2e6]">
              {ranking.map((item, index) => (
                <li key={`${item.title}-${item.artist}`} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-7 shrink-0 text-center font-extrabold text-[#8caf59]">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#416b36]">{item.title}</p>
                    <p className="truncate text-xs text-[#82936e]">{item.artist}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#f1f6e9] px-3 py-1 text-sm font-bold text-[#638443]">
                    {item.count}회
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#dce8c6] bg-white shadow-sm">
          <div className="border-b border-[#e7eedc] px-5 py-4">
            <h3 className="font-extrabold text-[#416b36]">최근 부른 노래</h3>
          </div>
          {loading ? (
            <p className="p-6 text-sm text-[#82936e]">불러오는 중...</p>
          ) : filteredRecords.length === 0 ? (
            <p className="p-6 text-sm text-[#82936e]">아직 기록이 없습니다.</p>
          ) : (
            <ul className="max-h-[620px] divide-y divide-[#edf2e6] overflow-y-auto">
              {filteredRecords.slice(0, 30).map((record) => (
                <li key={record.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-[#416b36]">{record.title}</p>
                    <p className="truncate text-xs text-[#82936e]">{record.artist}</p>
                    <p className="mt-1 text-[11px] text-[#9aaa8a]">{formatDate(record.sung_at)}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => editRecord(record)}
                        disabled={saving}
                        className="rounded-lg border border-[#dce8c6] px-2.5 py-1.5 text-xs font-semibold text-[#638443] hover:bg-[#f7f9f0] disabled:opacity-50"
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRecord(record)}
                        disabled={saving}
                        className="rounded-lg border border-red-100 px-2.5 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 disabled:opacity-50"
                      >
                        삭제
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void fetchRecords()}
          disabled={loading || saving}
          className="rounded-xl border border-[#dce8c6] bg-white px-4 py-2 text-sm font-semibold text-[#82936e] hover:bg-[#f7f9f0] disabled:opacity-50"
        >
          새로고침
        </button>
      </div>
    </div>
  );
}
