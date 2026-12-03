"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import type {NoticePost} from "../notice/types";
export default function LatestNotices() {
  const [posts,setPosts]=useState<NoticePost[]|null>(null);
  const [error,setError]=useState(false);
  useEffect(()=>{
    const c=new AbortController();
    fetch('/api/notices?public=1',{signal:c.signal,cache:'no-store'}).then(async r=>{
      if(!r.ok) throw Error();
      const d=await r.json();
      if(!c.signal.aborted) setPosts(d.posts.slice(0,5));
    }).catch(()=>{if(!c.signal.aborted)setError(true);});
    return ()=>c.abort();
  },[]);
  return <section className="rounded-2xl border border-[#dce6bd] bg-white p-5 sm:p-6">
    <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-black text-[#416b36]">상츄의 새로운 소식</h2><Link href="/notice" className="text-sm font-bold text-[#416b36]">전체 공지 →</Link></div>
    <div className="mt-3 divide-y divide-[#e6ebd6]">{posts?.map(p=><a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 text-[#416b36] hover:underline"><span className="shrink-0 rounded-md bg-[#edf3dd] px-2 py-1 text-xs font-bold">{p.platform==='soop'?'SOOP':p.board}</span><span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.title}</span><span aria-hidden="true">↗</span></a>)}{!posts?.length&&<p className="py-3 text-sm text-[#526344]">{error?'공지를 불러오지 못했어요.':posts?'등록된 공지가 없어요.':'공지를 불러오는 중…'}</p>}</div>
  </section>;
}
