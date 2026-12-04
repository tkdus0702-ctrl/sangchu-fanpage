"use client";

import { useEffect, useMemo, useState } from "react";
import { aggregate, kstDay, duration, type StatsData, type Period } from "./statistics-utils";
import styles from "./statistics.module.css";

type Row = { label: string; value: number };
const number = (n: number) => n.toLocaleString("ko-KR");
const count = (n: number) => `${number(n)}회`;
const periods: [Period, string][] = [["7", "최근 7일"], ["30", "최근 30일"], ["year", "올해"], ["all", "전체"]];

function Empty() { return <p className={styles.empty}>등록된 기록이 없습니다.</p>; }
function Bars({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.map(r => r.value));
  if (!rows.length) return <Empty />;
  return <div className={styles.bars}>{rows.map((r, i) => <div key={`${r.label}-${i}`} className={styles.barRow}>
    <span>{r.label}</span><div className={styles.track} aria-hidden="true"><div className={styles.fill} style={{ width: `${r.value / max * 100}%` }} /></div><strong>{count(r.value)}</strong>
  </div>)}</div>;
}
function Monthly({ rows, minutes = false }: { rows: Row[]; minutes?: boolean }) {
  if (!rows.length) return <Empty />;
  const unit = minutes ? 60 : 1;
  const max = Math.max(1, ...rows.map(r => r.value / unit));
  const step = Math.max(1, Math.ceil(max / 4));
  const ceiling = step * 4;
  const format = minutes ? duration : count;
  return <div className={styles.chartScroll}><div className={styles.chart} style={{ minWidth: `${Math.max(250, rows.length * 49 + 48)}px` }}>
    <div className={styles.axis}>{[4,3,2,1,0].map(n => <span key={n}>{number(step*n)}{minutes ? "h" : "회"}</span>)}</div>
    <div className={styles.plot}>
      <div className={styles.gridlines} aria-hidden="true">{[0,1,2,3,4].map(n => <i key={n} />)}</div>
      <div className={styles.columns}>{rows.map(r => <div key={r.label} className={styles.column}>
        <div className={styles.columnTrack}><div className={`${styles.columnFill} ${r.value / unit === max ? styles.peak : ""}`} style={{ height: `${r.value / unit / ceiling * 100}%` }} title={`${r.label}: ${format(r.value)}`} aria-label={`${r.label}: ${format(r.value)}`}><span>{number(Math.round(r.value / unit))}</span></div></div>
        <span className={styles.monthLabel}>{r.label.slice(2)}</span>
      </div>)}</div>
    </div>
  </div></div>;
}
function SectionTitle({ english, title }: { english: string; title: string }) {
  return <div className={styles.sectionTitle}><p>{english}</p><h2>{title}</h2></div>;
}
function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className={`${styles.panel} ${styles.metric}`}><p>{label}</p><strong>{value}</strong><small>{note}</small></div>;
}

