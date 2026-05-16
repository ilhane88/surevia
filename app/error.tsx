'use client'

import { useEffect } from 'react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[App Error]', error)
  }, [error])

  return (
    <div className="min-h-screen bg-[#080d17] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-red-400 text-sm font-semibold tracking-widest uppercase mb-3">Erreur inattendue</p>
        <h1 className="text-3xl font-bold text-white mb-3">Quelque chose s'est mal passé</h1>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          Une erreur s'est produite. Réessayez ou revenez à l'accueil.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/20 active:scale-[0.98]"
          >
            Réessayer
          </button>
          <a
            href="/"
            className="bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 font-semibold py-3 px-6 rounded-xl transition-all text-sm"
          >
            Retour à l'accueil
          </a>
        </div>
        {error.digest && (
          <p className="text-slate-600 text-xs mt-6">Réf : {error.digest}</p>
        )}
      </div>
    </div>
  )
}
