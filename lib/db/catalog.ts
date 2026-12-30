import "server-only";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import type { CatalogCategory, CollectionProduct } from "@/lib/catalog/collections";
import { createCatalogPool } from "./mysql-pool.mjs";

const connection = globalThis as typeof globalThis & { scarfCatalogPool?: ReturnType<typeof createCatalogPool> };
const database = () => (connection.scarfCatalogPool ??= createCatalogPool());

// Only a successful, explicit opt-in creates a record. No emails or surnames.
export async function saveReviewAttribution(productId: number, reviewId: number, name: string) {
  await database().execute(`CREATE TABLE IF NOT EXISTS product_review_attribution (
    product_id BIGINT UNSIGNED NOT NULL, review_id BIGINT UNSIGNED NOT NULL,
    first_name VARCHAR(50) NOT NULL, consented_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (product_id, review_id)
  ) CHARACTER SET utf8mb4`);
  await database().execute(
    "INSERT INTO product_review_attribution (product_id, review_id, first_name) VALUES (?, ?, ?)",
    [productId, reviewId, name],
  );
}

export async function reviewAttributions(productId: number, ids: number[]) {
  if (!ids.length) return new Map<number, string>();
  const [rows] = await database().execute<(RowDataPacket & { review_id: number; first_name: string })[]>(
    `SELECT review_id, first_name FROM product_review_attribution
     WHERE product_id = ? AND review_id IN (${ids.map(() => "?").join(",")})`, [productId, ...ids],
  );
  return new Map(rows.map(row => [Number(row.review_id), row.first_name]));
}

interface CatalogRow extends RowDataPacket {
  catalog: CollectionProduct | string;
}

export async function readCatalog() {
  const [rows] = await database().execute<CatalogRow[]>(
    "SELECT catalog FROM catalog_products WHERE catalog IS NOT NULL AND sync_status <> 'removed' ORDER BY product_id DESC",
  );
  // MariaDB exposes JSON columns as text while MySQL exposes parsed JSON.
  return rows.map(({ catalog }) => typeof catalog === "string" ? JSON.parse(catalog) as CollectionProduct : catalog);
}

export async function saveCatalogProduct(id: number, catalog: CollectionProduct | null, fetchedAt: Date) {
  const snapshot = catalog ? JSON.stringify(catalog) : null;
  // Update the timestamp last so every assignment compares against the previous fetch.
  await database().execute(
    `INSERT INTO catalog_products (product_id, catalog, last_catalog, fetched_at)
     SELECT incoming.product_id, incoming.catalog, incoming.last_catalog, incoming.fetched_at
     FROM (SELECT ? AS product_id, ? AS catalog, ? AS last_catalog, CAST(? AS DATETIME(3)) AS fetched_at) AS incoming
     ON DUPLICATE KEY UPDATE
       catalog = IF(catalog_products.fetched_at <= incoming.fetched_at, incoming.catalog, catalog_products.catalog),
       last_catalog = IF(catalog_products.fetched_at <= incoming.fetched_at, COALESCE(incoming.last_catalog, catalog_products.last_catalog), catalog_products.last_catalog),
       sync_status = IF(catalog_products.fetched_at <= incoming.fetched_at, 'active', catalog_products.sync_status),
       deletion_requested_at = IF(catalog_products.fetched_at <= incoming.fetched_at, NULL, catalog_products.deletion_requested_at),
       removed_at = IF(catalog_products.fetched_at <= incoming.fetched_at, NULL, catalog_products.removed_at),
       fetched_at = GREATEST(catalog_products.fetched_at, incoming.fetched_at)`,
    [id, snapshot, snapshot, fetchedAt],
  );
}

export async function requestCatalogProductRemoval(id: number, fetchedAt: Date) {
  const [result] = await database().execute<ResultSetHeader>(
    `UPDATE catalog_products SET fetched_at = ?, sync_status = 'deletion-pending',
       deletion_requested_at = COALESCE(deletion_requested_at, ?)
     WHERE product_id = ? AND fetched_at <= ? AND sync_status <> 'removed'`,
    [fetchedAt, fetchedAt, id, fetchedAt],
  );
  return { id, published: result.affectedRows === 1, deletionPending: result.changedRows === 1 };
}

export async function approveCatalogProductRemoval(id: number, removedAt: Date) {
  const [result] = await database().execute<ResultSetHeader>(
    `UPDATE catalog_products SET last_catalog = COALESCE(catalog, catalog_products.last_catalog), catalog = NULL,
       sync_status = 'removed', removed_at = ?, fetched_at = GREATEST(fetched_at, ?)
     WHERE product_id = ? AND sync_status = 'deletion-pending'`,
    [removedAt, removedAt, id],
  );
  return { id, removed: result.affectedRows === 1 };
}

interface CategoryRow extends RowDataPacket {
  categories: CatalogCategory[] | string;
}

export async function readCatalogCategories() {
  const [rows] = await database().execute<CategoryRow[]>(
    "SELECT categories FROM catalog_categories WHERE snapshot_id = 1",
  );
  const categories = rows[0]?.categories;
  return typeof categories === "string" ? JSON.parse(categories) as CatalogCategory[] : categories ?? [];
}

export async function saveCatalogCategories(categories: CatalogCategory[], fetchedAt: Date) {
  await database().execute(
    `INSERT INTO catalog_categories (snapshot_id, categories, fetched_at)
     SELECT 1, incoming.categories, incoming.fetched_at
     FROM (SELECT ? AS categories, CAST(? AS DATETIME(3)) AS fetched_at) AS incoming
     ON DUPLICATE KEY UPDATE
       categories = IF(catalog_categories.fetched_at <= incoming.fetched_at, incoming.categories, catalog_categories.categories),
       fetched_at = GREATEST(catalog_categories.fetched_at, incoming.fetched_at)`,
    [JSON.stringify(categories), fetchedAt],
  );
}
