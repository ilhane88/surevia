import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Mentions légales — Surevia',
  description: 'Mentions légales du service Surevia.',
}

export default function MentionsLegalesPage() {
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
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">Mentions légales</h1>
          <p className="text-slate-500 text-sm">Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique</p>
        </header>

        <div className="space-y-10 text-slate-400 leading-relaxed">

          <section>
            <h2 className="text-white font-bold text-lg mb-4">Éditeur du site</h2>
            <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 space-y-2.5 text-sm">
              {[
                ['Raison sociale', 'Surevia SAS'],
                ['Forme juridique', 'Société par Actions Simplifiée (SAS)'],
                ['Capital social', '1 000 €'],
                ['SIREN', 'En cours d\'immatriculation'],
                ['Siège social', 'France'],
                ['Directeur de publication', 'Surevia SAS'],
                ['Contact', 'contact@surevia.fr'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="text-slate-500 sm:w-48 flex-shrink-0">{label}</span>
                  <span className="text-slate-300">
                    {label === 'Contact'
                      ? <a href="mailto:contact@surevia.fr" className="text-blue-400 hover:text-blue-300 transition-colors">{value}</a>
                      : value
                    }
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-4">Hébergement</h2>
            <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 space-y-2.5 text-sm">
              {[
                ['Hébergeur', 'Vercel Inc.'],
                ['Adresse', '340 Pine Street, Suite 801, San Francisco, CA 94104, USA'],
                ['Base de données', 'Supabase (hébergée en Europe — région eu-west)'],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col sm:flex-row sm:gap-4">
                  <span className="text-slate-500 sm:w-48 flex-shrink-0">{label}</span>
                  <span className="text-slate-300">{value}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">Propriété intellectuelle</h2>
            <p>
              L'ensemble du contenu de ce site (textes, images, interfaces, code, marque "Surevia") est
              protégé par le droit de la propriété intellectuelle. Toute reproduction, représentation,
              modification ou exploitation, même partielle, sans l'accord préalable écrit de Surevia SAS,
              est strictement interdite et constitue une contrefaçon.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">Données personnelles</h2>
            <p>
              Le traitement des données personnelles des utilisateurs est décrit dans notre{' '}
              <Link href="/confidentialite" className="text-blue-400 hover:text-blue-300 transition-colors">
                Politique de confidentialité
              </Link>. Conformément au RGPD, vous pouvez exercer vos droits en contactant{' '}
              <a href="mailto:contact@surevia.fr" className="text-blue-400 hover:text-blue-300 transition-colors">
                contact@surevia.fr
              </a>.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">Limitation de responsabilité</h2>
            <p>
              Surevia s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées
              sur ce site. Cependant, Surevia ne peut garantir l'exactitude, la précision ou
              l'exhaustivité des informations mises à disposition. Surevia décline toute responsabilité
              pour toute imprécision, inexactitude ou omission portant sur des informations disponibles
              sur ce site.
            </p>
          </section>

          <section>
            <h2 className="text-white font-bold text-lg mb-3">Droit applicable</h2>
            <p>
              Les présentes mentions légales sont régies par le droit français.
              Tout litige relatif à l'utilisation du site surevia.fr relève de la compétence
              exclusive des juridictions françaises.
            </p>
          </section>

        </div>
      </div>
    </div>
  )
}
