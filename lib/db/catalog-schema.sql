CREATE TABLE IF NOT EXISTS catalog_products (
  product_id BIGINT UNSIGNED NOT NULL,
  catalog JSON,
  last_catalog JSON,
  fetched_at DATETIME(3) NOT NULL,
  sync_status ENUM('active', 'deletion-pending', 'removed') NOT NULL DEFAULT 'active',
  deletion_requested_at DATETIME(3),
  removed_at DATETIME(3),
  PRIMARY KEY (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
