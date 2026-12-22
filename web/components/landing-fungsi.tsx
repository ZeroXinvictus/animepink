import { Compass, Image as ImageIcon, Info, List, Play, Search } from "lucide-react";

const features = [
  {
    icon: Compass,
    title: "Katalog banyak anime",
    text: "Daftar anime dari halaman utama sumber disusun per rak — episode terbaru, film populer, film terbaru, dan lainnya.",
    tag: "Banyak list"
  },
  {
    icon: Search,
    title: "Cari berdasarkan judul",
    text: "Ketuk judul di kolom pencarian, hasil muncul sebagai grid poster beserta tahun dan rating.",
    tag: "Search"
  },
  {
    icon: Info,
    title: "Detail + sinopsis",
    text: "Halaman detail menampilkan poster, backdrop, judul, tahun, tanggal rilis, rating, genre, runtime, dan sinopsis.",
    tag: "Detail"
  },
  {
    icon: List,
    title: "Daftar episode lengkap",
    text: "Serial dikelompokkan per musim. Pilih musim lewat dropdown, lalu pilih episode dari grid nomor episode.",
    tag: "Episode"
  },
  {
    icon: Play,
    title: "Video benar-benar diputar",
    text: "Pemutar HLS.js memutar stream lewat /api/stream same-origin. Ada pemilih subtitle untuk track yang tersedia.",
    tag: "Playback"
  },
  {
    icon: ImageIcon,
    title: "Thumbnail & metadata",
    text: "Poster dan backdrop dimuat langsung dari sumber data; metadata tampil rapi di kartu dan halaman detail.",
    tag: "Metadata"
  }
];

export function LandingFungsi() {
  return (
    <>
      <section className="section-shell" id="kegunaan">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Apa ini</span>
        <h2 className="mt-3 text-[clamp(24px,3.4vw,36px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-bone">
          Satu tempat buat lihat katalog dan langsung nonton.
        </h2>
        <p className="mt-4 max-w-[660px] text-[15px] leading-[1.7] text-fog">
          AnimePink adalah scraper dan pemutar lokal. Bagian katalog menampilkan daftar anime — serial maupun film —
          lengkap dengan poster, judul, tahun, rating, genre, sinopsis, dan daftar episode per musim. Bagian pemutar
          mengambil sumber video dari situs sumber dan memprosesnya lewat proxy lokal supaya video benar-benar bisa
          diputar di browser, bukan sekadar tautan.
        </p>
      </section>

      <section className="section-shell !pt-0" id="fungsi">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Fungsi</span>
        <h2 className="mt-3 text-[clamp(24px,3.4vw,36px)] font-extrabold leading-[1.1] tracking-[-0.03em] text-bone">
          Yang bisa kamu lakukan di sini.
        </h2>
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map(feature => (
            <article
              key={feature.title}
              className="rounded-panel border border-line bg-slate p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-[0_16px_32px_-22px_rgba(0,0,0,0.9)]"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/35 bg-accent/10 text-accent">
                <feature.icon className="h-[18px] w-[18px]" />
              </div>
              <h3 className="mt-4 text-[17px] font-extrabold tracking-[-0.01em] text-bone">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fog">{feature.text}</p>
              <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-dim">{feature.tag}</div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
