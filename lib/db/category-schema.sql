CREATE TABLE IF NOT EXISTS catalog_categories (
  snapshot_id TINYINT UNSIGNED NOT NULL,
  categories JSON NOT NULL,
  fetched_at DATETIME(3) NOT NULL,
  PRIMARY KEY (snapshot_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
