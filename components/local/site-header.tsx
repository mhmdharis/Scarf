import { Suspense } from "react";
import { cookies } from "next/headers";
import { CART_COOKIE } from "@/lib/commerce/woo-cart";
import { accountConfigured } from "@/lib/commerce/account";
import { navigationPaths } from "@/lib/catalog/get-collection-catalog";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const [available, jar] = await Promise.all([navigationPaths(), cookies()]);
  return (
    <Suspense>
      <SiteHeaderClient account={accountConfigured()} available={available} hasCart={jar.has(CART_COOKIE)} />
    </Suspense>
  );
}
