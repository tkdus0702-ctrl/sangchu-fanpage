
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const profileInfo = [
  { label: "BIRTHDAY", value: "February 16th" },
  { label: "DEBUT", value: "2024. 12. 28" },
  { label: "MBTI", value: "INFP" },
];

const chatRules = [
  {
    title: "타스 언급 / 비난 금지",
    description: "관련 주제가 나왔을 때는 OK. \n무분별하게 계속해서 누군가를 언급하는 행동은 금지.",
  },
  {
    title: "리모컨 / 훈수 / 뻐꾸기 금지",
    description: "알려주시는 건 괜찮지만 지나친 훈수는 금지.\n리모컨 하실 거면 저희 오빵이들 제치고 올라와서 물어보세요.",
  },
  {
    title: "시청자 닉언 / 친목 / 채팅 / 네임드화 금지",
    description: "회장님, 부회장님 등 특정 시청자 언급 금지.\n특정 '누구'님이 해주겠지 하는 행동도 금지.",
  },
  {
    title: "일기장 / 녹음기 금지",
    description: "뜬금없이 주제를 꺼내는 행동 금지.\n특정 녹음기를 반복하는 행동도 금지.",
  },
  {
    title: "무분별한 비판 / 성희롱 / 패드립 / 욕 금지",
    description: "가벼운 WWE냐한 농담은 OK.\n이유 없는 까내림과 비판을 아주 싫어합니다.\n욕은 채금 → 강퇴.",
  },
  {
    title: "논란 주제 금지",
    description: "갈라치기, 정치, 종교, 커뮤니티, 젠더 관련 주제 금지.\n특히 몰아가기 하지 마세요. (색깔, 방향 등등)",
  },
  {
    title: "터렛 / 풍막 / 유입막 행동 금지",
    description: "새로운 시청자의 유입을 방해하거나 방송 흐름을 막는 행동 금지.",
  },
  {
    title: "컨텐츠 평가 금지",
    description: "상츄가 가져오는 컨텐츠 자체를 평가하지 말아주세요.\n컨텐츠 방향이 틀어졌을 때 의견을 내는 것은 괜찮습니다.",
  },
  {
    title: "풍 장난 블랙",
    description: "풍 장난은 블랙 대상입니다.",
  },
  {
    title: "시청자와 스트리머 간 개인 연락 금지",
    description: "시청자와 스트리머의 관계를 위해 개인 연락은 금지합니다.",
  },
];

const promises = [
  "밥 잘 챙겨먹기 (커피로 때우지 않기)",
  "지각 안하기",
  "잠 잘 자기",
  "건강하기",
  "모종이들과의 약속 지키기",
];

const goals = [
  "애청자 3,000명",
  "동청자 50명 (통나무 X)",
  "베스트 스트리머",
  "유튜브 시작하기",
  "개인 컨텐츠",
  "이름 / 채팅 잘 구분해서 읽기",
  "좋은 쪽으로 언급되기",
  "지각 안하기",
  "카페 이용 잘하기",
  "헬스장 주 3일 이상",
];

const tmiItems = [
  {
    title: "모종이",
    description:
      "유상츄의 팬네임이다.",
  },
  {
    title: "방송에서 자주 언급되는 스트리머",
    description:
      "리츠 / 코뇨 / 네네르 / 이리스 멤버(이라, 세온, 루빗, 류새백)\n\n*방장 언급 시에만 언급 부탁드립니다.",
  },
  {
    title: "내가 너무 들떴었나봐 / 여기가 000방송 맞나요",
    description:
      "방종 후 들뜬 마음에 찌해의 생방송에 놀러간 유상츄가 찌해 방송에 남겼던 채팅이 괜히 신경 쓰여, 그날 디코로 사과를 남긴 일화에서 시작된 밈이다.\n\n찌해가 해당 일화를 방송에서 녹음기로 조리돌림하면서 남게 되었다.",
  },
  {
    title: "상당한 에겐녀이다",
    description:
      "눈물과 갬성이 넘쳐서 가끔 모종이들이 이해하기 어려운 포인트에서 눈물을 보이는 경우가 많다.\n\n예시\n· 실미도 보고 울기\n· 오래 쓰던 마이크를 떠나보내야 한다는 생각에 울기\n· 옹삼골 서버 엔딩 보고 울기",
  },
  {
    title: "게임 피지컬 아메바",
    description:
      "게임을 방송하면서 본격적으로 접하기 시작해 게임 피지컬이 아직은 좋지 않다.\n\n2026.06.03 기준 플레이 시간\n· 배틀그라운드 242시간\n· 롤 AI전 1판\n· 오버워치 15시간 미만\n· 종합게임 다수\n· 윷놀이 승률 15%",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4">
      <p className="mb-2 text-xs font-black tracking-[0.25em] text-[#91ad55]">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-black tracking-tight text-[#416b36] sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-1 text-sm leading-6 text-[#61754f]">
          {description}
        </p>
      )}
    </div>
  );
}

