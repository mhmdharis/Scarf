import { breadcrumbs, pageMetadata } from "@/lib/seo/storefront";
import { StructuredData } from "@/components/local/structured-data";

import { AboutHero } from "@/components/local/about/about-hero";
import { AboutStory } from "@/components/local/about/about-story";
import { AboutValues } from "@/components/local/about/about-values";
import { AboutFabrics } from "@/components/local/about/about-fabrics";
import { AboutCommunity } from "@/components/local/about/about-community";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";

export const metadata = pageMetadata({
  path: "/pages/our-story", title: "About HS by Saman | Our Hijabs & Scarves",
  description: "Explore the fabrics and colours behind HS by Saman, see our hijab styling ideas and get help choosing your next shade.",
});

export default function OurStoryPage() {
  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#35291f]">
      <StructuredData data={breadcrumbs({ name: "Our story", path: "/pages/our-story" })} />
      <SiteHeader />
      <main aria-label="About HS by Saman" className="[&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-gold-ink">
        <AboutHero />
        <AboutStory />
        <AboutValues />
        <AboutFabrics />
        <AboutCommunity />
      </main>
      <SiteFooter />
    </div>
  );
}
