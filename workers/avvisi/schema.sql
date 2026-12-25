-- Database "avvisi": lista degli avvisi di Bitcoin Report School.
-- Nessun indirizzo IP viene salvato in nessuna tabella.

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,                     -- minuscolo, senza spazi
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,                       -- per l'export verso il gestionale
  tags TEXT NOT NULL DEFAULT '["AVVISI"]',        -- JSON: AVVISI sempre, poi DIFESA, BITCOIN, PRIVACY, ALTRO
  welcome_status TEXT,                            -- sent | failed | off
  welcome_error TEXT,
  unsubscribe_token_hash TEXT NOT NULL,           -- per trovare il contatto dal link
  unsubscribe_token_enc TEXT NOT NULL,            -- AES-GCM (UNSUB_KEY): serve a rigenerare il link
  unsubscribed_at TEXT
);

CREATE TABLE IF NOT EXISTS signups (              -- un evento per ogni invio, anche se l'email esiste già
  id INTEGER PRIMARY KEY,
  contact_id INTEGER NOT NULL REFERENCES contacts(id),
  created_at TEXT NOT NULL,
  page TEXT NOT NULL,                             -- 'avvisami' | 'difesa'
  source_param TEXT,                              -- valore ripulito di ?s= (es. "r07", "bio") o NULL
  source_menu TEXT NOT NULL,                      -- valore scelto nel menu
  consent_version TEXT NOT NULL,                  -- prova del consenso
  is_new_contact INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_signups_contact ON signups(contact_id);

CREATE TABLE IF NOT EXISTS profiles (             -- risposte facoltative del secondo passaggio
  contact_id INTEGER PRIMARY KEY REFERENCES contacts(id),
  interessi TEXT,                                 -- JSON array
  interessi_altro TEXT,
  preoccupazioni TEXT,                            -- JSON array, max 2
  preoccupazioni_altro TEXT,
  livello TEXT,
  modalita TEXT,
  frase TEXT,                                     -- max 280 caratteri
  telegram_click INTEGER DEFAULT 0,
  skipped INTEGER DEFAULT 0,                      -- 1 se ha premuto "Salta"
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS step2_tokens (
  token_hash TEXT PRIMARY KEY,
  contact_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS visits_raw (           -- solo la giornata in corso, svuotata ogni notte
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  source_param TEXT NOT NULL,                     -- "none" se assente
  visitor_hash TEXT NOT NULL,
  PRIMARY KEY (day, page, source_param, visitor_hash)
);

CREATE TABLE IF NOT EXISTS visits_daily (         -- aggregato permanente, nessun dato personale
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  source_param TEXT NOT NULL,
  unique_visitors INTEGER NOT NULL,
  pageviews INTEGER NOT NULL,
  PRIMARY KEY (day, page, source_param)
);

CREATE TABLE IF NOT EXISTS pageviews_today (
  day TEXT NOT NULL,
  page TEXT NOT NULL,
  source_param TEXT NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (day, page, source_param)
);

CREATE TABLE IF NOT EXISTS daily_salt (day TEXT PRIMARY KEY, salt TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
-- settings: target (default 150), data_apertura (AAAA-MM-GG, vuota finché Mike non la inserisce)
