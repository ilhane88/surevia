import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#080d17] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-blue-600/10 border border-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-blue-400 text-sm font-semibold tracking-widest uppercase mb-3">Erreur 404</p>
        <h1 className="text-3xl font-bold text-white mb-3">Page introuvable</h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          Cette page n'existe pas ou a été déplacée.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/20 active:scale-[0.98]"
          >
            Retour à l'accueil
          </Link>
          <Link
            href="/dashboard"
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold py-3 px-6 rounded-xl transition-all text-sm"
          >
            Mon dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
