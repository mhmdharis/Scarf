import { createPool } from "mysql2/promise";

export function createCatalogPool() {
  const value = process.env.MYSQL_URL;
  if (!value) throw new Error("MYSQL_URL is required for the storefront catalog.");
  if (!URL.canParse(value)) throw new Error("MYSQL_URL is invalid.");
  const url = new URL(value);
  if (url.protocol !== "mysql:" || !url.hostname || !url.username || url.pathname.length < 2 || url.search || url.hash) {
    throw new Error("MYSQL_URL must identify a MySQL server, user and database.");
  }

  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  const ca = process.env.MYSQL_SSL_CA?.replace(/\\n/g, "\n");
  return createPool({
    host: url.hostname === "[::1]" ? "::1" : url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    ssl: !local || ca ? { ca, rejectUnauthorized: true, verifyIdentity: !local } : undefined,
    charset: "utf8mb4",
    timezone: "Z",
    connectionLimit: 5,
    maxIdle: 2,
    queueLimit: 20,
    connectTimeout: 8000,
  });
}
