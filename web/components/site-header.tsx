"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, Compass, Home, Play } from "lucide-react";
import { SearchForm } from "@/components/search-form";

const navItems = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/anime", label: "Katalog", icon: Compass }
];

export function SiteHeader() {
  const pathname = usePathname();
  const onCatalog = pathname.startsWith("/anime");

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-graphite/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 md:h-16 md:flex-nowrap md:px-10 md:py-0">
        <Link href="/" className="group flex items-center gap-3" aria-label="AnimePink — beranda">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-raised text-accent transition-all duration-200 group-hover:border-accentEdge group-hover:shadow-[0_0_0_3px_rgba(240,138,143,0.12)]">
            <Play className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-extrabold tracking-[0.16em] text-bone">ANIMEPINK</span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-fog">Katalog &amp; Pemutar</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="order-3 flex items-center gap-1 md:order-none">
          {navItems.map(item => {
            const active = item.href === "/anime" ? onCatalog : !onCatalog;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                  active
                    ? "bg-slate text-accentSoft shadow-[inset_0_0_0_1px_rgba(240,138,143,0.35)]"
                    : "text-fog hover:bg-slate hover:text-bone"
                }`}
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="order-4 flex w-full min-w-0 items-center gap-3 md:order-none md:w-auto md:flex-1 md:justify-end">
          <SearchForm />
          <span className="hidden items-center gap-2 rounded-full border border-line bg-slate px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ok lg:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_0_3px_rgba(240,138,143,0.18)]" />
            Lokal
          </span>
          <Clapperboard className="hidden h-4 w-4 shrink-0 text-fog sm:block" aria-hidden="true" />
        </div>
      </div>
    </header>
  );
}