const pageSections = [
  { id: "profile", label: "프로필" },
  { id: "tmi", label: "특징 & TMI" },
  { id: "signatures", label: "시그니처" },
  { id: "broadcast-guide", label: "방송 안내" },
  { id: "iris", label: "이리스" },
];

export default function ProfilePage() {
  const [activeSection, setActiveSection] = useState("profile");
  const [guideTab, setGuideTab] = useState<"chat-rules" | "promises" | "goals">("chat-rules");
  const [signature, setSignature] = useState<number | null>(null);

  useEffect(() => {
    if (signature === null) return;
    const dialog = document.getElementById("signature-preview") as HTMLDialogElement | null;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); };
  }, [signature]);

  useEffect(() => {
    const sectionElements = pageSections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          )[0];

        if (current) {
          setActiveSection(current.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: 0,
      }
    );

    sectionElements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <div className="bg-[#f7f9e9]">
      <div className="mx-auto grid max-w-[1440px] items-start gap-4 px-4 py-4 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-6 lg:px-6">
      {/* 왼쪽 고정 목차 */}
      <aside className="sticky top-24 hidden w-full self-start lg:block">
        <div className="rounded-2xl border border-[#e2e9ce] bg-[#fbfcef]/95 p-3 shadow-[0_8px_30px_rgba(93,125,53,0.10)] backdrop-blur">
          <p className="mb-3 px-3 pt-2 text-[10px] font-black tracking-[0.22em] text-[#9aaa7d]">
            PAGE INDEX
          </p>

          <nav aria-label="페이지 목차" className="space-y-1">
            {pageSections.map((section, index) => {
              const isActive = activeSection === section.id;

              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all ${
                    isActive
                      ? "bg-[#e8efcf] font-black text-[#416b36] shadow-sm"
                      : "font-medium text-[#82916e] hover:bg-white hover:text-[#496b3b]"
                  }`}
                >
                  <span
                    className={`text-[10px] font-black ${
                      isActive
                        ? "text-[#78964f]"
                        : "text-[#b2bd9d]"
                    }`}
                  >
                    0{index + 1}
                  </span>

                  <span>{section.label}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* 모바일 목차 */}
      <nav aria-label="모바일 페이지 목차" className="flex flex-wrap gap-2 lg:hidden">
        {pageSections.map(section => (
          <a key={section.id} href={`#${section.id}`} className="rounded-lg border border-[#dce6bd] bg-white px-3 py-2 text-xs font-bold text-[#416b36]">{section.label}</a>
        ))}
      </nav>
      {/* 본문 영역 */}
      <div className="min-w-0">
        {/* 프로필 소개 */}
        <section
          id="profile"
          className="scroll-mt-24 mx-auto max-w-[1280px] px-2 pb-6 pt-3 sm:px-5 sm:pb-8 sm:pt-6"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-1 w-10 rounded-full bg-[#a8cb68]" />
            <p className="text-xs font-bold tracking-[0.25em] text-[#82916e]">
              YOUSANGCHU PROFILE
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-[240px_minmax(0,1fr)] md:gap-7">
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-4 border-white bg-[#e5edca] shadow-[0_12px_40px_rgba(93,125,53,0.10)]">
                <Image
                  src="/example.png"
                  alt="유상츄 프로필 사진"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 240px"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-3 rounded-2xl bg-[#f2e58a] px-5 py-3 shadow-sm">
                <p className="text-xs font-black tracking-widest text-[#648047]">
                  SANGCHU ♡
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#91ad55]">
                VIRTUAL STREAMER
              </p>
              <h1 className="text-5xl font-black tracking-tight text-[#416b36] sm:text-6xl">
                유상츄<span className="text-[#a8cb68]">.</span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#71835d] sm:text-base">
                허당미 넘치는 버츄얼 스트리머 유상츄.
                <br />
                SOOP에서 다양한 방송과 컨텐츠로 모종이들과 함께하고 있습니다.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {/* 크루 소속 */}
                <div className="inline-flex items-center gap-3 rounded-full border border-[#dce6bd] bg-white/70 px-4 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#a8cb68]" />
                  <span className="text-sm font-bold text-[#648047]">
                    IRIS 크루 소속
                  </span>
                </div>

                {/* 외부 링크 */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* SOOP */}
                  <a
                    href="https://www.sooplive.co.kr/station/hiyam2411"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="유상츄 SOOP 방송국"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce6bd] bg-white/80 px-3 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <Image
                      src="/icons/soop.png"
                      alt="SOOP"
                      width={25}
                      height={25}
                      className="object-contain"
                    />
                    <span className="text-xs font-bold text-[#496b3b]">
                      SOOP
                    </span>
                  </a>

                  {/* 네이버 카페 */}
                  <a
                    href="https://cafe.naver.com/iris2514"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="IRIS 네이버 카페"
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce6bd] bg-white/80 px-3 transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <Image
                      src="/icons/naver-cafe.png"
                      alt="네이버 카페"
                      width={25}
                      height={25}
                      className="object-contain"
                    />
                    <span className="text-xs font-bold text-[#496b3b]">
                      카페
                    </span>
                  </a>

                  {/* 유튜브 링크 공통 */}
                  {[
                    {
                      label: "쇼츠",
                      title: "IRIS 쇼츠",
                      url: "https://www.youtube.com/@우당탕탕이리스",
                    },
                    {
                      label: "커버",
                      title: "IRIS 커버곡",
                      url: "https://www.youtube.com/@IRISLove1004",
                    },
                    {
                      label: "개인",
                      title: "유상츄 개인 유튜브",
                      url: "https://www.youtube.com/@%EC%9C%A0%EC%83%81%EC%B8%84-u",
                    },
                  ].map((item) => (
                    <a
                      key={item.label}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.title}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce6bd] bg-white/80 px-3 transition hover:-translate-y-1 hover:bg-[#fff0ed] hover:shadow-md"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-5 w-5 shrink-0 fill-[#FF0033]"
                        aria-hidden="true"
                      >
                        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                      </svg>
                      <span className="text-xs font-bold text-[#496b3b]">
                        {item.label}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {profileInfo.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[#e2e9ce] bg-white/70 p-4"
                  >
                    <p className="text-[10px] font-black tracking-widest text-[#9aaa7d]">
                      {item.label}
                    </p>
                    <p className="mt-2 text-sm font-bold text-[#496b3b]">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 특징 & TMI */}
        <section
          id="tmi"
          className="scroll-mt-24 border-y border-[#e3e9d0] bg-white/50"
        >
          <div className="mx-auto max-w-[1280px] px-3 py-6 sm:px-5 sm:py-8">
            <SectionHeading
              eyebrow="ABOUT SANGCHU"
              title="특징 & TMI"
              description="모종이들이 알아두면 재미있는 유상츄의 이야기."
            />

            <div className="grid gap-3 md:grid-cols-2">
              {tmiItems.map((item, index) => (
                <article
                  key={item.title}
                  className={`rounded-2xl border border-[#e4eacd] p-4 ${
                    index % 2 === 0 ? "bg-[#f7f9e9]" : "bg-[#f5f0c9]"
                  } ${index === 0 ? "md:col-span-2" : ""}`}
                >
                  <div className={`flex gap-3 ${index === 0 ? "flex-col sm:flex-row sm:items-center" : "items-start"}`}>
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-black text-[#648047]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-black text-[#496b3b]">{item.title}</h3>
                        <div className="mt-2 space-y-2 text-sm leading-6 text-[#526844]">
                          {item.description.split("\n\n").map((paragraph, i) => (
                            <p key={i} className="whitespace-pre-line">{paragraph}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                    {index === 0 && (
                      <Image src="/mojongfan.jpg" alt="모종이" width={500} height={300}
                        className="h-auto w-full max-w-[240px] self-center rounded-xl object-contain sm:shrink-0" />
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 시그니처 */}
        <section id="signatures" className="scroll-mt-24 mx-auto max-w-[1280px] px-3 py-6 sm:px-5 sm:py-8">
          <SectionHeading eyebrow="SIGNATURE" title="시그니처 풍" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {[147, 700, 1447, 2847, 5947, 12447].map((amount) => (
              <button type="button" key={amount} onClick={() => setSignature(amount)}
                aria-label={`별풍선 ${amount}개 시그니처 확대`}
                className="group overflow-hidden rounded-xl border border-[#dce6bd] bg-white text-left hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#416b36]">
                <img src={`/sangchu_sig/${amount}.png`} alt={`유상츄 시그니처 별풍선 ${amount}개`} loading="lazy" className="aspect-video w-full object-contain" />
                <span className="flex items-center justify-between border-t border-[#dce6bd] px-3 py-2 text-xs font-bold text-[#416b36]">
                  <span>별풍선 {amount.toLocaleString("ko-KR")}개</span><span aria-hidden="true">↗</span>
                </span>
              </button>
            ))}
          </div>
          <dialog id="signature-preview" onCancel={() => setSignature(null)} onClose={() => setSignature(null)}
            onClick={(event) => { if (event.target === event.currentTarget) setSignature(null); }}
            className="m-auto max-h-[90dvh] w-[min(92vw,850px)] max-w-none rounded-2xl border border-[#dce6bd] bg-white p-4 text-[#416b36] shadow-xl backdrop:bg-black/65">
            {signature !== null && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold">별풍선 {signature.toLocaleString("ko-KR")}개</h3>
                  <button type="button" onClick={() => setSignature(null)} className="rounded-lg bg-[#e8efcf] px-3 py-2 text-sm font-bold">닫기 ×</button>
                </div>
                <img src={`/sangchu_sig/${signature}.png`} alt={`별풍선 ${signature}개 시그니처`} className="mx-auto max-h-[70dvh] w-full object-contain" />
              </div>
            )}
          </dialog>
        </section>

        {/* 방송 안내 */}
        <section id="broadcast-guide" className="scroll-mt-24 mx-auto max-w-[1280px] px-3 py-6 sm:px-5 sm:py-8">
          <SectionHeading eyebrow="BROADCAST GUIDE" title="상츄의 방송 안내" />
          <div className="mb-4 grid grid-cols-3 gap-2 rounded-xl border border-[#dce6bd] bg-[#e8efcf] p-1.5" aria-label="방송 안내 선택">
            {([
              ["chat-rules", "채팅 규칙 (10)"],
              ["promises", "시청자와의 약속 (5)"],
              ["goals", "방송 목표 (10)"],
            ] as const).map(([id, label]) => (
              <button type="button" key={id} aria-pressed={guideTab === id} onClick={() => setGuideTab(id)}
                className={`rounded-lg px-2 py-2.5 text-xs font-bold sm:text-sm ${guideTab === id ? "bg-white text-[#416b36] shadow-sm ring-1 ring-[#a8cb68]" : "text-[#526844] hover:bg-white/60"}`}>
                {label}
              </button>
            ))}
          </div>
          {guideTab === "chat-rules" && (
            <div id="chat-rules">
          <SectionHeading
            eyebrow="CHAT RULES · UPDATED 2026.10.01"
            title="채팅 규칙"
            description="즐겁고 편안한 방송을 위해 아래 규칙을 꼭 지켜주세요."
          />

          <div className="grid gap-3 md:grid-cols-2">
            {chatRules.map((rule, index) => (
              <article
                key={rule.title}
                className="flex gap-3 rounded-xl border border-[#e2e9ce] bg-white/70 p-3 transition hover:-translate-y-1 hover:shadow-md"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#e7efcf] text-sm font-black text-[#648047]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-bold leading-6 text-[#496b3b]">
                    {rule.title}
                  </h3>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-[#526844]">
                    {rule.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-3 rounded-xl bg-[#f5edb9] p-3 text-center">
            <p className="font-bold text-[#796e39]">
              규칙 미준수 시 블랙이 될 수 있습니다.
            </p>
            <p className="mt-2 text-sm text-[#8c8150]">
              시청자와 스트리머의 관계를 위해 꼭 지켜주세요..!
            </p>
          </div>
            </div>
          )}
          {guideTab === "promises" && (
            <div id="promises" className="rounded-xl bg-[#e8efcf] p-4">
            <SectionHeading
              eyebrow="PROMISE"
              title="시청자와의 약속"
              description="💚 모종이들과 함께 지켜나갈 다섯 가지 약속."
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {promises.map((promise, index) => (
                <div
                  key={promise}
                  className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/65 p-3"
                >
                  <span className="text-xl font-black text-[#a8cb68]">
                    0{index + 1}
                  </span>
                  <p className="text-sm font-bold leading-6 text-[#557343]">
                    {promise}
                  </p>
                </div>
              ))}
            </div>
            </div>
          )}
          {guideTab === "goals" && (
            <div id="goals">
          <SectionHeading
            eyebrow="GOALS · UPDATED 2025.12.28"
            title="방송 목표"
            description="유상츄가 모종이들과 함께 이루고 싶은 목표들."
          />

          <div className="rounded-3xl border border-[#e2e9ce] bg-white/70 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {goals.map((goal, index) => (
                <div key={goal} className="flex items-center gap-3 py-1">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e7efcf] text-xs font-black text-[#78964f]">
                    {index + 1}
                  </span>
                  <span className="text-sm font-semibold text-[#61784d]">
                    {goal}
                  </span>
                </div>
              ))}
            </div>
          </div>
            </div>
          )}
        </section>

        {/* 이리스 이야기 */}
        <section
          id="iris"
          className="scroll-mt-24 mx-auto max-w-[1280px] px-3 py-6 sm:px-5 sm:py-8"
        >
          <SectionHeading
            eyebrow="ABOUT IRIS"
            title="이리스가 머에오?"
            description="무지개처럼 다양한 색을 가진 버튜버 커버팀, 이리스."
          />

          {/* 이리스 소개 */}
          <div className="mb-3 grid items-center gap-3 rounded-2xl border border-[#E5CCDD] bg-[#E5CCDD]/25 p-4 sm:grid-cols-[1fr_46%]">
            <div>
            <div className="mb-2 text-xs font-black tracking-[0.2em] text-[#A77F9B]">
              INTRODUCTION
            </div>
            <h3 className="mb-3 text-2xl font-black text-[#76566E]">
              [ 이리스 ]
            </h3>
            <p className="text-sm leading-7 text-[#806A7B]">
              무지개처럼 다양한 색을 가진 버튜버 커버팀
            </p>

            </div>
            <div className="overflow-hidden rounded-xl">
              <img
                src="/IRIS.png"
                alt="이리스"
                className="h-auto w-full object-cover"
              />
            </div>
          </div>

          <a href="https://iris-fanpage.vercel.app/" target="_blank" rel="noopener noreferrer" className="mb-3 flex items-center justify-between rounded-xl border border-[#E5CCDD] bg-white p-4 font-bold text-[#76566E] hover:bg-[#F9F1F6]">
            <span>IRIS 팬페이지 · 멤버 소개 및 커버곡</span><span aria-hidden="true">↗</span>
          </a>

          {/* 스페셜 땡스 */}
          <div className="rounded-2xl border border-[#E5CCDD] bg-[#E5CCDD]/25 p-4">
            <div className="mb-3 text-xs font-black tracking-[0.2em] text-[#A77F9B]">
              SPECIAL THANKS
            </div>
            <h3 className="mb-4 text-xl font-black text-[#76566E]">
              스페셜 땡스
            </h3>

            <div className="space-y-2 text-sm leading-6 text-[#806A7B]">
              <p>
                이리스 멤버들의 방송에서 500개 이상 후원하신 후
                <strong className="text-[#76566E]">
                  {" "}‘스페셜 땡스 해주세요’
                </strong>
                라고 말씀하시면 영상 크레딧에 이름이 들어갑니다.
              </p>

              <p>
                상츄에게 선물하실 경우, 당시 준비 중인 곡 영상의 크레딧에
                스페셜 땡스로 들어갑니다.
              </p>

              <p className="font-bold text-[#76566E]">
                해당 커버곡의 당사자에게 후원해 주셔야 합니다!
              </p>

              <p className="text-xs text-[#A18A9C]">
                * 개인곡과 단체곡에 따라 내용이 다를 수 있으니 문의 부탁드립니다 :)
              </p>

              <div className="my-4 h-px bg-[#E5CCDD]" />

              <p>
                보내주신 후원금은 퀄리티 업과 방송용 등 방송 발전을 위해
                소중하게 사용하겠습니다!
              </p>
            </div>
          </div>
        </section>

        {/* 푸터 */}
        <footer className="border-t border-[#e1e8ca] bg-[#f1f4df] px-4 py-5 text-center">
          <p className="text-sm font-black tracking-[0.2em] text-[#648047]">
            MADE WITH ♡ FOR SANGCHU
          </p>
          <p className="mt-3 text-xs text-[#9aaa7d]">
            유상츄 팬페이지 · YOUSANGCHU
          </p>
        </footer>
      </div>
      </div>
    </div>
  );
}
