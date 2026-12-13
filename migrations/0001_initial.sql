-- KSMA membership system: complete schema (v2).
-- NOTE: v1 of this file was never deployed. If you applied it locally, delete .wrangler/state and re-run the migrations.
PRAGMA foreign_keys = ON;

CREATE TABLE chapters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  level TEXT NOT NULL CHECK (level IN ('state','district','meghala')),
  district TEXT,
  name TEXT NOT NULL,
  parent_id INTEGER REFERENCES chapters(id),
  is_active INTEGER NOT NULL DEFAULT 1,
  UNIQUE(level, district, name)
);

CREATE TABLE members (
  id TEXT PRIMARY KEY,
  ksma_no TEXT UNIQUE,
  verify_code TEXT UNIQUE,                -- random value used in the QR code (never the sequential number)
  full_name TEXT NOT NULL,
  business_name TEXT,
  business_type TEXT,
  date_of_birth TEXT,
  home_address TEXT,
  business_address TEXT,
  phone TEXT,
  phone_normalized TEXT,
  email TEXT,
  district TEXT NOT NULL,
  meghala TEXT NOT NULL,
  registered_at TEXT,
  subscription_status TEXT CHECK (subscription_status IN ('active','due','expired') OR subscription_status IS NULL),
  subscription_expiry TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('application','pending_meghala','pending_district','pending_state','correction','fee_pending','active','rejected','suspended','removed')),
  status_note TEXT,
  photo_key TEXT,
  source TEXT NOT NULL DEFAULT 'application',
  assisted_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX members_region_idx ON members(district, meghala, status);
CREATE INDEX members_phone_idx ON members(phone_normalized);
CREATE INDEX members_expiry_idx ON members(subscription_expiry);
CREATE INDEX members_name_idx ON members(full_name);

CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  member_id TEXT UNIQUE REFERENCES members(id),
  login_id TEXT NOT NULL UNIQUE,          -- 10-digit phone, or the KSMA number when the phone is shared
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('member','meghala','district','state','admin')),
  district TEXT,
  meghala TEXT,
  display_name TEXT,
  must_change_password INTEGER NOT NULL DEFAULT 0,
  link_group TEXT,                        -- accounts sharing a link_group can be switched between
  is_active INTEGER NOT NULL DEFAULT 1,
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX accounts_link_idx ON accounts(link_group);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX sessions_account_idx ON sessions(account_id);

CREATE TABLE rate_limits (
  key_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE approval_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  member_id TEXT NOT NULL REFERENCES members(id),
  stage TEXT NOT NULL,
  actor_account_id TEXT NOT NULL REFERENCES accounts(id),
  action TEXT NOT NULL CHECK (action IN ('approved','rejected','correction','resubmitted','suspended','reactivated','removed')),
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX approval_logs_member_idx ON approval_logs(member_id);

CREATE TABLE notices (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  level TEXT NOT NULL CHECK (level IN ('state','district','meghala')),
  district TEXT,
  meghala TEXT,
  audience TEXT NOT NULL DEFAULT 'members' CHECK (audience IN ('public','members')),
  is_important INTEGER NOT NULL DEFAULT 0,
  published_by TEXT NOT NULL REFERENCES accounts(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX notices_region_idx ON notices(level, district, meghala, created_at);

CREATE TABLE inquiries (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_normalized TEXT NOT NULL,
  district TEXT NOT NULL,
  meghala TEXT,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','reviewed','closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX inquiries_region_idx ON inquiries(district,meghala,status,created_at);

CREATE TABLE payments (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id),
  kind TEXT NOT NULL DEFAULT 'new' CHECK (kind IN ('new','renewal')),
  amount_paise INTEGER NOT NULL CHECK (amount_paise > 0),
  mode TEXT NOT NULL CHECK (mode IN ('online','cash','bank_transfer','upi')),
  status TEXT NOT NULL CHECK (status IN ('pending','submitted','verified','rejected','failed','refunded')),
  reference TEXT,
  note TEXT,
  recorded_by TEXT REFERENCES accounts(id),
  verified_by TEXT REFERENCES accounts(id),
  receipt_no TEXT,
  valid_from TEXT,
  valid_to TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  verified_at TEXT
);
CREATE INDEX payments_member_idx ON payments(member_id);
CREATE INDEX payments_status_idx ON payments(status);

CREATE TABLE removal_requests (
  id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id),
  kind TEXT NOT NULL CHECK (kind IN ('temporary','permanent','restore')),
  reason TEXT NOT NULL,
  requested_by TEXT NOT NULL REFERENCES accounts(id),
  stage TEXT NOT NULL CHECK (stage IN ('pending_district','pending_state','applied','rejected')),
  decision_note TEXT,
  decided_by TEXT REFERENCES accounts(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX removals_stage_idx ON removal_requests(stage);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  parent_id TEXT REFERENCES messages(id),
  sender_account_id TEXT NOT NULL REFERENCES accounts(id),
  sender_role TEXT NOT NULL,
  sender_district TEXT,
  sender_meghala TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE message_recipients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message_id TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  target_level TEXT NOT NULL CHECK (target_level IN ('district','meghala')),
  district TEXT NOT NULL,
  meghala TEXT,
  forwarded INTEGER NOT NULL DEFAULT 0,   -- ticked by the recipient once passed on (e.g. to the WhatsApp group)
  forwarded_at TEXT,
  forwarded_by TEXT REFERENCES accounts(id)
);
CREATE INDEX msg_rec_idx ON message_recipients(target_level, district, meghala);
CREATE INDEX msg_rec_msg_idx ON message_recipients(message_id);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE site_content (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_by TEXT REFERENCES accounts(id),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE media (
  id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL UNIQUE,
  filename TEXT,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  alt TEXT,
  uploaded_by TEXT REFERENCES accounts(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_account_id TEXT REFERENCES accounts(id),
  action TEXT NOT NULL,
  object_type TEXT NOT NULL,
  object_id TEXT,
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX audit_created_idx ON audit_log(created_at);

CREATE TABLE import_issues (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_row INTEGER NOT NULL,
  issue_code TEXT NOT NULL,
  details_json TEXT NOT NULL,
  resolved INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE UNIQUE INDEX import_issue_unique_idx ON import_issues(source_row,issue_code);

INSERT INTO settings(key,value) VALUES
 ('fee_paise','100000'),
 ('validity_years','2'),
 ('registration_open','1'),
 ('due_warning_days','60'),
 ('ksma_prefix','');
