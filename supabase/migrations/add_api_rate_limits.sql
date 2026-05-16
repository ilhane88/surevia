CREATE TABLE IF NOT EXISTS api_rate_limits (
  id        uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  namespace text        NOT NULL,
  key       text        NOT NULL,
  count     integer     NOT NULL DEFAULT 1,
  reset_at  timestamptz NOT NULL,
  UNIQUE (namespace, key)
);

CREATE INDEX IF NOT EXISTS api_rate_limits_lookup_idx ON api_rate_limits (namespace, key);

-- Nettoyage automatique des entrées expirées (si pg_cron est activé sur Supabase)
-- SELECT cron.schedule('cleanup-api-rate-limits', '0 * * * *',
--   $$DELETE FROM api_rate_limits WHERE reset_at < NOW()$$);

ALTER TABLE api_rate_limits ENABLE ROW LEVEL SECURITY;
-- Accès uniquement via service_role (jamais exposé côté client)
