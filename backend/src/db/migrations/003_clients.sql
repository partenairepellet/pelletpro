CREATE TABLE IF NOT EXISTS clients (
  id            SERIAL PRIMARY KEY,
  code          VARCHAR(50) UNIQUE NOT NULL,
  civility      VARCHAR(10),
  first_name    VARCHAR(255) NOT NULL,
  last_name     VARCHAR(255) NOT NULL,
  company       VARCHAR(255),
  email         VARCHAR(255),
  phone         VARCHAR(50),
  address_line1 VARCHAR(255),
  address_line2 VARCHAR(255),
  zip_code      VARCHAR(20),
  city          VARCHAR(255),
  country       VARCHAR(100) DEFAULT 'France',
  status        VARCHAR(50) DEFAULT 'active',
  notes         TEXT,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS client_comments (
  id         SERIAL PRIMARY KEY,
  client_id  INTEGER REFERENCES clients(id) ON DELETE CASCADE,
  user_id    INTEGER REFERENCES users(id),
  content    TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
