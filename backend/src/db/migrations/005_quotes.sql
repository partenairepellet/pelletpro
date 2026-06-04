CREATE TABLE IF NOT EXISTS quotes (
  id            SERIAL PRIMARY KEY,
  number        VARCHAR(50) UNIQUE NOT NULL,
  client_id     INTEGER REFERENCES clients(id),
  user_id       INTEGER REFERENCES users(id),
  status        VARCHAR(50) DEFAULT 'draft',
  issue_date    DATE DEFAULT CURRENT_DATE,
  valid_until   DATE,
  total_ht      DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_tva     DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_ttc     DECIMAL(10,2) NOT NULL DEFAULT 0,
  discount_pct  DECIMAL(5,2) DEFAULT 0,
  notes         TEXT,
  pdf_path      VARCHAR(500),
  converted_to_invoice_id INTEGER REFERENCES invoices(id),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quote_lines (
  id              SERIAL PRIMARY KEY,
  quote_id        INTEGER REFERENCES quotes(id) ON DELETE CASCADE,
  product_id      INTEGER REFERENCES products(id),
  sku             VARCHAR(100),
  title           VARCHAR(255) NOT NULL,
  quantity        DECIMAL(10,3) NOT NULL,
  unit_price_ht   DECIMAL(10,2) NOT NULL,
  tva_rate        DECIMAL(5,2) NOT NULL,
  total_ht        DECIMAL(10,2) NOT NULL,
  sort_order      INTEGER DEFAULT 0
);
