-- Permanent record of every enquiry. The row is written BEFORE Brevo is called,
-- so "did this lead arrive?" can always be answered from here.
-- All times are UTC, ISO 8601 (e.g. 2026-12-06T05:00:00.000Z). Dubai is UTC+4.

CREATE TABLE IF NOT EXISTS lead_log (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  type           TEXT NOT NULL,          -- playbook | check
  stage          TEXT,                   -- browsing | exploring | ready
  name           TEXT, email TEXT, phone TEXT,
  source         TEXT, medium TEXT, campaign TEXT, landing TEXT,
  created_at     TEXT NOT NULL,          -- UTC
  payload        TEXT,                   -- the full submission as JSON
  webhook_status INTEGER,                -- Brevo's HTTP status (201/204 = good)
  webhook_at     TEXT                    -- UTC
);

-- Every reason the form stopped a visitor (bad email, unticked consent, etc).
CREATE TABLE IF NOT EXISTS form_block (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  reason     TEXT NOT NULL,
  page       TEXT,
  country    TEXT,
  created_at TEXT NOT NULL               -- UTC
);
