'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase'
import clsx from 'clsx'

interface AnalysisResult {
  id?: string
  score: number
  verdict: 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'
  titre: string
  résumé: string
  signaux: Array<{ type: 'danger' | 'warning' | 'safe'; texte: string }>
  conseil: string
}

interface TrustedResponse {
  trusted: true
  phone: string
  label: string | null
}

interface Member {
  id: string
  name: string
  relation: string | null
}

const TYPE_OPTIONS = [
  { value: 'text',  label: 'Texte',  icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
  { value: 'sms',   label: 'SMS',    icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
  { value: 'email', label: 'Email',  icon: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { value: 'url',   label: 'Lien',   icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1' },
  { value: 'call',  label: 'Appel',  icon: 'M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z' },
] as const

const Spinner = ({ className }: { className?: string }) => (
  <svg className={clsx('animate-spin', className)} fill="none" viewBox="0 0 24 24" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
)

export default function ScanPage() {
  const router = useRouter()
  const [content, setContent]           = useState('')
  const [contentType, setContentType]   = useState<'text' | 'url' | 'sms' | 'email' | 'call'>('text')
  const [senderPhone, setSenderPhone]   = useState('')
  const [selectedMember, setSelectedMember] = useState('')
  const [analyzing, setAnalyzing]       = useState(false)
  const [result, setResult]             = useState<AnalysisResult | null>(null)
  const [trustedBlock, setTrustedBlock] = useState<TrustedResponse | null>(null)
  const [error, setError]               = useState<string | null>(null)
  const [members, setMembers]           = useState<Member[]>([])
  const [canFamily, setCanFamily]       = useState(false)
  const [copied, setCopied]             = useState(false)
  const [markingTrusted, setMarkingTrusted] = useState(false)
  const [markedTrusted, setMarkedTrusted]   = useState(false)
  const [isLoggedIn, setIsLoggedIn]     = useState(false)

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      setIsLoggedIn(true)
      const { data: profile } = await supabase.from('profiles').select('plan').eq('id', user.id).single()
      const plan = profile?.plan || 'free'
      const isFamily = plan === 'famille' || plan === 'famille_plus'
      setCanFamily(isFamily)
      if (isFamily) {
        const { data: memberData } = await supabase.from('protected_members').select('id, name, relation').eq('owner_id', user.id).eq('is_active', true)
        setMembers(memberData || [])
      }
    })
  }, [])

  const showPhoneField = contentType === 'sms' || contentType === 'call'

  async function runAnalyze(skipTrustedCheck = false) {
    if (!content.trim() || analyzing) return
    setAnalyzing(true)
    setError(null)
    setResult(null)
    setTrustedBlock(null)
    setMarkedTrusted(false)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          content_type: contentType,
          member_id: selectedMember || undefined,
          sender_phone: !skipTrustedCheck && showPhoneField && senderPhone.trim() ? senderPhone.trim() : undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.message || 'Erreur lors de l\'analyse.'); return }
      if (data.trusted) {
        setTrustedBlock(data as TrustedResponse)
      } else {
        setResult(data as AnalysisResult)
        router.refresh()
      }
    } catch {
      setError('Connexion impossible. Réessayez.')
    } finally {
      setAnalyzing(false)
    }
  }

  function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    runAnalyze()
  }

  async function handleMarkTrusted() {
    if (!senderPhone.trim() || markingTrusted) return
    setMarkingTrusted(true)
    try {
      const res = await fetch('/api/trusted-numbers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: senderPhone.trim() }),
      })
      if (res.ok || res.status === 409) setMarkedTrusted(true)
      else setError('Impossible d\'ajouter ce numéro.')
    } catch {
      setError('Connexion impossible.')
    } finally {
      setMarkingTrusted(false)
    }
  }

  function handleReset() {
    setResult(null)
    setTrustedBlock(null)
    setContent('')
    setSenderPhone('')
    setError(null)
    setMarkedTrusted(false)
  }

  async function handleCopy() {
    if (!result) return
    const text = `Verdict: ${result.verdict}\nScore: ${result.score}/100\n\n${result.résumé}\n\nConseil: ${result.conseil}`
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const verdictConfig = result ? {
    ARNAQUE: {
      border: 'border-red-200', bg: 'bg-red-50', titleColor: 'text-red-900',
      badge: 'bg-red-100 text-red-700 border-red-200', bar: 'bg-gradient-to-r from-red-600 to-red-400',
      iconPath: 'M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM9 10l6 6m0-6l-6 6',
      iconColor: 'text-red-600', scoreColor: 'text-red-700',
      signalColors: { danger: 'bg-red-50 text-red-700 border-red-200', warning: 'bg-amber-50 text-amber-700 border-amber-200', safe: 'bg-green-50 text-green-700 border-green-200' },
      signalDots: { danger: 'bg-red-500', warning: 'bg-amber-500', safe: 'bg-green-500' },
    },
    SUSPECT: {
      border: 'border-amber-200', bg: 'bg-amber-50', titleColor: 'text-amber-900',
      badge: 'bg-amber-100 text-amber-700 border-amber-200', bar: 'bg-gradient-to-r from-amber-600 to-amber-400',
      iconPath: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
      iconColor: 'text-amber-600', scoreColor: 'text-amber-700',
      signalColors: { danger: 'bg-red-50 text-red-700 border-red-200', warning: 'bg-amber-50 text-amber-700 border-amber-200', safe: 'bg-green-50 text-green-700 border-green-200' },
      signalDots: { danger: 'bg-red-500', warning: 'bg-amber-500', safe: 'bg-green-500' },
    },
    LÉGITIME: {
      border: 'border-green-200', bg: 'bg-green-50', titleColor: 'text-green-900',
      badge: 'bg-green-100 text-green-700 border-green-200', bar: 'bg-gradient-to-r from-green-600 to-green-400',
      iconPath: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      iconColor: 'text-green-600', scoreColor: 'text-green-700',
      signalColors: { danger: 'bg-red-50 text-red-700 border-red-200', warning: 'bg-amber-50 text-amber-700 border-amber-200', safe: 'bg-green-50 text-green-700 border-green-200' },
      signalDots: { danger: 'bg-red-500', warning: 'bg-amber-500', safe: 'bg-green-500' },
    },
  }[result.verdict] : null

  return (
    <div className="p-4 sm:p-6 xl:p-8">
      <div className="max-w-2xl mx-auto">

        {/* ── Trusted number block ── */}
        {trustedBlock && (
          <div role="region" aria-live="polite" className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-green-100 border border-green-200 flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-green-900 text-base">Numéro vérifié comme sûr</h3>
                <p className="text-green-700 text-sm">
                  {trustedBlock.phone}{trustedBlock.label ? ` — ${trustedBlock.label}` : ''} est dans votre liste de numéros de confiance.
                </p>
              </div>
            </div>
            <p className="text-green-700 text-sm bg-green-100 rounded-xl px-4 py-3">
              Ce numéro a déjà été vérifié comme fiable. L'analyse a été bloquée automatiquement.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
                Nouvelle analyse
              </button>
              <button
                onClick={() => { setTrustedBlock(null); runAnalyze(true) }}
                className="flex-1 flex items-center justify-center gap-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-semibold py-3 rounded-xl transition-all text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
                Analyser quand même
              </button>
            </div>
          </div>
        )}

        {/* ── Form ── */}
        {!result && !trustedBlock && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900 mb-1">Analyser un contenu suspect</h2>
              <p className="text-slate-500 text-sm">Collez n'importe quel message, email, SMS, lien ou décrivez un appel pour obtenir un verdict IA en quelques secondes.</p>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-5">

              {/* Type selector */}
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Type de contenu</label>
                <div role="group" aria-label="Type de contenu à analyser" className="flex flex-wrap gap-2">
                  {TYPE_OPTIONS.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      aria-pressed={contentType === type.value}
                      onClick={() => setContentType(type.value as typeof contentType)}
                      className={clsx(
                        'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 border',
                        contentType === type.value
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/15'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900 hover:bg-slate-50'
                      )}
                    >
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={type.icon} />
                      </svg>
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sender phone field (SMS / Call only) */}
              {showPhoneField && (
                <div>
                  <label htmlFor="sender-phone" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Numéro de l'expéditeur <span className="font-normal text-slate-400 normal-case">(optionnel)</span>
                  </label>
                  <input
                    id="sender-phone"
                    type="tel"
                    value={senderPhone}
                    onChange={(e) => setSenderPhone(e.target.value)}
                    placeholder={contentType === 'call' ? 'Ex : 0033612345678' : 'Ex : +33 6 12 34 56 78'}
                    maxLength={30}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all hover:border-slate-300"
                  />
                  {isLoggedIn && (
                    <p className="text-xs text-slate-400 mt-1.5">
                      Si ce numéro est dans vos contacts vérifiés, l'analyse sera bloquée automatiquement.
                    </p>
                  )}
                </div>
              )}

              {/* Member selector */}
              {canFamily && members.length > 0 && (
                <div>
                  <label htmlFor="member-select" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                    Pour quel proche ?
                  </label>
                  <select
                    id="member-select"
                    value={selectedMember}
                    onChange={(e) => setSelectedMember(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 hover:border-slate-300 transition-all"
                  >
                    <option value="">Pour moi</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.relation || 'Proche'})</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Textarea */}
              <div>
                <label htmlFor="analyze-content" className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                  Contenu à analyser
                </label>
                <div className="relative">
                  <textarea
                    id="analyze-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={
                      contentType === 'url'   ? 'Collez un lien suspect ici… (https://...)' :
                      contentType === 'sms'   ? 'Collez le texte du SMS reçu…' :
                      contentType === 'email' ? 'Collez le contenu de l\'email suspect…' :
                      contentType === 'call'  ? 'Décrivez ce que vous a dit l\'interlocuteur… (ex : il se prétendait de votre banque, demandait de valider un virement)' :
                      'Collez le message ou texte à analyser…'
                    }
                    rows={8}
                    maxLength={5000}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 placeholder-slate-400 text-[15px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 resize-none transition-all hover:border-slate-300"
                  />
                  <span
                    className={clsx('absolute bottom-3 right-3 text-xs font-medium tabular-nums', content.length > 4500 ? 'text-amber-600' : 'text-slate-400')}
                    aria-live="polite"
                  >
                    {content.length}/5000
                  </span>
                </div>
              </div>

              {error && (
                <div role="alert" className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-3.5 text-red-700 text-sm">
                  <svg className="w-4 h-4 flex-shrink-0 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  {error}
                  <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600 flex-shrink-0" aria-label="Fermer">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={!content.trim() || analyzing}
                aria-busy={analyzing}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2.5 text-[15px] shadow-lg shadow-blue-600/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
              >
                {analyzing ? (
                  <>
                    <Spinner className="w-4 h-4" />
                    <span>L'IA analyse votre contenu…</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Analyser maintenant
                  </>
                )}
              </button>

              {analyzing && (
                <div className="flex items-center justify-center gap-3 py-2">
                  {[0, 150, 300].map((delay) => (
                    <div
                      key={delay}
                      className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${delay}ms` }}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="text-sm text-slate-500 font-medium">Analyse par IA en cours…</span>
                </div>
              )}
            </form>
          </div>
        )}

        {/* ── Result card ── */}
        {result && verdictConfig && (
          <div role="region" aria-live="polite" aria-label="Résultat de l'analyse" className="animate-bounce-in-up space-y-4">
            <div className={clsx('rounded-2xl border-2 p-6 shadow-sm', verdictConfig.border, verdictConfig.bg)}>

              {/* Header */}
              <div className="flex items-start gap-4 mb-5">
                <div className="flex-shrink-0 w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                  <span className={clsx('text-2xl font-extrabold leading-none tabular-nums', verdictConfig.scoreColor)}>{result.score}</span>
                  <span className="text-slate-400 text-[10px] mt-0.5">/100</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <svg className={clsx('w-5 h-5 flex-shrink-0', verdictConfig.iconColor)} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={verdictConfig.iconPath} />
                    </svg>
                    <span className={clsx('text-sm font-bold px-3 py-1 rounded-full border', verdictConfig.badge)}>{result.verdict}</span>
                  </div>
                  <h3 className={clsx('font-bold text-[16px] leading-snug', verdictConfig.titleColor)}>{result.titre}</h3>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-white/60 rounded-full overflow-hidden mb-5" aria-hidden="true">
                <div className={clsx('h-full rounded-full transition-all duration-700', verdictConfig.bar)} style={{ width: `${result.score}%` }} />
              </div>

              {/* Summary */}
              <div className="bg-white/70 rounded-xl p-4 mb-4 border border-white/80">
                <p className="text-slate-700 text-sm leading-relaxed">{result.résumé}</p>
              </div>

              {/* Signals */}
              {result.signaux?.length > 0 && (
                <div className="space-y-2 mb-4">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Signaux détectés</p>
                  {result.signaux.map((s, i) => (
                    <div key={i} className={clsx('flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium border animate-slide-in-right', verdictConfig.signalColors[s.type])} style={{ animationDelay: `${i * 50}ms` }}>
                      <span className={clsx('w-2 h-2 rounded-full flex-shrink-0', verdictConfig.signalDots[s.type])} aria-hidden="true" />
                      {s.texte}
                    </div>
                  ))}
                </div>
              )}

              {/* Advice */}
              {result.conseil && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                  <div className="flex items-start gap-2.5">
                    <svg className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                    </svg>
                    <p className="text-blue-700 text-sm leading-relaxed">{result.conseil}</p>
                  </div>
                </div>
              )}

              {/* Mark as trusted (LÉGITIME + phone provided + logged in) */}
              {result.verdict === 'LÉGITIME' && showPhoneField && senderPhone.trim() && isLoggedIn && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5">
                  {markedTrusted ? (
                    <div className="flex items-center gap-2.5 text-green-700 text-sm font-medium">
                      <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Numéro ajouté à vos contacts vérifiés. Les prochains messages de ce numéro ne seront pas analysés.
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <p className="text-green-700 text-sm">
                        Ce numéro semble fiable. Voulez-vous le marquer comme vérifié ?
                      </p>
                      <button
                        onClick={handleMarkTrusted}
                        disabled={markingTrusted}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all whitespace-nowrap"
                      >
                        {markingTrusted ? <Spinner className="w-3.5 h-3.5" /> : (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                        )}
                        Marquer comme vérifié
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm active:scale-[0.97]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    {copied
                      ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    }
                  </svg>
                  {copied ? 'Copié !' : 'Copier le résultat'}
                </button>
                <button
                  onClick={handleReset}
                  className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm active:scale-[0.97]"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                  Nouvelle analyse
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
