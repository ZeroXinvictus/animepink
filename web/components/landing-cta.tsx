import { Play } from "lucide-react";
import { Button3D } from "@/components/button-3d";

export function LandingCta() {
  return (
    <section className="section-shell !pt-0">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-accent/35 bg-[linear-gradient(135deg,rgba(240,138,143,0.14),rgba(41,42,48,0.95)_55%)] p-9 shadow-[0_30px_60px_-40px_rgba(240,138,143,0.55)]">
        <div>
          <h2 className="text-[clamp(22px,3vw,32px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-bone">
            Siap nonton?
          </h2>
          <p className="mt-2.5 max-w-[520px] text-sm leading-relaxed text-fog">
            Masuk ke katalog, pilih judul favorit, lalu tekan play. Semua jalan di server lokal ini.
          </p>
        </div>
        <Button3D href="/anime" variant="accent" size="lg">
          Mulai nonton
          <Play className="h-4 w-4" />
        </Button3D>
      </div>
    </section>
  );
}
