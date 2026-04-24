import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Conditions Générales d\'Utilisation — Surevia',
  description: 'Les conditions générales d\'utilisation du service Surevia.',
}

export default function CguPage() {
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
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">Conditions Générales d'Utilisation</h1>
          <p className="text-slate-500 text-sm">Dernière mise à jour : 22 avril 2026</p>
        </header>

        <div className="space-y-10 text-slate-400 leading-relaxed">

          <section>
            <h2 className="text-white font-bold text-lg mb-3">1. Objet</h2>
            <p>
              Les présentes Conditions Générales d'Utilisation (CGU) régissent l'accès et l'utilisation
              du service Surevia, plateforme de détection d'arnaques par intelligence artificielle,
              accessible à l'adresse surevia.fr. En créant un compte ou en utilisant le service,
              vous acceptez sans réserve les présentes CGU.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">2. Description du service</h2>
            <p>
              Surevia permet aux utilisateurs d'analyser des textes, messages et URLs afin de détecter
              d'éventuelles tentatives d'arnaque, de phishing ou de fraude. Les résultats fournis par
              notre IA sont indicatifs et ne constituent pas un avis juridique ou financier.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">3. Inscription et compte</h2>
            <p className="mb-3">
              L'accès au service nécessite la création d'un compte avec une adresse e-mail valide.
              Vous vous engagez à :
            </p>
            <ul className="space-y-2 pl-4">
              {[
                'Fournir des informations exactes lors de l\'inscription',
                'Maintenir la confidentialité de vos identifiants',
                'Ne pas partager votre compte avec des tiers',
                'Notifier immédiatement tout accès non autorisé',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">4. Abonnements et paiement</h2>
            <p className="mb-3">
              Surevia propose des abonnements mensuels et annuels. Le paiement est effectué via Stripe.
              En souscrivant un abonnement :
            </p>
            <ul className="space-y-2 pl-4">
              {[
                'Vous autorisez le prélèvement automatique à chaque période de facturation',
                'Vous pouvez résilier à tout moment depuis votre espace client',
                'La résiliation prend effet à la fin de la période en cours',
                'Aucun remboursement partiel ne sera effectué pour les périodes entamées',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">5. Utilisation acceptable</h2>
            <p className="mb-3">Il est strictement interdit d'utiliser Surevia pour :</p>
            <ul className="space-y-2 pl-4">
              {[
                'Tenter de contourner ou exploiter les systèmes d\'IA',
                'Soumettre des données personnelles de tiers sans leur consentement',
                'Effectuer du scraping ou de l\'accès automatisé non autorisé',
                'Toute activité illégale ou contraire à l\'ordre public',
              ].map(item => (
                <li key={item} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">6. Limitation de responsabilité</h2>
            <p>
              Surevia fournit un outil d'aide à la détection. Nos analyses sont basées sur des modèles
              probabilistes et peuvent être imprécises. Surevia ne saurait être tenu responsable de
              décisions prises sur la base des résultats fournis, ni de tout dommage indirect résultant
              de l'utilisation ou de l'impossibilité d'utiliser le service.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">7. Propriété intellectuelle</h2>
            <p>
              L'ensemble des éléments constituant le service Surevia (marque, logo, interface, code,
              modèles IA) sont la propriété exclusive de Surevia SAS. Toute reproduction ou utilisation
              sans autorisation écrite préalable est interdite.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">8. Résiliation</h2>
            <p>
              Surevia se réserve le droit de suspendre ou supprimer tout compte ne respectant pas
              les présentes CGU, sans préavis ni remboursement. Vous pouvez supprimer votre compte
              à tout moment depuis les paramètres de votre espace client.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">9. Droit applicable</h2>
            <p>
              Les présentes CGU sont régies par le droit français. En cas de litige, les tribunaux
              compétents du ressort de Paris seront seuls compétents.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">10. Contact</h2>
            <p>
              Pour toute question relative aux CGU :{' '}
              <a href="mailto:contact@surevia.fr" className="text-blue-400 hover:text-blue-300 transition-colors">
                contact@surevia.fr
              </a>
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
