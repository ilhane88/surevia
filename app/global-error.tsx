'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('[Global Error]', error)
  }, [error])

  return (
    <html lang="fr">
      <body className="min-h-screen bg-[#080d17] flex items-center justify-center px-4" style={{ fontFamily: 'system-ui, sans-serif' }}>
        <div className="text-center max-w-md">
          <p style={{ color: '#f87171', fontSize: 13, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
            Erreur critique
          </p>
          <h1 style={{ color: 'white', fontSize: 28, fontWeight: 700, marginBottom: 12 }}>
            Surevia rencontre un problème
          </h1>
          <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 32 }}>
            Une erreur inattendue s'est produite. Réessayez dans quelques instants.
          </p>
          <button
            onClick={reset}
            style={{ background: '#2563eb', color: 'white', fontWeight: 600, padding: '12px 24px', borderRadius: 12, border: 'none', cursor: 'pointer', fontSize: 14 }}
          >
            Réessayer
          </button>
        </div>
      </body>
    </html>
  )
}
