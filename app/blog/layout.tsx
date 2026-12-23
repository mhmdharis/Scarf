import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { SiteContainer } from "@/components/local/site-container";

export default function JournalLayout({ children }: LayoutProps<"/blog">) {
  return <div className="min-h-screen bg-[#fbfaf8] text-[#302a23]">
    <SiteHeader />
    <main className="py-(--site-section-space) [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-gold-ink">
      <SiteContainer>{children}</SiteContainer>
    </main>
    <SiteFooter />
  </div>;
}
