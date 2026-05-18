-- Migration : ajout colonne phone sur profiles
-- À exécuter dans Supabase Dashboard > SQL Editor

-- Colonne phone (nullable) pour stocker le numéro saisi par l'owner lors d'une invitation
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS phone TEXT;
