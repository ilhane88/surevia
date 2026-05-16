'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createBrowserClient } from '@/lib/supabase'
import type { Profile, Analysis, ProtectedMember } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'
import clsx from 'clsx'

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [display, setDisplay] = useState(0)
  const elRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = elRef.current
    if (!el) return
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      const start = Date.now()
      const dur = 900
      const tick = () => {
        const t = Math.min((Date.now() - start) / dur, 1)
        const eased = 1 - Math.pow(1 - t, 3)
        setDisplay(Math.round(target * eased))
        if (t < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [target])
  return <span ref={elRef}>{display}{suffix}</span>
}

interface Props {
  user: User
  profile: Profile | null
  analyses: Analysis[]
  members: ProtectedMember[]
  justSubscribed: boolean
}

type HomeTab = 'overview' | 'famille' | 'plan'

interface AnalysisResult {
  id?: string
  score: number
  verdict: 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'
  titre: string
  résumé: string
  signaux: Array<{ type: 'danger' | 'warning' | 'safe'; texte: string }>
  conseil: string
}

const Spinner = ({ className }: { className?: string }) => (
  <svg className={clsx('animate-spin', className)} fill="none" viewBox="0 0 24 24" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
)

export default function DashboardClient({ user, profile, analyses, members, justSubscribed }: Props) {
  const router  = useRouter()
  const [activeTab, setActiveTab] = useState<HomeTab>('overview')

  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target) } }),
      { threshold: 0.1 }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [activeTab])
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(
    justSubscribed ? { type: 'success', message: 'Abonnement activé ! Bienvenue dans Surevia.' } : null
  )

  // Quick scan state
  const [quickContent, setQuickContent] = useState('')
  const [analyzing, setAnalyzing]       = useState(false)
  const [scanResult, setScanResult]     = useState<AnalysisResult | null>(null)
  const [scanError, setScanError]       = useState<string | null>(null)

  // Family state — contacts
  const [showAddModal, setShowAddModal]   = useState(false)
  const [addForm, setAddForm]             = useState({ name: '', relation: '', phone: '', email: '' })
  const [addError, setAddError]           = useState<string | null>(null)
  const [addLoading, setAddLoading]       = useState(false)
  const [deletingId, setDeletingId]       = useState<string | null>(null)

  // Family state — invitations (comptes liés)
  const [inviteForm, setInviteForm]           = useState({ name: '', email: '', phone: '' })
  const [inviteLoading, setInviteLoading]     = useState(false)
  const [inviteError, setInviteError]         = useState<string | null>(null)
  const [inviteSuccess, setInviteSuccess]     = useState<string | null>(null)
  const [linkedMembers, setLinkedMembers]     = useState<Array<{ id: string; email: string; full_name: string | null; phone: string | null; created_at: string }>>([])
  const [removingLinkedId, setRemovingLinkedId] = useState<string | null>(null)

  useEffect(() => {
    const plan = profile?.plan
    if (plan !== 'famille' && plan !== 'famille_plus') return
    fetch('/api/invite')
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) setLinkedMembers(data.members ?? [])
      })
      .catch(() => {})
  }, [profile?.plan])

  const plan          = profile?.plan || 'free'
  const displayName   = profile?.full_name || user.email?.split('@')[0] || 'Utilisateur'
  const firstName     = displayName.split(' ')[0]
  const canFamily     = plan === 'famille' || plan === 'famille_plus'
  const maxMembers    = plan === 'famille' ? 5 : plan === 'famille_plus' ? 10 : 0
  const canAddMember  = canFamily && members.length < maxMembers

  const totalAnalyses = analyses.length
  const arnaques      = analyses.filter((a) => a.verdict === 'ARNAQUE').length
  const suspects      = analyses.filter((a) => a.verdict === 'SUSPECT').length
  const legitimes     = analyses.filter((a) => a.verdict === 'LÉGITIME').length
  const accuracy      = totalAnalyses > 0 ? Math.round(((legitimes) / totalAnalyses) * 100) : 0

  const planLabels: Record<string, { label: string; color: string }> = {
    free:         { label: 'Gratuit',  color: 'text-slate-500 bg-slate-100 border-slate-200' },
    solo:         { label: 'Solo',     color: 'text-blue-600 bg-blue-50 border-blue-200' },
    famille:      { label: 'Famille',  color: 'text-purple-600 bg-purple-50 border-purple-200' },
    famille_plus: { label: 'Famille+', color: 'text-amber-600 bg-amber-50 border-amber-200' },
  }
  const planInfo = planLabels[plan] || planLabels.free

  // ── Hour-based greeting ───────────────────────────────────────────────────────
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'

  // ── Quick scan ────────────────────────────────────────────────────────────────
  async function handleQuickScan(e: React.FormEvent) {
    e.preventDefault()
    if (!quickContent.trim() || analyzing) return
    setAnalyzing(true)
    setScanError(null)
    setScanResult(null)
    try {
      const res  = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: quickContent, content_type: 'text' }),
      })
      const data = await res.json()
      if (!res.ok) { setScanError(data.message || 'Erreur lors de l\'analyse.'); return }
      setScanResult(data)
      router.refresh()
    } catch {
      setScanError('Connexion impossible. Réessayez.')
    } finally {
      setAnalyzing(false)
    }
  }

  // ── Add member ────────────────────────────────────────────────────────────────
  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault()
    if (addLoading) return
    setAddLoading(true)
    setAddError(null)
    try {
      const res  = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(addForm) })
      const data = await res.json()
      if (!res.ok) { setAddError(data.error || 'Erreur lors de l\'ajout.'); return }
      setShowAddModal(false)
      setAddForm({ name: '', relation: '', phone: '', email: '' })
      router.refresh()
    } catch {
      setAddError('Connexion impossible. Réessayez.')
    } finally {
      setAddLoading(false)
    }
  }

  async function handleDeleteMember(id: string) {
    setDeletingId(id)
    try {
      await fetch(`/api/members?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      router.refresh()
    } catch { /* silently ignore */ } finally {
      setDeletingId(null)
    }
  }

  // ── Invite family member ─────────────────────────────────────────────────────
  async function handleInvite(e: React.FormEvent) {
    e.preventDefault()
    if (inviteLoading) return
    setInviteLoading(true)
    setInviteError(null)
    setInviteSuccess(null)
    try {
      const res = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inviteForm),
      })
      const data = await res.json()
      if (!res.ok) { setInviteError(data.error || 'Erreur lors de l\'envoi.'); return }
      setInviteSuccess(`Invitation envoyée à ${inviteForm.email} !`)
      setInviteForm({ name: '', email: '', phone: '' })
      fetch('/api/invite').then(r => r.ok ? r.json() : null).then(d => {
        if (d) setLinkedMembers(d.members ?? [])
      }).catch(() => {})
    } catch {
      setInviteError('Connexion impossible. Réessayez.')
    } finally {
      setInviteLoading(false)
    }
  }

  async function handleRemoveLinkedMember(id: string) {
    setRemovingLinkedId(id)
    try {
      await fetch(`/api/invite?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      setLinkedMembers(prev => prev.filter(m => m.id !== id))
    } catch { /* silently ignore */ } finally {
      setRemovingLinkedId(null)
    }
  }

  // ── Upgrade ───────────────────────────────────────────────────────────────────
  async function handleSubscribe(planName: string) {
    try {
      const res  = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: planName }) })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch { /* noop */ }
  }

  // ── Weekly chart data ─────────────────────────────────────────────────────────
  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
  const weekData = weekDays.map((_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    const dayStr = date.toISOString().split('T')[0]
    return analyses.filter((a) => a.created_at.startsWith(dayStr)).length
  })
  const maxCount = Math.max(...weekData, 1)

  return (
    <div className="p-4 sm:p-6 xl:p-8 pb-4">

      {/* ── Notification toast ── */}
      {notification && (
        <div
          role="alert"
          aria-live="assertive"
          className={clsx(
            'mb-5 flex items-center justify-between gap-4 p-4 rounded-xl border text-sm font-medium shadow-sm',
            notification.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          )}
        >
          <div className="flex items-center gap-3">
            <svg className={clsx('w-4 h-4 flex-shrink-0', notification.type === 'success' ? 'text-green-600' : 'text-red-600')} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {notification.type === 'success'
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              }
            </svg>
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="opacity-60 hover:opacity-100 transition-opacity p-1 rounded-lg hover:bg-black/5 flex-shrink-0" aria-label="Fermer">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}

      {/* ── Section tabs ── */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 mb-6 w-fit">
        {([
          { id: 'overview', label: 'Vue d\'ensemble' },
          { id: 'famille',  label: 'Ma Famille' },
          { id: 'plan',     label: 'Mon Plan' },
        ] as const).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap',
              activeTab === tab.id
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                : 'text-slate-500 hover:text-slate-900'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ═══ TAB: OVERVIEW ═══ */}
      {activeTab === 'overview' && (
        <div className="space-y-6">

          {/* Welcome banner */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-600/20">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-blue-100 text-sm font-medium mb-1">{greeting} 👋</p>
                <h2 className="text-xl font-bold tracking-tight">{firstName} — restez protégé aujourd'hui</h2>
                <p className="text-blue-100 text-sm mt-2 leading-relaxed">
                  {totalAnalyses === 0
                    ? 'Aucune analyse effectuée. Commencez par analyser un message suspect.'
                    : `${totalAnalyses} analyse${totalAnalyses > 1 ? 's' : ''} effectuée${totalAnalyses > 1 ? 's' : ''} · ${arnaques} arnaque${arnaques !== 1 ? 's' : ''} bloquée${arnaques !== 1 ? 's' : ''}`
                  }
                </p>
              </div>
              <div className="flex-shrink-0 hidden sm:block">
                <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <Link
                href="/dashboard/scan"
                className="inline-flex items-center gap-2 bg-white text-blue-700 font-bold text-sm px-4 py-2 rounded-xl shadow-sm hover:bg-blue-50 transition-colors active:scale-[0.97]"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" /></svg>
                Analyser maintenant
              </Link>
              <Link href="/dashboard/history" className="inline-flex items-center gap-2 bg-blue-500/30 hover:bg-blue-500/40 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-colors">
                Voir l'historique
              </Link>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total analyses',   numeric: totalAnalyses, suffix: '',  sub: 'ce mois',       icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z', border: 'border-l-blue-500',   icon_bg: 'bg-blue-50 text-blue-600',   value_color: 'text-slate-900' },
              { label: 'Arnaques bloquées', numeric: arnaques,      suffix: '',  sub: 'détectées',     icon: 'M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM9 10l6 6m0-6l-6 6', border: 'border-l-red-500',    icon_bg: 'bg-red-50 text-red-600',     value_color: 'text-red-600' },
              { label: 'Messages sûrs',    numeric: legitimes,      suffix: '',  sub: 'confirmés',     icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', border: 'border-l-green-500',  icon_bg: 'bg-green-50 text-green-600', value_color: 'text-green-600' },
              { label: 'Précision IA',     numeric: accuracy,       suffix: '%', sub: 'de fiabilité',  icon: 'M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5', border: 'border-l-purple-500', icon_bg: 'bg-purple-50 text-purple-600', value_color: 'text-purple-600' },
            ].map((stat, idx) => (
              <div key={stat.label} className={clsx('bg-white rounded-xl p-4 border border-slate-200 border-l-[3px] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 reveal', stat.border)} style={{ transitionDelay: `${idx * 70}ms` }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-slate-500 font-semibold truncate">{stat.label}</span>
                  <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', stat.icon_bg)}>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
                    </svg>
                  </div>
                </div>
                <div className={clsx('text-2xl font-extrabold tabular-nums tracking-tight', stat.value_color)}>
                  <CountUp target={stat.numeric} suffix={stat.suffix} />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{stat.sub}</p>
              </div>
            ))}
          </div>

          {/* Bottom row: Quick Scan + Recent Activity + Chart */}
          <div className="grid lg:grid-cols-5 gap-6">

            {/* Quick scan (2/5) */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0016.803 15.803z" />
                </svg>
                Analyse rapide
              </h3>
              {!scanResult ? (
                <form onSubmit={handleQuickScan} className="space-y-3">
                  <textarea
                    value={quickContent}
                    onChange={(e) => setQuickContent(e.target.value)}
                    placeholder="Collez un message ou lien suspect ici…"
                    rows={5}
                    maxLength={5000}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-slate-900 placeholder-slate-400 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none transition-all duration-200 hover:border-slate-300"
                  />
                  {scanError && (
                    <div role="alert" className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3 text-red-700 text-xs">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
                      {scanError}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={!quickContent.trim() || analyzing}
                    aria-busy={analyzing}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 text-sm shadow-md shadow-blue-600/15 active:scale-[0.98]"
                  >
                    {analyzing ? (
                      <><Spinner className="w-4 h-4" /> Analyse en cours…</>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        Analyser maintenant
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <QuickResultCard result={scanResult} onReset={() => { setScanResult(null); setQuickContent('') }} />
              )}
            </div>

            {/* Recent activity + chart (3/5) */}
            <div className="lg:col-span-3 space-y-5">

              {/* Weekly chart */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <h3 className="font-bold text-slate-900 text-sm mb-4">Activité cette semaine</h3>
                <div className="flex items-end gap-2 h-24">
                  {weekData.map((count, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex items-end justify-center" style={{ height: '64px' }}>
                        <div
                          className={clsx('w-full rounded-t-md transition-all duration-500', count > 0 ? 'bg-blue-500' : 'bg-slate-100')}
                          style={{ height: `${Math.max((count / maxCount) * 64, count > 0 ? 8 : 4)}px` }}
                          aria-label={`${weekDays[i]}: ${count} analyse${count !== 1 ? 's' : ''}`}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium">{weekDays[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent analyses */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-bold text-slate-900 text-sm">Activité récente</h3>
                  <Link href="/dashboard/history" className="text-xs text-blue-600 hover:text-blue-700 font-semibold">
                    Tout voir →
                  </Link>
                </div>
                {analyses.length === 0 ? (
                  <div className="px-5 py-10 text-center animate-slide-up">
                    <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                    </div>
                    <p className="text-slate-500 text-sm">Aucune analyse pour l'instant</p>
                    <Link href="/dashboard/scan" className="text-blue-600 hover:text-blue-700 text-sm font-semibold mt-1 inline-block">
                      Effectuer une analyse →
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {analyses.slice(0, 5).map((analysis, idx) => (
                      <RecentAnalysisRow key={analysis.id} analysis={analysis} index={idx} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ TAB: FAMILLE ═══ */}
      {activeTab === 'famille' && (
        <div>
          {!canFamily ? (
            <div className="max-w-md">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                <div className="w-14 h-14 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
                </div>
                <h3 className="text-slate-900 font-bold text-lg mb-2">Protégez votre famille</h3>
                <p className="text-slate-500 text-sm leading-relaxed mb-5">
                  Les plans Famille vous permettent de surveiller les messages de vos proches et de recevoir des alertes en temps réel.
                </p>
                <button onClick={() => setActiveTab('plan')} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/20 active:scale-[0.97]">
                  Voir les plans disponibles
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* ── Section : Inviter un proche (compte lié) ── */}
              <div className="mb-6 bg-white rounded-2xl border border-blue-200/60 shadow-sm p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-600/20">
                    <svg className="w-[18px] h-[18px] text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm">Inscrire un proche</p>
                    <p className="text-slate-500 text-xs mt-0.5">Son compte est créé immédiatement et il reçoit un email pour définir son mot de passe.</p>
                  </div>
                </div>

                <form onSubmit={handleInvite} className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={inviteForm.name}
                      onChange={e => setInviteForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="Prénom et nom *"
                      required
                      maxLength={100}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                    <input
                      type="tel"
                      value={inviteForm.phone}
                      onChange={e => setInviteForm(f => ({ ...f, phone: e.target.value }))}
                      placeholder="Téléphone *"
                      required
                      maxLength={30}
                      className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={inviteForm.email}
                      onChange={e => setInviteForm(f => ({ ...f, email: e.target.value }))}
                      placeholder="Email *"
                      required
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                    />
                    <button
                      type="submit"
                      disabled={inviteLoading || !inviteForm.name.trim() || !inviteForm.email.trim() || !inviteForm.phone.trim()}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-all shadow-sm shadow-blue-600/20 whitespace-nowrap flex items-center gap-1.5"
                    >
                      {inviteLoading ? <Spinner className="w-4 h-4" /> : (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                      )}
                      Inviter
                    </button>
                  </div>
                </form>

                {inviteError && <p className="text-red-600 text-xs mt-2">{inviteError}</p>}
                {inviteSuccess && <p className="text-green-600 text-xs mt-2 font-medium">{inviteSuccess}</p>}

                {/* Membres liés actifs */}
                {linkedMembers.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Membres inscrits</p>
                    {linkedMembers.map(m => (
                      <div key={m.id} className="flex items-center gap-3 bg-green-50 border border-green-200/60 rounded-xl px-3 py-2.5">
                        <div className="w-7 h-7 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {(m.full_name || m.email).charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-900 truncate">{m.full_name || m.email}</p>
                          <p className="text-xs text-slate-500 truncate">{m.phone ? `${m.phone} · ` : ''}{m.email}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveLinkedMember(m.id)}
                          disabled={removingLinkedId === m.id}
                          aria-label={`Retirer ${m.full_name || m.email}`}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50 disabled:opacity-40 flex-shrink-0"
                        >
                          {removingLinkedId === m.id ? <Spinner className="w-4 h-4" /> : (
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Section : Contacts (membres sans compte) ── */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-bold text-slate-900 text-sm">Contacts protégés</p>
                  <p className="text-slate-500 text-xs mt-0.5">Vous scannez pour eux · {members.length}/{maxMembers}</p>
                </div>
                <button
                  onClick={() => { setAddError(null); setShowAddModal(true) }}
                  disabled={!canAddMember}
                  className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition-all"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                  Ajouter
                </button>
              </div>

              {members.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
                  <p className="text-slate-600 font-semibold text-sm">Aucun contact ajouté</p>
                  <p className="text-slate-400 text-xs mt-1">Pour les proches sans smartphone, ajoutez-les ici et scannez pour eux.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {members.map((member) => (
                    <div key={member.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0 shadow-sm" aria-hidden="true">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 text-sm truncate">{member.name}</p>
                            {member.relation && (
                              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{member.relation}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full" aria-hidden="true" />
                            Actif
                          </span>
                          <button
                            onClick={() => handleDeleteMember(member.id)}
                            disabled={deletingId === member.id}
                            aria-label={`Supprimer ${member.name}`}
                            className="text-slate-400 hover:text-red-500 transition-colors p-1.5 rounded-lg hover:bg-red-50 disabled:opacity-40"
                          >
                            {deletingId === member.id ? <Spinner className="w-4 h-4" /> : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            )}
                          </button>
                        </div>
                      </div>
                      {(member.phone || member.email) && (
                        <div className="mt-3 pt-3 border-t border-slate-100 space-y-1">
                          {member.phone && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                              {member.phone}
                            </p>
                          )}
                          {member.email && (
                            <p className="text-xs text-slate-500 flex items-center gap-1.5">
                              <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                              {member.email}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ═══ TAB: PLAN ═══ */}
      {activeTab === 'plan' && (
        <div className="max-w-3xl space-y-6">
          {/* Current plan */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Plan actuel</p>
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl font-extrabold text-slate-900 tracking-tight">{planInfo.label}</span>
                  <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-full border', planInfo.color)}>Actif</span>
                </div>
              </div>
              {plan !== 'free' && profile?.subscription_end_date && (
                <div className="text-right">
                  <p className="text-slate-400 text-xs font-medium mb-1">Prochain renouvellement</p>
                  <p className="text-slate-900 font-bold text-sm">
                    {new Date(profile.subscription_end_date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
            {plan === 'free' && (
              <div className="mt-4 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
                Plan gratuit · Passez au plan Solo pour des analyses illimitées, ou Famille pour protéger vos proches.
              </div>
            )}
          </div>

          {(() => {
            const PLAN_ORDER = ['free', 'solo', 'famille', 'famille_plus']
            const ALL_PLANS = [
              { name: 'Solo',     price: '4,99',  features: ['Analyses illimitées', 'Historique 30 jours', 'Score détaillé'], plan: 'solo' },
              { name: 'Famille',  price: '9,99',  features: ['Tout Solo inclus', '5 proches protégés', 'Alertes famille'],   plan: 'famille' },
              { name: 'Famille+', price: '14,99', features: ['Tout Famille inclus', '10 proches protégés', 'Alertes email prioritaires'],   plan: 'famille_plus' },
            ]
            const currentIdx   = PLAN_ORDER.indexOf(plan)
            const visiblePlans = plan === 'free'
              ? ALL_PLANS.map((p) => ({ ...p, badge: p.plan === 'famille' ? 'POPULAIRE' : null, highlight: p.plan === 'famille' }))
              : ALL_PLANS
                  .filter((p) => PLAN_ORDER.indexOf(p.plan) > currentIdx)
                  .map((p, i, arr) => ({ ...p, badge: i === arr.length - 1 ? 'PREMIUM' : null, highlight: i === arr.length - 1 }))

            if (visiblePlans.length === 0) return null

            return (
              <>
                <p className="font-bold text-slate-900 text-sm">
                  {plan === 'free' ? 'Choisissez un plan' : 'Passer à un plan supérieur'}
                </p>
                <div className={clsx('grid gap-4', visiblePlans.length === 1 ? 'sm:grid-cols-1 max-w-xs' : visiblePlans.length === 2 ? 'sm:grid-cols-2 max-w-lg' : 'sm:grid-cols-3')}>
                  {visiblePlans.map((opt) => (
                    <div key={opt.name} className={clsx(
                      'relative rounded-2xl p-5 flex flex-col border',
                      opt.highlight ? 'bg-blue-600 border-blue-500 shadow-xl shadow-blue-600/20' : 'bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow'
                    )}>
                      {opt.badge && (
                        <div className={clsx(
                          'absolute -top-3 left-1/2 -translate-x-1/2 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow',
                          opt.badge === 'PREMIUM' ? 'bg-amber-500' : 'bg-amber-400'
                        )}>
                          {opt.badge}
                        </div>
                      )}
                      <h4 className={clsx('font-bold text-lg mb-1', opt.highlight ? 'text-white' : 'text-slate-900')}>{opt.name}</h4>
                      <div className="flex items-end gap-1 mb-4">
                        <span className={clsx('text-3xl font-extrabold tracking-tight', opt.highlight ? 'text-white' : 'text-slate-900')}>{opt.price}€</span>
                        <span className={clsx('text-sm pb-0.5', opt.highlight ? 'text-blue-100' : 'text-slate-400')}>/mois</span>
                      </div>
                      <ul className="space-y-2.5 flex-1 mb-5">
                        {opt.features.map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm">
                            <div className={clsx('w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0', opt.highlight ? 'bg-blue-500/40' : 'bg-blue-50')}>
                              <svg className={clsx('w-2.5 h-2.5', opt.highlight ? 'text-white' : 'text-blue-600')} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <span className={opt.highlight ? 'text-white' : 'text-slate-600'}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        onClick={() => handleSubscribe(opt.plan)}
                        className={clsx(
                          'w-full py-3 px-4 rounded-xl text-sm font-bold transition-all active:scale-[0.97]',
                          opt.highlight ? 'bg-white text-blue-700 hover:bg-blue-50 shadow-md' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-600/20'
                        )}
                      >
                        {plan === 'free' ? 'Souscrire' : 'Passer à ce plan'}
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )
          })()}
        </div>
      )}

      {/* ── Add member modal ── */}
      {showAddModal && (
        <div role="dialog" aria-modal="true" aria-labelledby="modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowAddModal(false)} aria-hidden="true" />
          <div className="relative bg-white border border-slate-200 rounded-2xl p-7 w-full max-w-md shadow-2xl animate-bounce-in-up">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h3 id="modal-title" className="text-lg font-bold text-slate-900">Ajouter un proche</h3>
                <p className="text-xs text-slate-500 mt-0.5">Recevez des alertes si une arnaque les cible</p>
              </div>
              <button onClick={() => setShowAddModal(false)} aria-label="Fermer" className="text-slate-400 hover:text-slate-900 p-2 rounded-xl hover:bg-slate-50 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleAddMember} className="space-y-4">
              {[
                { key: 'name', label: 'Prénom et nom', placeholder: 'ex : Marie Dupont', type: 'text', required: true, max: 100 },
                { key: 'relation', label: 'Relation', placeholder: 'ex : Mère, Grand-père…', type: 'text', required: false, max: 50 },
                { key: 'phone', label: 'Téléphone', placeholder: 'ex : 06 12 34 56 78', type: 'tel', required: false, max: 20 },
                { key: 'email', label: 'Email (alertes)', placeholder: 'ex : marie@exemple.fr', type: 'email', required: false, max: 255 },
              ].map((field) => (
                <div key={field.key}>
                  <label htmlFor={`add-${field.key}`} className="block text-sm font-semibold text-slate-700 mb-1.5">
                    {field.label}
                    {field.required ? <span className="text-red-500 ml-1" aria-hidden="true">*</span> : <span className="text-slate-400 font-normal ml-1 text-xs">(optionnel)</span>}
                  </label>
                  <input
                    id={`add-${field.key}`}
                    type={field.type}
                    value={(addForm as Record<string, string>)[field.key]}
                    onChange={(e) => setAddForm((f) => ({ ...f, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    required={field.required}
                    maxLength={field.max}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 text-[15px] hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all"
                  />
                </div>
              ))}
              <p className="text-xs text-blue-700 bg-blue-50 border border-blue-100 rounded-xl px-3.5 py-3 leading-relaxed">
                Les alertes seront envoyées à votre adresse email, pas à celle de votre proche.
              </p>
              {addError && (
                <div role="alert" className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl p-3.5 text-red-700 text-sm">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
                  {addError}
                </div>
              )}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm">
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={addLoading || !addForm.name.trim()}
                  aria-busy={addLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 active:scale-[0.97]"
                >
                  {addLoading ? <><Spinner className="w-4 h-4" /> Ajout…</> : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Quick result card ─────────────────────────────────────────────────────────
function QuickResultCard({ result, onReset }: { result: AnalysisResult; onReset: () => void }) {
  const cfg = {
    ARNAQUE:  { border: 'border-red-200',   bg: 'bg-red-50',    icon: 'text-red-600',    badge: 'bg-red-100 text-red-700 border-red-200',    bar: 'bg-red-500',    score: 'text-red-700' },
    SUSPECT:  { border: 'border-amber-200', bg: 'bg-amber-50',  icon: 'text-amber-600',  badge: 'bg-amber-100 text-amber-700 border-amber-200', bar: 'bg-amber-500', score: 'text-amber-700' },
    LÉGITIME: { border: 'border-green-200', bg: 'bg-green-50',  icon: 'text-green-600',  badge: 'bg-green-100 text-green-700 border-green-200', bar: 'bg-green-500', score: 'text-green-700' },
  }[result.verdict]

  return (
    <div className={clsx('border rounded-xl p-4 space-y-3', cfg.border, cfg.bg)}>
      <div className="flex items-center gap-3">
        <div className={clsx('font-extrabold text-2xl tabular-nums', cfg.score)}>{result.score}<span className="text-sm font-normal opacity-60">/100</span></div>
        <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-full border', cfg.badge)}>{result.verdict}</span>
      </div>
      <div className="h-1.5 bg-white/60 rounded-full overflow-hidden">
        <div className={clsx('h-full rounded-full', cfg.bar)} style={{ width: `${result.score}%` }} />
      </div>
      <p className="text-slate-700 text-xs leading-relaxed">{result.résumé}</p>
      <div className="flex gap-2">
        <Link href="/dashboard/scan" className="flex-1 text-center text-xs font-semibold text-blue-600 hover:text-blue-700 py-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
          Voir le détail →
        </Link>
        <button onClick={onReset} className="flex-1 text-xs font-semibold text-slate-600 py-2 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
          Nouvelle analyse
        </button>
      </div>
    </div>
  )
}

// ── Recent analysis row ───────────────────────────────────────────────────────
function RecentAnalysisRow({ analysis, index = 0 }: { analysis: Analysis; index?: number }) {
  const typeLabels: Record<string, string> = { text: 'Texte', url: 'Lien', sms: 'SMS', email: 'Email' }
  const vcfg = {
    ARNAQUE:  { badge: 'bg-red-50 text-red-700 border-red-200',    dot: 'bg-red-500',    score: 'text-red-600' },
    SUSPECT:  { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500', score: 'text-amber-600' },
    LÉGITIME: { badge: 'bg-green-50 text-green-700 border-green-200', dot: 'bg-green-500', score: 'text-green-600' },
  }[analysis.verdict] ?? { badge: 'bg-slate-50 text-slate-600 border-slate-200', dot: 'bg-slate-400', score: 'text-slate-600' }

  return (
    <div className="px-5 py-3.5 flex items-center gap-4 hover:bg-slate-50 transition-colors animate-slide-in-right" style={{ animationDelay: `${index * 60}ms` }}>
      <div className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5', vcfg.dot)} aria-hidden="true" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={clsx('text-xs font-bold px-2 py-0.5 rounded-full border', vcfg.badge)}>{analysis.verdict}</span>
          <span className="text-xs text-slate-400">{typeLabels[analysis.content_type] ?? analysis.content_type}</span>
        </div>
        <time className="text-xs text-slate-400" dateTime={analysis.created_at}>
          {new Date(analysis.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
        </time>
      </div>
      <div className={clsx('text-lg font-extrabold tabular-nums flex-shrink-0', vcfg.score)}>{analysis.score}</div>
    </div>
  )
}
