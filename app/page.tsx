import Image from "next/image";
import Link from "next/link";
import HomeDashboard from "./components/HomeDashboard";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f7f9e9] text-[#354b2d]">
      <section className="relative overflow-hidden border-b border-[#dce6bd] bg-gradient-to-br from-[#eef4d9] via-[#f7f9e9] to-[#f7edc7]">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-12 sm:px-8 md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] text-[#52713d]">YOUSANGCHU · FANPAGE</p>
            <h1 className="mt-5 text-5xl font-black tracking-tight text-[#416b36] sm:text-7xl">유상츄<span className="text-[#789a43]">.</span></h1>
            <p className="mt-4 text-lg font-semibold text-[#416b36] sm:text-xl">상츄와 모종이들의 공간</p>
            <p className="mt-3 max-w-md text-sm leading-7 text-[#526344]">오늘의 방송부터 상츄의 노래까지, 한 곳에서 만나보세요.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="https://www.sooplive.com/station/hiyam2411" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#416b36] px-5 py-3 text-sm font-bold !text-white">SOOP 방송국 ↗</a>
              <Link href="/songbook" className="rounded-xl border border-[#77964d] bg-white px-5 py-3 text-sm font-bold text-[#416b36]">노래책 →</Link>
              <Link href="/profile" className="rounded-xl px-4 py-3 text-sm font-bold text-[#416b36]">프로필 →</Link>
            </div>
          </div>
          <div className="relative mx-auto aspect-[5/4] w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/90 bg-[#e1ebc9] shadow-sm">
            <Image src="/example.png" alt="유상츄" fill sizes="(max-width: 768px) 95vw, 500px" className="object-contain" priority />
          </div>
        </div>
      </section>
      <HomeDashboard />
      <section className="mx-auto max-w-6xl px-5 pb-12 sm:px-8">
        <h2 className="mb-4 text-xl font-black text-[#416b36]">함께하는 공간</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <a href="https://cafe.naver.com/iris2514" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-[#dce6bd] bg-white p-5"><p className="font-bold">IRIS 공식 팬카페 ↗</p><p className="mt-2 text-sm text-[#526344]">상츄와 이리스의 소식</p></a>
          <a href="https://iris-fanpage.vercel.app/" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-[#E5CCDD] bg-[#F9F1F6] p-5 text-[#76516C]"><p className="font-bold">IRIS 팬페이지 ↗</p><p className="mt-2 text-sm">멤버 소개 · 커버곡 · 공지</p></a>
        </div>
      </section>
      <footer className="border-t border-[#dce6bd] bg-[#edf2d9] px-5 py-9 text-center text-[#416b36]"><p className="text-sm font-black tracking-[0.18em]">SANGCHU & MOJONGI</p><p className="mt-2 text-xs">유상츄 비공식 팬페이지</p></footer>
    </div>
  );
}
