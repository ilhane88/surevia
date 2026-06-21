'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const STORAGE_KEY = 'surevia_cookie_dismissed'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true)
    } catch {}
  }, [])

  function accept() {
    try { localStorage.setItem(STORAGE_KEY, '1') } catch {}
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-label="Information cookies"
      className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6"
    >
      <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-700/60 rounded-2xl shadow-2xl shadow-black/40 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-slate-300 text-sm leading-relaxed">
            Surevia utilise uniquement des cookies <span className="text-white font-semibold">strictement nécessaires</span> au fonctionnement du service (session, sécurité). Aucun cookie publicitaire ou de tracking.{' '}
            <Link href="/confidentialite" className="text-blue-400 hover:text-blue-300 underline underline-offset-2 transition-colors whitespace-nowrap">
              En savoir plus
            </Link>
          </p>
        </div>
        <button
          onClick={accept}
          className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-5 rounded-xl text-sm transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
        >
          J'ai compris
        </button>
      </div>
    </div>
  )
}
