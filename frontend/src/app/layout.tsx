import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

// Fonte principal — subset latin, display swap (evita FOIT)
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

// Fonte decorativa — carregada sem preload (não é LCP)
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: {
    template: "%s | NextShop",
    default: "NextShop — Tecnologia com performance",
  },
  description: "A loja de tecnologia mais rápida do Brasil.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: "NextShop",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased bg-white text-gray-900">
        {children}

        {/* Analytics: carrega após interação (não bloqueia LCP/FCP) */}
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
