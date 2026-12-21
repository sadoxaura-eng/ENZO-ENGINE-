ALTER TABLE users ADD COLUMN facebook_id TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_facebook_id ON users(facebook_id);
