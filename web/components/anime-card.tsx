import Link from "next/link";
import type { AnimeItem } from "@/lib/api";

export function AnimeCard({ item }: { item: AnimeItem }) {
  const typeLabel = item.type === "tv" ? "Serial" : "Film";
  return (
    <Link
      href={`/anime/${item.type}/${item.id}`}
      className="card group flex min-w-0 flex-col gap-2 text-left text-inherit no-underline"
    >
      <span className="poster relative block aspect-[2/3] w-full overflow-hidden rounded-[14px] border border-bone/10 bg-raised transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-accent/55 group-hover:shadow-[0_18px_32px_-20px_rgba(0,0,0,0.95)]">
        {item.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.poster}
            alt={`Poster ${item.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : null}
        <span className="type absolute left-2 top-2 rounded-full border border-accent/35 bg-graphite/85 px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.08em] text-accentSoft">
          {typeLabel}
        </span>
        {item.ep_label ? (
          <span className="ep absolute bottom-2 right-2 rounded-full border border-line bg-graphite/90 px-2 py-0.5 font-mono text-[9px] font-bold text-ok">
            {item.ep_label}
          </span>
        ) : null}
      </span>
      <span className="card-title line-clamp-2 text-[13px] font-bold leading-snug text-bone">{item.title}</span>
      <span className="card-meta flex items-center gap-2 font-mono text-[10px] tracking-[0.04em] text-dim">
        {Number(item.rating) > 0 ? <span className="font-bold text-warn">★ {Number(item.rating).toFixed(1)}</span> : null}
        {item.year ? <span>{item.year}</span> : null}
      </span>
    </Link>
  );
}
