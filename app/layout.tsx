import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Noto_Sans_Khmer, Kantumruy_Pro } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansKhmer = Noto_Sans_Khmer({
  subsets: ["khmer"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-khmer",
  display: "swap",
});

const kantumruyPro = Kantumruy_Pro({
  subsets: ["khmer"],
  weight: ["500", "600", "700"],
  variable: "--font-kantumruy",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GGEAR Fixed Asset Management System",
  description: "ប្រព័ន្ធគ្រប់គ្រងទ្រព្យសកម្មថេររបស់ GGEAR Group",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="km"
      className={`${inter.variable} ${notoSansKhmer.variable} ${kantumruyPro.variable}`}
    >
      <body className="font-sans antialiased bg-white text-slate-900">
        {children}
      </body>
    </html>
  );
}