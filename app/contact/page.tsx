import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Contact — Surevia',
  description: 'Contactez l\'équipe Surevia pour toute question ou demande d\'assistance.',
}

export default function ContactPage() {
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
            Contact
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-3">On est là pour vous</h1>
          <p className="text-slate-400 text-base">Une question, un problème, une suggestion ? Écrivez-nous.</p>
        </header>

        <div className="grid sm:grid-cols-2 gap-4 mb-12">

          <a
            href="mailto:contact@surevia.fr"
            className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-6 hover:bg-white/[0.07] hover:border-white/[0.13] transition-all duration-200 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h2 className="text-white font-bold mb-1">E-mail</h2>
            <p className="text-slate-500 text-sm mb-3">Réponse sous 24h ouvrées</p>
            <span className="text-blue-400 text-sm group-hover:text-blue-300 transition-colors">
              contact@surevia.fr
            </span>
          </a>

          <div className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-white font-bold mb-1">Support</h2>
            <p className="text-slate-500 text-sm mb-3">Pour les abonnés — accès prioritaire</p>
            <span className="text-slate-500 text-sm">
              Via votre espace client
            </span>
          </div>

        </div>

        <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 sm:p-8">
          <h2 className="text-white font-bold text-lg mb-6">Envoyer un message</h2>
          <form
            action="mailto:contact@surevia.fr"
            method="get"
            encType="text/plain"
            className="space-y-5"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold text-slate-300 mb-2">
                  Nom
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Votre nom"
                  className="w-full bg-white/[0.06] border border-white/[0.10] rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-[15px] hover:border-white/[0.18] hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/40 focus:bg-white/[0.08] transition-all duration-200"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-slate-300 mb-2">
                  E-mail
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  className="w-full bg-white/[0.06] border border-white/[0.10] rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-[15px] hover:border-white/[0.18] hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/40 focus:bg-white/[0.08] transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-semibold text-slate-300 mb-2">
                Sujet
              </label>
              <select
                id="subject"
                name="subject"
                className="w-full bg-white/[0.06] border border-white/[0.10] rounded-xl px-4 py-3.5 text-white text-[15px] hover:border-white/[0.18] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/40 transition-all duration-200 appearance-none"
              >
                <option value="" className="bg-[#0f1623]">Choisir un sujet</option>
                <option value="support" className="bg-[#0f1623]">Support technique</option>
                <option value="facturation" className="bg-[#0f1623]">Facturation / abonnement</option>
                <option value="rgpd" className="bg-[#0f1623]">Données personnelles (RGPD)</option>
                <option value="partenariat" className="bg-[#0f1623]">Partenariat</option>
                <option value="autre" className="bg-[#0f1623]">Autre</option>
              </select>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-semibold text-slate-300 mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="body"
                rows={5}
                placeholder="Décrivez votre demande..."
                className="w-full bg-white/[0.06] border border-white/[0.10] rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-[15px] hover:border-white/[0.18] hover:bg-white/[0.08] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/40 focus:bg-white/[0.08] transition-all duration-200 resize-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 px-7 rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/20 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Envoyer le message
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </button>
          </form>
        </div>

      </div>
    </div>
  )
}
