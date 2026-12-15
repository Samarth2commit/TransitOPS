CREATE TABLE IF NOT EXISTS fleet_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  revision INTEGER NOT NULL CONSTRAINT valid_revision CHECK (revision >= 0)
);
INSERT OR IGNORE INTO fleet_state VALUES (1,0);
CREATE TABLE IF NOT EXISTS records (
  collection TEXT NOT NULL,
  id TEXT NOT NULL,
  payload TEXT NOT NULL,
  PRIMARY KEY(collection, id)
);
CREATE TABLE IF NOT EXISTS delivery (
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  status TEXT NOT NULL,
  provider_id TEXT UNIQUE,
  updated INTEGER NOT NULL,
  previous TEXT
);
CREATE TABLE IF NOT EXISTS conversations (
  phone TEXT PRIMARY KEY,
  last_inbound INTEGER NOT NULL,
  stopped INTEGER NOT NULL
);
