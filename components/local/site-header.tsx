import { navigationPaths } from "@/lib/catalog/get-collection-catalog";
import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  return <SiteHeaderClient available={await navigationPaths()} />;
}
