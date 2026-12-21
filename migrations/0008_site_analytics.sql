-- ENZO ENGINE X privacy-conscious storefront traffic analytics
CREATE TABLE IF NOT EXISTS site_analytics (
  id TEXT PRIMARY KEY,
  visitor_hash TEXT NOT NULL,
  page_path TEXT NOT NULL DEFAULT '/',
  viewed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_site_analytics_viewed_at ON site_analytics(viewed_at DESC);
CREATE INDEX IF NOT EXISTS idx_site_analytics_visitor ON site_analytics(visitor_hash, viewed_at DESC);
