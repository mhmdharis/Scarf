import { accountConfigured } from "@/lib/commerce/account";
import { navigationPaths } from "@/lib/catalog/get-collection-catalog";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  return <SiteHeaderClient account={accountConfigured()} available={await navigationPaths()} />;
}
