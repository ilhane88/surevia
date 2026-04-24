# 🛡️ Surevia — Protection Anti-Arnaque par l'IA

Application web de détection d'arnaques avec alertes famille en temps réel.

## Stack technique

- **Frontend** : Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Base de données** : Supabase (PostgreSQL + Auth + RLS)
- **IA** : Claude API (Anthropic)
- **Paiements** : Stripe (abonnements récurrents)
- **Emails** : Resend
- **Hébergement** : Vercel

---

## Installation locale

### 1. Cloner et installer les dépendances

```bash
git clone https://github.com/ton-compte/surevia.git
cd surevia
npm install
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env.local
# Remplir toutes les valeurs dans .env.local
```

### 3. Configurer Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **SQL Editor** et coller le contenu de `supabase_schema.sql`
3. Copier les clés API dans `.env.local`

### 4. Configurer Stripe

1. Créer un compte sur [stripe.com](https://stripe.com)
2. Créer 3 produits avec abonnements mensuels :
   - Solo : 4,99 €/mois
   - Famille : 9,99 €/mois
   - Famille+ : 14,99 €/mois
3. Copier les `price_id` dans `.env.local`
4. Configurer le webhook : `https://ton-domaine.com/api/webhook`
   - Événements à écouter :
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`
     - `checkout.session.completed`

### 5. Lancer en développement

```bash
npm run dev
# Ouvrir http://localhost:3000
```

### 6. Tester les webhooks Stripe en local

```bash
# Installer Stripe CLI
brew install stripe/stripe-cli/stripe
stripe login
stripe listen --forward-to localhost:3000/api/webhook
```

---

## Déploiement sur Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

Ajouter toutes les variables d'environnement dans le dashboard Vercel.

---

## Architecture sécurité

### Protection des données (RGPD)

- **Jamais de contenu brut stocké** : les messages analysés sont hashés (SHA-256) avant stockage
- **Jamais d'IP brute stockée** : hash HMAC de l'IP avec une clé secrète
- **RLS Supabase** : chaque utilisateur ne voit que ses propres données
- **Chiffrement en transit** : HTTPS forcé + HSTS en production

### Headers de sécurité

Tous configurés dans `middleware.ts` :
- `X-Frame-Options: DENY` — anti-clickjacking
- `X-Content-Type-Options: nosniff` — anti-MIME sniffing
- `Content-Security-Policy` — XSS protection
- `Strict-Transport-Security` — force HTTPS
- `Referrer-Policy` — contrôle des infos de navigation

### Rate limiting

- Utilisateurs non connectés : 2 analyses/24h par IP (hashée)
- Utilisateurs connectés : limites selon le plan
- Géré en base de données (table `rate_limits`)

### Validation

- Toutes les entrées validées avec **Zod** avant traitement
- Taille max du contenu : 5000 caractères
- Webhooks Stripe vérifiés par signature cryptographique

---

## Structure des fichiers

```
surevia/
├── app/
│   ├── api/
│   │   ├── analyze/route.ts      ← Analyse IA principale
│   │   ├── webhook/route.ts      ← Webhooks Stripe
│   │   └── subscribe/route.ts   ← Création checkout Stripe
│   ├── (auth)/
│   │   ├── login/page.tsx        ← Connexion
│   │   └── signup/page.tsx       ← Inscription
│   ├── dashboard/page.tsx        ← Dashboard utilisateur
│   └── page.tsx                  ← Landing page
├── lib/
│   └── supabase.ts              ← Clients Supabase (browser/server/admin)
├── middleware.ts                 ← Auth + headers sécurité
├── supabase_schema.sql          ← Schéma BDD complet
└── .env.example                 ← Variables d'environnement
```

---

## Roadmap

- [x] MVP analyse texte/lien
- [x] Auth Supabase (email/password)
- [x] Abonnements Stripe
- [x] Rate limiting IP
- [x] Headers sécurité
- [ ] App mobile (React Native / Expo)
- [ ] Alertes famille push notifications
- [ ] Dashboard famille complet
- [ ] Emails transactionnels (Resend)
- [ ] Détection appels (selon contraintes iOS/Android)
- [ ] Version entreprise

---

## Conformité RGPD

- Données traitées en Union Européenne (Supabase EU region)
- Contenu analysé non conservé
- IPs anonymisées par hash
- Droit à l'effacement : suppression compte = suppression de toutes les données (CASCADE)
- Politique de confidentialité à rédiger avant lancement

---

*Surevia — Protégez ce qui compte vraiment.*