export default function StatisticsPage() {
  const [data, setData] = useState<StatsData | null>(null);
  const [today, setToday] = useState("");
  const [period, setPeriod] = useState<Period>("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const update = () => setToday(kstDay(new Date()));
    update(); const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError("");
    fetch("/api/statistics", { signal: controller.signal }).then(async r => {
      if (!r.ok) throw new Error("통계를 가져오지 못했습니다.");
      return r.json() as Promise<StatsData>;
    }).then(d => { if (!controller.signal.aborted) setData(d); })
      .catch(() => { if (!controller.signal.aborted) setError("통계 조회에 실패했습니다. 다시 조회해주세요."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [retry]);
  const s = useMemo(() => data && today ? aggregate(data, today, period) : null, [data, today, period]);
  return <main className={styles.root}>
    <div className={styles.container}>
      <header className={styles.hero}>
        <p>SANGCHU IN NUMBERS</p><h1>상츄와 함께한 시간.</h1><span>방송과 노래의 기록을 한눈에.</span>
      </header>
      <div className={styles.controls}>
        <div className={styles.periods}>{periods.map(([id,label]) => <button key={id} aria-pressed={period === id} onClick={() => setPeriod(id)}>{label}</button>)}</div>
        <button disabled={loading} onClick={() => setRetry(x => x + 1)}>{loading ? "조회 중…" : "다시 조회"}</button>
      </div>
      {loading && <p role="status" className={styles.notice}>통계 조회 중…</p>}
      {error && <p role="alert" className={styles.warning}>{error}{data ? " 이전 조회 결과를 표시합니다." : ""}</p>}
      {data?.partial && <p role="status" className={styles.warning}>조회 상한에 도달했습니다. 일부 과거 기록이 누락될 수 있습니다.</p>}
      {s && <>
        <section className={styles.section}>
          <SectionTitle english="BROADCAST OVERVIEW" title="방송 통계" />
          <div className={styles.metrics}>
            <Metric label="방송 횟수" value={count(s.count)} note="완료 기록 기준" />
            <Metric label="총 방송 시간" value={duration(s.minutes)} note={`시간 확인 ${number(s.known)}회`} />
            <Metric label="방송한 날" value={`${number(s.days)}일`} note="날짜 기준" />
            <Metric label="일평균 방송 시간" value={s.dailyAverage !== null ? duration(s.dailyAverage) : "기록 없음"} note={`길이 확인된 방송일 ${number(s.averageDays)}일 기준`} />
          </div>
          <div className={styles.panel}><h3>월별 방송 시간</h3><p className={styles.hint}>선택 기간 내 최근 최대 12개월 · 시간 단위 (막대에 마우스를 올리면 상세 시간 표시)</p><Monthly rows={s.months} minutes /></div>
          <div className={styles.two}>
            <div className={styles.panel}><h3>요일별 방송 횟수</h3><Bars rows={s.weekdays}/></div>
            <div className={styles.panel}><h3>방송 시작 시간대</h3><Bars rows={s.times}/><p className={styles.hint}>새벽 00–06시 · 오전 06–12시 · 오후 12–18시 · 저녁 18–24시</p></div>
          </div>
          <div className={styles.panel}><h3>방송 활동 요약</h3><dl className={styles.details}>{[["방송한 날", `${number(s.days)}일`],["등록된 휴방일", `${number(s.offDays)}일`],["일평균 방송 시간", s.dailyAverage !== null ? duration(s.dailyAverage) : "기록 없음"],["최장 방송", s.known ? duration(s.longest) : "기록 없음"],["최장 연속 방송일", `${number(s.streak)}일`],["하루 2회 이상 방송", `${number(s.multiDays)}일`],["길이 미등록 방송", `${number(s.count-s.known)}회`]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
        </section>
        <section className={styles.section}>
          <SectionTitle english="MUSIC OVERVIEW" title="노래 통계" />
          <div className={styles.musicMetrics}><Metric label="노래책 등록곡" value={data?.songCount == null ? "확인 불가" : `${number(data.songCount)}곡`} note="현재 전체 등록곡"/><Metric label="가창 기록" value={count(s.playCount)} note="선택 기간 기록"/></div>
          <div className={styles.two}>
            <div className={styles.panel}><h3>가장 많이 부른 노래 TOP 10</h3>{s.topSongs.length ? <ol className={styles.ranking}>{s.topSongs.map((r,i) => <li key={`${r.label}-${i}`}><span className={styles.rank}>{i+1}</span><span>{r.label}</span><strong>{count(r.value)}</strong></li>)}</ol> : <Empty/>}</div>
            <div className={styles.panel}><h3>월별 가창 기록</h3><Monthly rows={s.playMonths}/></div>
          </div>
          <div className={styles.panel}><h3>최근 가창 기록</h3>{s.recent.length ? <ul className={styles.recent}>{s.recent.map(r => <li key={r.id}><span><strong>{r.title}</strong> · {r.artist || "가수 미등록"}</span><time>{kstDay(new Date(r.sung_at))}</time></li>)}</ul> : <Empty/>}</div>
        </section>
      </>}
      <p className={styles.footer}>한국 시간 기준 · 기존 스케줄 및 가창 기록에 등록된 데이터만 집계합니다. 일평균은 같은 날짜 방송을 합산하며 휴방일과 방송 길이 미등록 날짜를 제외합니다. 방송 길이 또는 과거 기록이 누락될 수 있으며, 기록 없는 날을 휴방으로 계산하지 않습니다. 다시 조회 시 최대 5분 전 캐시가 표시될 수 있습니다.</p>
    </div>
  </main>;
}
