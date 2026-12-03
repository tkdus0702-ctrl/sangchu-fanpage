
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/app/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sangchu-fanpage.vercel.app"),
  title: { default: "유상츄 팬페이지 | SANGCHU", template: "%s | 유상츄 팬페이지" },
  description: "SOOP 버츄얼 스트리머 유상츄의 비공식 팬페이지. 방송 일정, 노래책, 공지사항과 활동 통계를 만나보세요.",
  applicationName: "유상츄 팬페이지",
  openGraph: {
    title: "유상츄 팬페이지 | SANGCHU",
    description: "상츄와 모종이들의 공간. 방송 일정, 노래책, 공지사항과 활동 통계.",
    url: "/",
    siteName: "유상츄 팬페이지",
    locale: "ko_KR",
    type: "website",
    images: [{ url: "/example.png", width: 2048, height: 1152, alt: "유상츄 프로필 이미지" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "유상츄 팬페이지 | SANGCHU",
    description: "상츄와 모종이들의 공간.",
    images: ["/example.png"],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-[#f7f9e9] text-[#354b2d]">
        <Navbar />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
