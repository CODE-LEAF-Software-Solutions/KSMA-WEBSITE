-- Stores initial/default credentials for chapter safety accounts (State / District / Meghala).
-- Readable ONLY by System Admin ('admin') and State Admin ('state').
CREATE TABLE default_committee_accounts (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('state','district','meghala')),
  district TEXT,
  meghala TEXT,
  login_id TEXT NOT NULL UNIQUE,
  initial_password TEXT,
  password_changed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX default_committee_role_idx ON default_committee_accounts(role, district, meghala);
