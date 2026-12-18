CREATE TABLE IF NOT EXISTS directory (id INTEGER PRIMARY KEY CHECK(id=1), version INTEGER NOT NULL, content TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS attempts (ip TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS visit_slots(start INTEGER PRIMARY KEY, enabled INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS visits(
 receipt TEXT PRIMARY KEY, start INTEGER NOT NULL REFERENCES visit_slots(start),
 summary TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>=0),
 created INTEGER NOT NULL, state TEXT NOT NULL CHECK(state IN ('reserved','paid','cancelled','refunded')),
 changed INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_visit ON visits(start) WHERE state IN ('reserved','paid');
CREATE INDEX IF NOT EXISTS by_visit ON visits(start);
