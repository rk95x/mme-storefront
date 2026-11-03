CREATE TABLE IF NOT EXISTS mobile_v032_dev_reports(id TEXT PRIMARY KEY,session_id TEXT NOT NULL UNIQUE,run_id TEXT NOT NULL,attempt_id TEXT NOT NULL,created_at INTEGER NOT NULL,body TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS mobile_v032_dev_run ON mobile_v032_dev_reports(run_id,id);
CREATE TABLE IF NOT EXISTS mobile_v032_dev_bindings(id TEXT PRIMARY KEY,browser_hash TEXT NOT NULL,expires_at INTEGER NOT NULL);
