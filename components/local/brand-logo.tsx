import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

type BrandLogoProps = {
  variant?: "header" | "footer";
};

export function BrandLogo({ variant = "header" }: BrandLogoProps) {
  const isFooter = variant === "footer";

  return (
    <Link prefetch={false}
      href="/"
      aria-label="HS by Saman home"
      className={cn(
        "relative block shrink-0 overflow-hidden leading-none",
        isFooter
          ? "h-18 w-54 sm:h-23 sm:w-68"
          : "h-16 w-48 max-w-[calc(100vw-8rem)] lg:h-(--site-header-row) lg:w-66 lg:max-w-full",
      )}
    >
      {/* Keep the fine lettering at source resolution and reuse the same WebP in both locations. */}
      <Image
        src="/images/logo-transparent.webp"
        alt=""
        fill
        unoptimized
        loading={isFooter ? "lazy" : "eager"}
        className={cn("object-contain", isFooter ? "scale-[1.11]" : "drop-shadow-[0_0_0_var(--brand-gold-ink)]")}
      />
    </Link>
  );
}
