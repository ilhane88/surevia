import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Politique de confidentialité — Surevia',
  description: 'Comment Surevia collecte, utilise et protège vos données personnelles.',
}

export default function ConfidentialitePage() {
  return (
    <div className="min-h-screen bg-[#080d17] text-white">
      <div className="max-w-3xl mx-auto px-5 py-16 sm:py-24">

        <Link href="/" className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-300 text-sm transition-colors mb-10">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Retour
        </Link>

        <header className="mb-12">
          <span className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-blue-400 text-xs font-bold uppercase tracking-widest mb-5">
            Légal
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">Politique de confidentialité</h1>
          <p className="text-slate-500 text-sm">Dernière mise à jour : 22 avril 2026</p>
        </header>

        <div className="space-y-10 text-slate-400 leading-relaxed">

          <section>
            <h2 className="text-white font-bold text-lg mb-3">1. Qui sommes-nous ?</h2>
            <p>
              Surevia est un service de détection d'arnaques par intelligence artificielle, édité par Surevia SAS.
              Nous nous engageons à protéger la vie privée de nos utilisateurs et à traiter leurs données personnelles
              conformément au Règlement Général sur la Protection des Données (RGPD).
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">2. Données collectées</h2>
            <p className="mb-3">Nous collectons les données suivantes :</p>
            <ul className="space-y-2 pl-4">
              {[
                'Adresse e-mail (lors de l\'inscription)',
                'Contenu des analyses effectuées (textes, URLs soumises)',
                'Données de navigation et d\'utilisation (logs, adresse IP)',
                'Informations de paiement (traitées par notre prestataire Stripe, non stockées chez nous)',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">3. Finalités du traitement</h2>
            <p className="mb-3">Vos données sont utilisées pour :</p>
            <ul className="space-y-2 pl-4">
              {[
                'Fournir le service d\'analyse et de détection d\'arnaques',
                'Gérer votre compte et votre abonnement',
                'Améliorer la précision de nos modèles d\'IA',
                'Vous envoyer des communications liées au service (alertes, factures)',
                'Respecter nos obligations légales',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">4. Durée de conservation</h2>
            <p>
              Vos données de compte sont conservées pendant toute la durée de votre abonnement,
              puis supprimées dans un délai de 30 jours après résiliation. Les logs techniques
              sont conservés 12 mois. Les données de facturation sont conservées 10 ans conformément
              aux obligations comptables.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">5. Partage des données</h2>
            <p className="mb-3">
              Nous ne vendons jamais vos données. Nous pouvons les partager uniquement avec :
            </p>
            <ul className="space-y-2 pl-4">
              {[
                'Stripe (traitement des paiements)',
                'Supabase (hébergement de la base de données, Europe)',
                'Anthropic / OpenAI (traitement des analyses IA — données anonymisées)',
                'Autorités compétentes si requis par la loi',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">6. Vos droits</h2>
            <p className="mb-3">Conformément au RGPD, vous disposez des droits suivants :</p>
            <ul className="space-y-2 pl-4">
              {[
                'Droit d\'accès à vos données',
                'Droit de rectification',
                'Droit à l\'effacement ("droit à l\'oubli")',
                'Droit à la portabilité',
                'Droit d\'opposition au traitement',
                'Droit de retirer votre consentement à tout moment',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-3">
              Pour exercer ces droits, contactez-nous à{' '}
              <a href="mailto:contact@surevia.fr" className="text-blue-400 hover:text-blue-300 transition-colors">
                contact@surevia.fr
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">7. Cookies</h2>
            <p>
              Nous utilisons uniquement des cookies essentiels au fonctionnement du service
              (session d\'authentification, préférences). Aucun cookie publicitaire ou de tracking
              tiers n\'est utilisé.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">8. Contact</h2>
            <p>
              Pour toute question relative à la protection de vos données, vous pouvez nous écrire à{' '}
              <a href="mailto:contact@surevia.fr" className="text-blue-400 hover:text-blue-300 transition-colors">
                contact@surevia.fr
              </a>{' '}
              ou contacter la CNIL via{' '}
              <span className="text-slate-300">www.cnil.fr</span>.
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
