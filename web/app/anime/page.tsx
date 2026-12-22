import { AnimeCatalog } from "@/components/anime-catalog";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default async function AnimePage({
  searchParams
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";

  return (
    <div>
      <SiteHeader />
      <main>
        <AnimeCatalog query={query} />
      </main>
      <SiteFooter />
    </div>
  );
}
