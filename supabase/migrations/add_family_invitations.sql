-- Migration : système d'invitation famille (Option C)
-- À exécuter dans Supabase Dashboard > SQL Editor

-- 1. Colonne family_owner_id sur profiles
--    NULL = compte indépendant, non-NULL = compte lié à un owner
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS family_owner_id UUID REFERENCES profiles(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS profiles_family_owner_idx ON profiles(family_owner_id);

-- 2. Table des invitations en attente
CREATE TABLE IF NOT EXISTS family_invitations (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id   UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  email      TEXT        NOT NULL,
  token      TEXT        NOT NULL UNIQUE,
  status     TEXT        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '7 days'
);

CREATE INDEX IF NOT EXISTS family_invitations_token_idx  ON family_invitations(token);
CREATE INDEX IF NOT EXISTS family_invitations_owner_idx  ON family_invitations(owner_id);
CREATE INDEX IF NOT EXISTS family_invitations_email_idx  ON family_invitations(email);

ALTER TABLE family_invitations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage their invitations"
  ON family_invitations FOR ALL
  USING (auth.uid() = owner_id);
