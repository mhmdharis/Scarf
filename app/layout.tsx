import type { Metadata } from "next";
import { Figtree, Outfit } from "next/font/google";
import "./globals.css";
import { headers } from "next/headers";
import { StoreAnalytics } from "@/components/local/store-analytics";
import { storefrontContainer } from "@/lib/store-analytics";
import { isStorefrontHost, siteOrigin } from "@/lib/seo/storefront";
import { cn } from "@/lib/utils";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const publicHost = isStorefrontHost((await headers()).get("host"));
  return {
    metadataBase: new URL(siteOrigin),
    title: "HS by Saman",
    robots: publicHost ? undefined : { index: false, follow: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const container = isStorefrontHost((await headers()).get("host"))
    ? storefrontContainer(process.env.GTM_CONTAINER_ID)
    : null;
  return (
    <html lang="en" className={cn("h-full antialiased", figtree.variable, outfit.variable)}>
      <body className="flex min-h-full flex-col font-paragraph">
        {children}
        {container && <StoreAnalytics id={container} />}
      </body>
    </html>
  );
}
