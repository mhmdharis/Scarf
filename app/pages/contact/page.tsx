import { breadcrumbs, pageMetadata } from "@/lib/seo/storefront";
import { StructuredData } from "@/components/local/structured-data";

import { ContactHero } from "@/components/local/contact/contact-hero";
import { ContactOptions } from "@/components/local/contact/contact-options";
import { ContactSection } from "@/components/local/contact/contact-section";
import { ContactFaq } from "@/components/local/contact/contact-faq";
import { SiteHeader } from "@/components/local/site-header";
import { SiteFooter } from "@/components/local/site-footer";
import { getContactEmail } from "@/lib/contact";

export const metadata = pageMetadata({
  path: "/pages/contact", title: "Contact HS by Saman | Orders & Styling Help",
  description: "Ask about your order, delivery or exchange, or get help choosing a hijab. Send HS by Saman a message or reach us on Instagram.",
});

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#302a23]">
      <StructuredData data={breadcrumbs({ name: "Contact us", path: "/pages/contact" })} />
      <SiteHeader />
      <main aria-label="Contact HS by Saman" className="[&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-4 [&_a]:focus-visible:outline-brand-gold-ink [&_button]:focus-visible:outline-2 [&_button]:focus-visible:outline-offset-4 [&_button]:focus-visible:outline-brand-gold-ink">
        <ContactHero />
        <ContactOptions />
        <ContactSection email={getContactEmail()} />
        <ContactFaq />
      </main>
      <SiteFooter />
    </div>
  );
}
