import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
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
        <Link href="/" className="flex items-center gap-2.5 group" aria-label="Retour à l'accueil Surevia">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-600/20 group-hover:bg-blue-700 transition-colors duration-150">
            <svg className="w-[17px] h-[17px] text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-slate-900 font-extrabold text-xl tracking-tight">Surevia</span>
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
      <main id="main-content" className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        {children}
      </main>

      <footer className="relative z-10 px-6 py-4 text-center text-slate-400 text-xs">
        © {new Date().getFullYear()} Surevia · RGPD conforme · Données traitées en Europe
      </footer>
    </div>
  )
}
