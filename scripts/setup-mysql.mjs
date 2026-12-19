import { readFile } from "node:fs/promises";
import { createCatalogPool } from "../lib/db/mysql-pool.mjs";

const pool = createCatalogPool();
try {
  for (const file of ["catalog-schema.sql", "category-schema.sql"]) {
    const schema = await readFile(new URL(`../lib/db/${file}`, import.meta.url), "utf8");
    await pool.query(schema);
  }
  const [[counts]] = await pool.query(`
    SELECT COUNT(*) AS total,
           COUNT(CASE WHEN catalog IS NOT NULL AND sync_status <> 'removed' THEN 1 END) AS visible,
           COUNT(CASE WHEN sync_status = 'deletion-pending' THEN 1 END) AS deletionPending
    FROM catalog_products
  `);
  console.log(JSON.stringify(counts));
} catch (error) {
  console.error("MySQL catalog setup failed:", error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await pool.end();
}
