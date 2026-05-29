'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const shouldReduce = useReducedMotion()

  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col overflow-hidden">

      {/* Subtle background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-48 -right-48 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-70" />
        <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-60" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[300px] bg-sky-50 rounded-full blur-3xl opacity-80" />
      </div>

      {/* Top nav */}
      <nav className="relative z-10 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto w-full" aria-label="Navigation">
        <Link href="/" className="flex items-center group" aria-label="Retour à l'accueil Surevia">
          <Image src="/logo-surevia-noir.png" alt="Surevia" width={400} height={113} className="h-9 w-auto" priority />
        </Link>
        <Link
          href="/"
          className="text-slate-500 hover:text-slate-900 text-sm font-medium transition-colors duration-150 flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Retour
        </Link>
      </nav>

      {/* Main content */}
      <motion.main
        id="main-content"
        className="relative z-10 flex-1 flex items-center justify-center px-4 py-8"
        initial={{ opacity: 0, y: shouldReduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.main>

      <footer className="relative z-10 px-6 py-4 text-center text-slate-400 text-xs">
        © {new Date().getFullYear()} Surevia · RGPD conforme · Données traitées en Europe
      </footer>
    </div>
  )
}
