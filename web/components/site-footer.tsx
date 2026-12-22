import Link from "next/link";
import { Fingerprint, Play, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-6 border-t border-line/60">
      <div className="section-shell flex flex-col gap-6 !py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-accent">
            <Play className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-extrabold tracking-[0.14em] text-bone">ANIMEPINK</p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-fog">
              Katalog dan pemutar anime lokal. Data katalog diambil dari malz-official.com; video diputar lewat
              pemutar HLS di browser melalui server lokal ini.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.14em] text-fog">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-ok" />
            Lokal · tanpa iklan
          </span>
          <Link href="/" className="transition-colors duration-200 hover:text-bone">
            Beranda
          </Link>
          <Link href="/anime" className="transition-colors duration-200 hover:text-bone">
            Katalog
          </Link>
          <span className="inline-flex items-center gap-2">
            <Fingerprint className="h-3.5 w-3.5" />
            zeprhx
          </span>
        </div>
      </div>
    </footer>
  );
}
