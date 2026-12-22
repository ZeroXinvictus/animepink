import { LandingCta } from "@/components/landing-cta";
import { LandingFungsi } from "@/components/landing-fungsi";
import { LandingHero } from "@/components/landing-hero";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function HomePage() {
  return (
    <div id="top">
      <SiteHeader />
      <main>
        <LandingHero />
        <LandingFungsi />
        <LandingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
