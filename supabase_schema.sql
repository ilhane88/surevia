-- ============================================================
-- SUREVIA — Schéma base de données Supabase
-- Coller ce SQL dans : Supabase > SQL Editor > New Query
-- ============================================================

-- Extensions nécessaires
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLE : profiles
-- Créée automatiquement à l'inscription via auth.users
-- ============================================================
CREATE TABLE profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  full_name     TEXT,
  plan          TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'solo', 'famille', 'famille_plus')),
  stripe_customer_id    TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  subscription_status   TEXT DEFAULT 'inactive',
  subscription_end_date TIMESTAMPTZ,
  analyses_count        INTEGER DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : chaque utilisateur ne voit que son propre profil
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateur voit son propre profil"
  ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Utilisateur modifie son propre profil"
  ON profiles FOR UPDATE USING (auth.uid() = id);

-- ============================================================
-- TABLE : protected_members
-- Les proches protégés par un abonné
-- ============================================================
CREATE TABLE protected_members (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  phone         TEXT,
  email         TEXT,
  relation      TEXT, -- ex: "Grand-mère", "Père", etc.
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : l'abonné gère ses propres membres
ALTER TABLE protected_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner gère ses membres"
  ON protected_members FOR ALL USING (auth.uid() = owner_id);

-- ============================================================
-- TABLE : analyses
-- Chaque analyse anti-arnaque effectuée
-- ============================================================
CREATE TABLE analyses (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id       UUID REFERENCES profiles(id) ON DELETE SET NULL,
  member_id     UUID REFERENCES protected_members(id) ON DELETE SET NULL,
  ip_hash       TEXT, -- Hash de l'IP pour le rate limiting (jamais l'IP brute)
  content_hash  TEXT NOT NULL, -- Hash du contenu analysé (jamais le contenu brut)
  content_type  TEXT NOT NULL CHECK (content_type IN ('text', 'url', 'sms', 'email')),
  score         INTEGER NOT NULL CHECK (score BETWEEN 0 AND 100),
  verdict       TEXT NOT NULL CHECK (verdict IN ('LÉGITIME', 'SUSPECT', 'ARNAQUE')),
  signals       JSONB,          -- Signaux détectés (anonymisés)
  advice        TEXT,
  summary       TEXT,
  alert_sent    BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : utilisateur voit ses propres analyses
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Utilisateur voit ses analyses"
  ON analyses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Utilisateur crée une analyse"
  ON analyses FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- ============================================================
-- TABLE : alerts
-- Alertes envoyées aux référents famille
-- ============================================================
CREATE TABLE alerts (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_id   UUID NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  owner_id      UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  member_id     UUID REFERENCES protected_members(id) ON DELETE SET NULL,
  channel       TEXT NOT NULL CHECK (channel IN ('push', 'email', 'sms')),
  status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  sent_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owner voit ses alertes"
  ON alerts FOR SELECT USING (auth.uid() = owner_id);

-- ============================================================
-- TABLE : waitlist
-- Liste d'attente avant lancement
-- ============================================================
CREATE TABLE waitlist (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email         TEXT NOT NULL UNIQUE,
  source        TEXT DEFAULT 'landing', -- landing, referral, etc.
  ip_hash       TEXT,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- RLS : insertion publique, lecture admin uniquement
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Insertion publique waitlist"
  ON waitlist FOR INSERT WITH CHECK (TRUE);

-- ============================================================
-- TABLE : rate_limits
-- Contrôle du nombre d'analyses gratuites par IP
-- ============================================================
CREATE TABLE rate_limits (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ip_hash       TEXT NOT NULL UNIQUE,
  count         INTEGER DEFAULT 1,
  reset_at      TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Pas d'accès RLS direct (géré uniquement via service role)
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- TRIGGER : création automatique du profil à l'inscription
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- TRIGGER : mise à jour updated_at automatique
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- INDEX pour les performances
-- ============================================================
CREATE INDEX idx_analyses_user_id ON analyses(user_id);
CREATE INDEX idx_analyses_created_at ON analyses(created_at DESC);
CREATE INDEX idx_protected_members_owner ON protected_members(owner_id);
CREATE INDEX idx_alerts_owner ON alerts(owner_id);
CREATE INDEX idx_rate_limits_ip ON rate_limits(ip_hash);
CREATE INDEX idx_rate_limits_reset ON rate_limits(reset_at);

-- ============================================================
-- Nettoyage automatique des rate_limits expirés
-- (À configurer dans Supabase > Edge Functions > Cron)
-- ============================================================
-- SELECT cron.schedule('cleanup-rate-limits', '0 * * * *',
--   'DELETE FROM rate_limits WHERE reset_at < NOW()');
