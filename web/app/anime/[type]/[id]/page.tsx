import { AnimeDetail } from "@/components/anime-detail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default async function AnimeDetailPage({
  params
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type, id } = await params;

  return (
    <div>
      <SiteHeader />
      <main>
        <AnimeDetail type={type} id={id} />
      </main>
      <SiteFooter />
    </div>
  );
}
