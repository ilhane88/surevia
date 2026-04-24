'use client'

import { useState, useEffect, useMemo } from 'react'
import { createBrowserClient } from '@/lib/supabase'
import clsx from 'clsx'

interface Analysis {
  id: string
  content_type: string
  score: number
  verdict: 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'
  created_at: string
}

type FilterType = 'all' | 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'

const VERDICT_CONFIG = {
  ARNAQUE:  { badge: 'bg-red-50 text-red-700 border-red-200',    dot: 'bg-red-500',    score: 'text-red-600',    label: 'Arnaque' },
  SUSPECT:  { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500', score: 'text-amber-600', label: 'Suspect' },
  LÉGITIME: { badge: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500', score: 'text-green-600', label: 'Légitime' },
}

const TYPE_LABELS: Record<string, string> = { text: 'Texte', url: 'Lien', sms: 'SMS', email: 'Email' }
const PAGE_SIZE = 20

const Skeleton = () => (
  <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="px-5 py-4 border-b border-slate-100 flex items-center gap-4">
        <div className="w-14 h-5 bg-slate-200 rounded-full animate-pulse" />
        <div className="flex-1 h-4 bg-slate-100 rounded animate-pulse" />
        <div className="w-8 h-6 bg-slate-200 rounded animate-pulse" />
      </div>
    ))}
  </div>
)

