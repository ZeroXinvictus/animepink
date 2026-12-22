import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "AnimePink — Katalog & Pemutar Anime Lokal",
  description:
    "Katalog anime dan pemutar HLS lokal: list, cari judul, detail + sinopsis, daftar episode lengkap, thumbnail, dan metadata.",
  authors: [{ name: "zeprhx" }],
  robots: { index: false, follow: false }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#202126"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-graphite font-sans text-bone antialiased">
        <div className="pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
          {children}
        </div>
      </body>
    </html>
  );
}
