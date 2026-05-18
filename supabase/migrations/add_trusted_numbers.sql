-- Migration : numéros vérifiés (whitelist)
-- À exécuter dans Supabase Dashboard > SQL Editor

CREATE TABLE IF NOT EXISTS trusted_numbers (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  phone      TEXT        NOT NULL,
  label      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, phone)
);

CREATE INDEX IF NOT EXISTS trusted_numbers_user_idx  ON trusted_numbers(user_id);
CREATE INDEX IF NOT EXISTS trusted_numbers_phone_idx ON trusted_numbers(user_id, phone);

ALTER TABLE trusted_numbers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage their own trusted numbers"
  ON trusted_numbers FOR ALL
  USING (auth.uid() = user_id);