export default function HistoryPage() {
  const [analyses, setAnalyses]   = useState<Analysis[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState<string | null>(null)
  const [search, setSearch]       = useState('')
  const [filter, setFilter]       = useState<FilterType>('all')
  const [expanded, setExpanded]   = useState<string | null>(null)
  const [page, setPage]           = useState(1)

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { setLoading(false); return }
      const { data, error: fetchError } = await supabase
        .from('analyses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(500)
      if (fetchError) { setError('Impossible de charger l\'historique.'); setLoading(false); return }
      setAnalyses(data || [])
      setLoading(false)
    })
  }, [])

  const filtered = useMemo(() => {
    return analyses.filter((a) => {
      if (filter !== 'all' && a.verdict !== filter) return false
      if (search) {
        const s = search.toLowerCase()
        if (!a.verdict.toLowerCase().includes(s) && !TYPE_LABELS[a.content_type]?.toLowerCase().includes(s)) return false
      }
      return true
    })
  }, [analyses, filter, search])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function handleExportCSV() {
    const header = 'Date,Type,Verdict,Score'
    const rows = filtered.map((a) =>
      [
        new Date(a.created_at).toLocaleString('fr-FR'),
        TYPE_LABELS[a.content_type] || a.content_type,
        a.verdict,
        a.score,
      ].join(',')
    )
    const csv  = [header, ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = `surevia-historique-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const stats = {
    total:    analyses.length,
    arnaques: analyses.filter((a) => a.verdict === 'ARNAQUE').length,
    suspects: analyses.filter((a) => a.verdict === 'SUSPECT').length,
    legits:   analyses.filter((a) => a.verdict === 'LÉGITIME').length,
  }

  return (
    <div className="p-4 sm:p-6 xl:p-8">

      {/* ── Mini stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total', value: stats.total,    color: 'border-l-blue-500',   val: 'text-slate-900', filter: 'all' as FilterType },
          { label: 'Arnaques', value: stats.arnaques, color: 'border-l-red-500',    val: 'text-red-600',   filter: 'ARNAQUE' as FilterType },
          { label: 'Suspects', value: stats.suspects, color: 'border-l-amber-500',  val: 'text-amber-600', filter: 'SUSPECT' as FilterType },
          { label: 'Légitimes', value: stats.legits,  color: 'border-l-green-500',  val: 'text-green-600', filter: 'LÉGITIME' as FilterType },
        ].map((s) => (
          <button
            key={s.label}
            onClick={() => { setFilter(s.filter); setPage(1) }}
            className={clsx(
              'bg-white rounded-xl border border-slate-200 border-l-[3px] p-4 text-left hover:shadow-md transition-shadow',
              s.color,
              filter === s.filter ? 'ring-2 ring-blue-400' : ''
            )}
          >
            <p className="text-xs text-slate-500 font-semibold mb-1">{s.label}</p>
            <p className={clsx('text-2xl font-extrabold tabular-nums', s.val)}>{s.value}</p>
          </button>
        ))}
      </div>

      {/* ── Toolbar ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mb-4">
        <div className="px-5 py-4 flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
            </svg>
            <input
              type="text"
              placeholder="Rechercher…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all hover:border-slate-300"
            />
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {([
              { value: 'all', label: 'Tout' },
              { value: 'ARNAQUE', label: 'Arnaques' },
              { value: 'SUSPECT', label: 'Suspects' },
              { value: 'LÉGITIME', label: 'Légitimes' },
            ] as const).map((f) => (
              <button
                key={f.value}
                onClick={() => { setFilter(f.value); setPage(1) }}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 border',
                  filter === f.value
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Export */}
          <button
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Exporter CSV
          </button>
        </div>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <Skeleton />
      ) : error ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <svg className="w-10 h-10 text-red-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <p className="text-slate-700 font-semibold mb-1">Impossible de charger l'historique</p>
          <p className="text-slate-500 text-sm mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
            Réessayer →
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center">
          <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-slate-700 font-semibold mb-1">
            {analyses.length === 0 ? 'Aucune analyse pour l\'instant' : 'Aucun résultat'}
          </p>
          <p className="text-slate-400 text-sm mb-4">
            {analyses.length === 0 ? 'Vos analyses apparaîtront ici après votre premier scan.' : 'Essayez un autre filtre ou terme de recherche.'}
          </p>
          {analyses.length === 0 && (
            <a href="/dashboard/scan" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
              Analyser un message →
            </a>
          )}
          {analyses.length > 0 && (
            <button onClick={() => { setFilter('all'); setSearch('') }} className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
              Réinitialiser les filtres
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-100 text-xs text-slate-400 font-semibold">
            {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
          </div>

          {/* Table header */}
          <div className="hidden sm:grid grid-cols-[1fr_80px_80px_80px_80px] gap-4 px-5 py-3 border-b border-slate-100 text-xs text-slate-500 font-bold uppercase tracking-wider">
            <span>Date</span>
            <span className="text-center">Type</span>
            <span className="text-center">Verdict</span>
            <span className="text-center">Score</span>
            <span className="text-center">Risque</span>
          </div>

          <div className="divide-y divide-slate-100">
            {paginated.map((analysis) => {
              const vcfg = VERDICT_CONFIG[analysis.verdict] ?? { badge: 'bg-slate-50 text-slate-600 border-slate-200', dot: 'bg-slate-400', score: 'text-slate-600', label: analysis.verdict }
              const isExpanded = expanded === analysis.id
              return (
                <div key={analysis.id}>
                  <button
                    onClick={() => setExpanded(isExpanded ? null : analysis.id)}
                    className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:bg-slate-50"
                    aria-expanded={isExpanded}
                  >
                    <div className="hidden sm:grid grid-cols-[1fr_80px_80px_80px_80px] gap-4 items-center">
                      <time className="text-sm text-slate-700" dateTime={analysis.created_at}>
                        {new Date(analysis.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </time>
                      <div className="flex justify-center">
                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-lg font-medium">
                          {TYPE_LABELS[analysis.content_type] ?? analysis.content_type}
                        </span>
                      </div>
                      <div className="flex justify-center">
                        <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-full border', vcfg.badge)}>
                          {vcfg.label}
                        </span>
                      </div>
                      <div className={clsx('text-lg font-extrabold tabular-nums text-center', vcfg.score)}>
                        {analysis.score}
                      </div>
                      <div className="flex justify-center">
                        <div className="w-12 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={clsx('h-full rounded-full', vcfg.dot)}
                            style={{ width: `${analysis.score}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Mobile view */}
                    <div className="sm:hidden flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={clsx('w-2.5 h-2.5 rounded-full flex-shrink-0', vcfg.dot)} aria-hidden="true" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className={clsx('text-xs font-bold px-2 py-0.5 rounded-full border', vcfg.badge)}>{vcfg.label}</span>
                            <span className="text-xs text-slate-400">{TYPE_LABELS[analysis.content_type]}</span>
                          </div>
                          <time className="text-xs text-slate-400" dateTime={analysis.created_at}>
                            {new Date(analysis.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </time>
                        </div>
                      </div>
                      <div className={clsx('text-xl font-extrabold tabular-nums flex-shrink-0', vcfg.score)}>{analysis.score}</div>
                    </div>
                  </button>

                  {/* Expanded detail */}
                  {isExpanded && (
                    <div className="px-5 pb-4 pt-0 bg-slate-50 border-t border-slate-100">
                      <div className="pt-4 space-y-3">
                        <div>
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">Score de risque</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div className={clsx('h-full rounded-full', vcfg.dot)} style={{ width: `${analysis.score}%` }} />
                            </div>
                            <span className={clsx('text-sm font-bold tabular-nums', vcfg.score)}>{analysis.score}/100</span>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <p className="text-slate-400 font-semibold mb-0.5">Type</p>
                            <p className="text-slate-700 font-bold">{TYPE_LABELS[analysis.content_type] ?? analysis.content_type}</p>
                          </div>
                          <div>
                            <p className="text-slate-400 font-semibold mb-0.5">Analysé le</p>
                            <p className="text-slate-700 font-bold">
                              {new Date(analysis.created_at).toLocaleString('fr-FR')}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-sm text-slate-500">Page {page} / {totalPages}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Précédent
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
