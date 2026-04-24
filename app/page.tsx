'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

// ── Minimal icon factory ──────────────────────────────────────────────────────
const Ico = (d: string | string[], sw = 1.5) =>
  function Icon({ className }: { className?: string }) {
    return (
      <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        {(Array.isArray(d) ? d : [d]).map((p, i) => (
          <path key={i} strokeLinecap="round" strokeLinejoin="round" strokeWidth={sw} d={p} />
        ))}
      </svg>
    )
  }

const Shield   = Ico('M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z')
const ShieldX  = Ico(['M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', 'M9 10l6 6m0-6l-6 6'])
const Bolt     = Ico('M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z')
const Lock     = Ico('M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z')
const Users    = Ico('M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z')
const Sparkles = Ico(['M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z', 'M18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z'])
const Check    = Ico('M5 13l4 4L19 7', 2)
const Arrow    = Ico('M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3')
const Chat     = Ico('M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z')
const Phone    = Ico('M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z')
const Mail     = Ico('M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z')
const LinkIco  = Ico('M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1')
const Doc      = Ico('M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z')
const Menu         = Ico('M4 6h16M4 12h16M4 18h16', 2)
const X            = Ico('M6 18L18 6M6 6l12 12', 2)
const Info         = Ico('M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z')
const ChevronDown  = Ico('M19 9l-7 7-7-7')
const LogOut       = Ico('M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1')

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface AnalysisResult {
  score: number
  verdict: 'ARNAQUE' | 'SUSPECT' | 'LÉGITIME'
  titre: string
  résumé: string
  signaux: Array<{ type: 'danger' | 'warning' | 'safe'; texte: string }>
  conseil: string
  remaining_free?: number
}

// ── Data ──────────────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: 'Solo',
    desc: 'Pour vous protéger au quotidien',
    monthly: 4.99,
    annual: 3.99,
    popular: false,
    cta: 'Commencer',
    features: [
      'Analyses illimitées',
      'SMS, emails, liens, textes',
      'Score de risque 0–100',
      'Historique 30 jours',
      'Support par email',
    ],
  },
  {
    name: 'Famille',
    desc: 'Protection pour toute la famille',
    monthly: 9.99,
    annual: 7.99,
    popular: true,
    cta: 'Choisir Famille',
    features: [
      'Tout Solo inclus',
      'Jusqu\'à 5 membres',
      'Alertes en temps réel',
      'Dashboard famille',
      'Historique illimité',
      'Support prioritaire',
    ],
  },
  {
    name: 'Famille+',
    desc: 'Protection maximale étendue',
    monthly: 14.99,
    annual: 11.99,
    popular: false,
    cta: 'Choisir Famille+',
    features: [
      'Tout Famille inclus',
      'Jusqu\'à 10 membres',
      'Rapports hebdomadaires',
      'Accès API',
      'Support téléphonique',
    ],
  },
]

// ── Hero Phone Animation ──────────────────────────────────────────────────────
type DemoPhase = 'idle' | 'incoming' | 'scanning' | 'verdict'
type DemoVariant = 'sms' | 'email' | 'call'

function PhoneDemo({
  variant, sender, message, startDelay, tiltStyle, floatDelay,
}: {
  variant: DemoVariant; sender: string; message: string
  startDelay: number; tiltStyle: string; floatDelay: string
}) {
  const [phase, setPhase] = useState<DemoPhase>('idle')

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    function cycle(delay: number) {
      timers.push(setTimeout(() => setPhase('incoming'), delay))
      timers.push(setTimeout(() => setPhase('scanning'), delay + 1800))
      timers.push(setTimeout(() => setPhase('verdict'),  delay + 3100))
      timers.push(setTimeout(() => { setPhase('idle'); cycle(1400) }, delay + 6800))
    }
    cycle(startDelay)
    return () => timers.forEach(clearTimeout)
  }, [startDelay])

  // ── Shared verdict badge ──
  const ScamBadge = () => (
    <div className="absolute -top-[18px] sm:-top-[22px] left-0 animate-badge-in flex items-center gap-[3px] sm:gap-1 px-1 sm:px-1.5 py-[2px] sm:py-[3px] rounded-full text-[5px] sm:text-[6px] font-black whitespace-nowrap bg-red-500 text-white shadow-lg shadow-red-500/40">
      <svg className="w-[7px] h-[7px] sm:w-2 sm:h-2 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
      </svg>
      ARNAQUE
    </div>
  )

  const scanningDots = (
    <div className="flex items-center gap-0.5 mt-1">
      {[0, 130, 260].map(d => (
        <div key={d} className="w-[3px] h-[3px] bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms`, animationDuration: '0.8s' }} />
      ))}
      <span className="text-[5px] sm:text-[6px] text-blue-400 ml-0.5 font-medium">Analyse IA...</span>
    </div>
  )

  const verdictBg = `transition-colors duration-500 ${phase === 'verdict' ? 'bg-red-950/60 border border-red-500/35' : 'bg-slate-800/90'}`

  return (
    <div className="phone-float relative" style={{ animationDelay: floatDelay }}>
      <div style={{ transform: tiltStyle }}>
        {/* Ambient glow */}
        <div aria-hidden="true" className={`absolute -inset-5 rounded-full blur-2xl pointer-events-none transition-colors duration-700 ${phase === 'verdict' ? 'bg-red-500/20' : 'bg-blue-600/12'}`} />

        {/* Phone shell */}
        <div className="relative w-[112px] sm:w-[148px] rounded-[1.6rem] sm:rounded-[2rem] border border-white/10 overflow-hidden"
          style={{ background: '#090f1c', boxShadow: '0 30px 60px -10px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.07)' }}>

          {/* Notch */}
          <div className="flex justify-center pt-2">
            <div className="w-10 sm:w-14 h-3 sm:h-3.5 rounded-full bg-black" />
          </div>

          {/* Status bar */}
          <div className="flex items-center justify-between px-2.5 sm:px-3 py-0.5">
            <span className="text-white text-[7px] sm:text-[8px] font-semibold tabular-nums">9:41</span>
            <div className="flex items-center gap-0.5">
              <div className="flex gap-px items-end h-2">
                {[1.2, 1.8, 2.4, 3].map((h, i) => (
                  <div key={i} className="w-px bg-white/80 rounded-full" style={{ height: `${h * 1.8}px` }} />
                ))}
              </div>
              <div className="w-[14px] h-[7px] border border-white/50 rounded-sm ml-0.5 flex items-center pl-px">
                <div className="w-2/3 h-[3px] bg-white/70 rounded-sm" />
              </div>
            </div>
          </div>

          {/* ── SMS variant ── */}
          {variant === 'sms' && (
            <>
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 border-b border-white/[0.06] flex items-center gap-1.5">
                <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-br from-slate-600 to-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-[5px] sm:text-[6px] font-black text-slate-300">?</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-[7px] sm:text-[8px] font-bold truncate leading-tight">{sender}</p>
                  <p className="text-slate-500 text-[5px] sm:text-[6px] leading-none mt-px">Inconnu · SMS</p>
                </div>
              </div>
              <div className="px-2 sm:px-2.5 pt-1.5 sm:pt-2 pb-1 flex flex-col justify-end gap-1 sm:gap-1.5 min-h-[148px] sm:min-h-[172px]">
                <div className="self-end">
                  <div className="bg-blue-600 rounded-[10px] rounded-br-[3px] px-1.5 sm:px-2 py-0.5 sm:py-1">
                    <p className="text-white text-[6px] sm:text-[7px]">Ok merci</p>
                  </div>
                </div>
                <div className="self-start max-w-[85%]">
                  <div className="bg-slate-800/90 rounded-[10px] rounded-bl-[3px] px-1.5 sm:px-2 py-0.5 sm:py-1">
                    <p className="text-slate-400 text-[6px] sm:text-[7px]">Bonjour, suite à...</p>
                  </div>
                </div>
                {phase !== 'idle' && (
                  <div className={`self-start max-w-[93%] relative mt-0.5 ${phase === 'incoming' ? 'animate-msg-in' : ''}`}>
                    {phase === 'scanning' && <div className="absolute -inset-[3px] rounded-[11px] border border-blue-400 animate-scan-ring pointer-events-none" />}
                    <div className={`rounded-[10px] rounded-bl-[3px] px-1.5 sm:px-2 py-1 sm:py-1.5 ${verdictBg}`}>
                      <p className="text-slate-200 text-[6px] sm:text-[7px] leading-relaxed">{message}</p>
                      {phase === 'scanning' && scanningDots}
                    </div>
                    {phase === 'verdict' && <ScamBadge />}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── Email variant ── */}
          {variant === 'email' && (
            <>
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 border-b border-white/[0.06] flex items-center gap-1.5">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <p className="text-white text-[7px] sm:text-[8px] font-bold">Boîte de réception</p>
              </div>
              <div className="px-2 sm:px-2.5 pt-1.5 sm:pt-2 pb-1 flex flex-col gap-1 sm:gap-1.5 min-h-[148px] sm:min-h-[172px]">
                {/* Old emails */}
                <div className="bg-slate-800/60 rounded-lg px-1.5 sm:px-2 py-1 sm:py-1.5 border border-white/[0.04]">
                  <p className="text-slate-300 text-[6px] sm:text-[7px] font-semibold truncate">Notification EDF</p>
                  <p className="text-slate-500 text-[5px] sm:text-[6px] truncate mt-px">Votre facture du mois est disponible...</p>
                </div>
                <div className="bg-slate-800/40 rounded-lg px-1.5 sm:px-2 py-1 border border-white/[0.03]">
                  <p className="text-slate-400 text-[6px] sm:text-[7px] font-medium truncate">Amazon · Commande</p>
                  <p className="text-slate-600 text-[5px] sm:text-[6px] truncate mt-px">Votre colis a été expédié...</p>
                </div>
                {/* Incoming email */}
                {phase !== 'idle' && (
                  <div className={`relative mt-auto ${phase === 'incoming' ? 'animate-msg-in' : ''}`}>
                    {phase === 'scanning' && <div className="absolute -inset-[3px] rounded-[9px] border border-blue-400 animate-scan-ring pointer-events-none" />}
                    <div className={`rounded-lg px-1.5 sm:px-2 py-1 sm:py-1.5 ${verdictBg}`}>
                      <div className="flex items-center gap-1 mb-0.5">
                        <div className="w-3 h-3 sm:w-3.5 sm:h-3.5 bg-red-800/80 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-[4px] sm:text-[5px] font-black text-red-200">!</span>
                        </div>
                        <p className="text-white text-[6px] sm:text-[7px] font-bold truncate">{sender}</p>
                      </div>
                      <p className="text-red-300 text-[5px] sm:text-[6px] font-semibold truncate">{message.split('·')[0]}</p>
                      <p className="text-slate-400 text-[5px] sm:text-[6px] truncate mt-px">{message.split('·')[1] ?? message}</p>
                      {phase === 'scanning' && scanningDots}
                    </div>
                    {phase === 'verdict' && <ScamBadge />}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ── Call variant ── */}
          {variant === 'call' && (
            <>
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 border-b border-white/[0.06] flex items-center gap-1.5">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <p className="text-white text-[7px] sm:text-[8px] font-bold">Téléphone</p>
              </div>
              <div className="px-2 sm:px-2.5 pt-1.5 sm:pt-2 pb-1 flex flex-col gap-1 sm:gap-1.5 min-h-[148px] sm:min-h-[172px]">
                {/* Recent calls */}
                <div className="flex items-center gap-1.5 py-1 border-b border-white/[0.04]">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-br from-green-700 to-green-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[5px] sm:text-[6px] font-black text-white">M</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-[6px] sm:text-[7px] font-medium">Maman</p>
                    <p className="text-slate-600 text-[5px] sm:text-[6px]">Il y a 2h</p>
                  </div>
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M15.75 15.75l-2.489-2.489m0 0a3.375 3.375 0 10-4.773-4.773 3.375 3.375 0 004.774 4.774zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex items-center gap-1.5 py-1 border-b border-white/[0.04]">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-br from-blue-700 to-blue-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[5px] sm:text-[6px] font-black text-white">P</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-[6px] sm:text-[7px] font-medium">Pierre</p>
                    <p className="text-slate-600 text-[5px] sm:text-[6px]">Hier, 18:32</p>
                  </div>
                  <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-green-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M15.75 15.75l-2.489-2.489m0 0a3.375 3.375 0 10-4.773-4.773 3.375 3.375 0 004.774 4.774zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                {/* Incoming missed call */}
                {phase !== 'idle' && (
                  <div className={`relative ${phase === 'incoming' ? 'animate-msg-in' : ''}`}>
                    {phase === 'scanning' && <div className="absolute -inset-[3px] rounded-[9px] border border-blue-400 animate-scan-ring pointer-events-none" />}
                    <div className={`rounded-lg px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-center gap-1.5 ${verdictBg}`}>
                      <div className="flex-shrink-0">
                        <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-red-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75v-4.5m0 4.5h4.5m-4.5 0l6-6m-3 18c-8.284 0-15-6.716-15-15V4.5A2.25 2.25 0 014.5 2.25h1.372c.516 0 .966.351 1.091.852l1.106 4.423c.11.44-.055.902-.417 1.173l-1.293.97a1.062 1.062 0 00-.38 1.21 12.035 12.035 0 007.143 7.143c.441.162.928-.004 1.21-.38l.97-1.293a1.125 1.125 0 011.173-.417l4.423 1.106c.5.125.852.575.852 1.091V19.5a2.25 2.25 0 01-2.25 2.25h-2.25z" />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-200 text-[6px] sm:text-[7px] font-bold truncate">{sender}</p>
                        <p className="text-red-400 text-[5px] sm:text-[6px] truncate">{message}</p>
                        {phase === 'scanning' && scanningDots}
                      </div>
                    </div>
                    {phase === 'verdict' && <ScamBadge />}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Home indicator */}
          <div className="flex justify-center py-1.5 sm:py-2">
            <div className="w-10 sm:w-14 h-[2px] rounded-full bg-white/20" />
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroPhones() {
  return (
    <div className="relative flex items-end justify-center gap-2 sm:gap-3 lg:gap-4 px-2">
      {/* Background orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="animate-orb absolute top-4 left-4 w-36 h-36 bg-blue-600/18 rounded-full blur-3xl" style={{ animationDelay: '0s' }} />
        <div className="animate-orb absolute bottom-4 right-4 w-44 h-44 bg-indigo-700/12 rounded-full blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="animate-orb absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 bg-purple-600/10 rounded-full blur-2xl" style={{ animationDelay: '-5s' }} />
      </div>

      {/* Phone 1 — SMS scam */}
      <PhoneDemo
        variant="sms"
        sender="+1 (347) 555-0192"
        message="Félicitations ! Vous avez gagné 5 000 €. Cliquez ici pour réclamer votre prix..."
        startDelay={700}
        tiltStyle="perspective(700px) rotateY(15deg) rotateX(-2deg)"
        floatDelay="0s"
      />

      {/* Phone 2 — Email scam (center, larger) */}
      <PhoneDemo
        variant="email"
        sender="Service Client BNP"
        message="URGENT: Compte suspendu · Cliquez sur ce lien pour vérifier vos informations..."
        startDelay={2600}
        tiltStyle="perspective(700px) rotateY(0deg) scale(1.06)"
        floatDelay="-1.8s"
      />

      {/* Phone 3 — Call scam */}
      <PhoneDemo
        variant="call"
        sender="+33 1 82 88 42 19"
        message="Appel manqué · Il y a 2 min"
        startDelay={4500}
        tiltStyle="perspective(700px) rotateY(-15deg) rotateX(-2deg)"
        floatDelay="-1s"
      />
    </div>
  )
}

// ── Analyzer Form ─────────────────────────────────────────────────────────────
function AnalyzerSection() {
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState<'text' | 'url' | 'sms' | 'email'>('text')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const TYPES = [
    { value: 'text',  label: 'Texte',  icon: <Chat className="w-3.5 h-3.5" /> },
    { value: 'sms',   label: 'SMS',    icon: <Phone className="w-3.5 h-3.5" /> },
    { value: 'email', label: 'Email',  icon: <Mail className="w-3.5 h-3.5" /> },
    { value: 'url',   label: 'Lien',   icon: <LinkIco className="w-3.5 h-3.5" /> },
  ] as const

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim() || loading) return
    setLoading(true); setError(null); setResult(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, content_type: contentType }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(res.status === 429
          ? 'Limite d\'essai atteinte. Créez un compte gratuit pour continuer.'
          : data.message || 'Erreur lors de l\'analyse.')
        return
      }
      setResult(data)
    } catch {
      setError('Connexion impossible. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }

  if (result) {
    const isScam   = result.verdict === 'ARNAQUE'
    const isSuspect = result.verdict === 'SUSPECT'
    const color = isScam ? 'red' : isSuspect ? 'amber' : 'green'
    const circumference = 2 * Math.PI * 28
    const dash = circumference * (result.score / 100)
    return (
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 sm:p-8">
        <div className="flex items-start gap-5 mb-6">
          <div className="relative flex-shrink-0 w-20 h-20">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="none" stroke={`rgba(${color === 'red' ? '239,68,68' : color === 'amber' ? '245,158,11' : '34,197,94'},0.12)`} strokeWidth="4" />
              <circle cx="32" cy="32" r="28" fill="none"
                stroke={color === 'red' ? '#ef4444' : color === 'amber' ? '#f59e0b' : '#22c55e'}
                strokeWidth="4" strokeDasharray={`${dash} ${circumference}`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-black leading-none tabular-nums ${color === 'red' ? 'text-red-400' : color === 'amber' ? 'text-amber-400' : 'text-green-400'}`}>{result.score}</span>
              <span className="text-slate-600 text-[10px]">/100</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <span className={`inline-block text-xs font-black px-3 py-1 rounded-full mb-2 ${
              isScam ? 'bg-red-500/10 text-red-300 border border-red-500/20' :
              isSuspect ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20' :
              'bg-green-500/10 text-green-300 border border-green-500/20'
            }`}>{result.verdict}</span>
            <h3 className="text-white font-bold text-lg leading-snug mb-1">{result.titre}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{result.résumé}</p>
          </div>
        </div>
        {result.signaux.length > 0 && (
          <div className="space-y-2 mb-5">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Signaux détectés</p>
            {result.signaux.map((s, i) => (
              <div key={i} className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium ${
                s.type === 'danger'  ? 'bg-red-500/[0.08] text-red-300 border border-red-500/15' :
                s.type === 'warning' ? 'bg-amber-500/[0.08] text-amber-300 border border-amber-500/15' :
                'bg-green-500/[0.08] text-green-300 border border-green-500/15'
              }`}>
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${s.type === 'danger' ? 'bg-red-500' : s.type === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`} aria-hidden="true" />
                {s.texte}
              </div>
            ))}
          </div>
        )}
        {result.conseil && (
          <div className="bg-blue-500/[0.07] border border-blue-500/15 rounded-xl px-4 py-3 flex gap-2.5 mb-5">
            <Info className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <p className="text-blue-200 text-sm leading-relaxed">{result.conseil}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          {result.remaining_free !== undefined && result.remaining_free <= 0 ? (
            <Link href="/signup" className="flex-1 btn-primary text-center">Créer un compte gratuit</Link>
          ) : (
            <button onClick={() => { setResult(null); setContent('') }} className="flex-1 btn-secondary">
              Analyser un autre contenu
            </button>
          )}
          <Link href="/signup" className="flex-1 btn-primary text-center">Protéger ma famille</Link>
        </div>
      </div>
    )
  }

  return (
    <div id="analyser" className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 sm:p-8">
      {/* Type selector */}
      <div role="group" aria-label="Type de contenu" className="flex gap-2 mb-5 flex-wrap">
        {TYPES.map(t => (
          <button
            key={t.value}
            type="button"
            aria-pressed={contentType === t.value}
            onClick={() => setContentType(t.value as typeof contentType)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer ${
              contentType === t.value
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.07]'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleAnalyze}>
        <div className="mb-4">
          <label htmlFor="analyzer-input" className="sr-only">Contenu à analyser</label>
          <textarea
            id="analyzer-input"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={5}
            className="input-field resize-none"
            placeholder={
              contentType === 'url'   ? 'Collez le lien suspect ici...' :
              contentType === 'sms'   ? 'Collez le contenu du SMS...' :
              contentType === 'email' ? 'Collez le contenu de l\'email...' :
              'Collez le texte suspect ici...'
            }
            required
            aria-required="true"
            aria-describedby={error ? 'analyzer-error' : undefined}
          />
        </div>
        {error && (
          <p id="analyzer-error" role="alert" className="text-red-400 text-sm mb-4 flex items-start gap-2">
            <span className="w-4 h-4 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-black">!</span>
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || !content.trim()}
          aria-busy={loading}
          className="btn-primary w-full text-base py-4"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Analyse en cours…
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Analyser maintenant
            </>
          )}
        </button>
      </form>
      <p className="text-slate-600 text-xs text-center mt-4">Sans inscription · Résultat en 3 s</p>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [mobileOpen, setMobileOpen]       = useState(false)
  const [billingAnnual, setBillingAnnual]  = useState(false)
  const [count, setCount]                 = useState(47_219)
  const [user, setUser]                   = useState<User | null>(null)
  const [dropdownOpen, setDropdownOpen]   = useState(false)
  const dropdownRef                       = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const id = setInterval(() => setCount(c => c + Math.floor(Math.random() * 3 + 1)), 4200)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="min-h-screen" style={{ background: '#080d17' }}>

      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(ellipse, rgba(37,99,235,0.12) 0%, transparent 70%)' }} />
      </div>

      {/* ── Navbar ──────────────────────────────────────────────────────────── */}
      <nav
        className="fixed top-0 w-full z-50 border-b border-white/[0.05]"
        style={{ background: 'rgba(8,13,23,0.85)', backdropFilter: 'blur(20px)' }}
        aria-label="Navigation principale"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2.5 group" aria-label="Accueil Surevia">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/30 group-hover:bg-blue-500 transition-colors">
                <Shield className="w-[18px] h-[18px] text-white" />
              </div>
              <span className="font-black text-xl text-white tracking-tight">Surevia</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {[
                ['#comment-ca-marche', 'Fonctionnement'],
                ['#pourquoi', 'Pourquoi Surevia'],
                ['#pricing', 'Tarifs'],
              ].map(([href, label]) => (
                <a key={href} href={href}
                  className="text-slate-400 hover:text-white text-sm font-medium px-3.5 py-2 rounded-lg hover:bg-white/[0.06] transition-all duration-150">
                  {label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div ref={dropdownRef} className="relative">
                  <button
                    onClick={() => setDropdownOpen(o => !o)}
                    className="flex items-center gap-2.5 pl-1 pr-3 py-1 rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] transition-all duration-150 group"
                    aria-haspopup="true"
                    aria-expanded={dropdownOpen}
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg shadow-blue-600/20">
                      {user.email?.[0].toUpperCase() ?? 'U'}
                    </div>
                    <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors max-w-[120px] truncate">
                      {user.email?.split('@')[0]}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-60 rounded-2xl border border-white/[0.08] overflow-hidden z-50 shadow-2xl shadow-black/50"
                      style={{ background: 'rgba(10,15,28,0.98)', backdropFilter: 'blur(20px)' }}
                    >
                      {/* User info */}
                      <div className="px-4 py-3.5 border-b border-white/[0.06]">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                            {user.email?.[0].toUpperCase() ?? 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-white font-bold text-sm truncate">{user.email?.split('@')[0]}</p>
                            <p className="text-slate-500 text-xs truncate">{user.email}</p>
                          </div>
                        </div>
                      </div>

                      {/* Links */}
                      <div className="p-1.5">
                        <Link href="/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-all duration-150 group/item"
                        >
                          <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0 group-hover/item:bg-blue-500/20 transition-colors">
                            <Bolt className="w-3.5 h-3.5 text-blue-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold">Dashboard</p>
                            <p className="text-xs text-slate-500">Analyses & protection</p>
                          </div>
                        </Link>
                        <Link href="/dashboard/settings"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.06] transition-all duration-150 group/item"
                        >
                          <div className="w-7 h-7 rounded-lg bg-slate-500/10 flex items-center justify-center flex-shrink-0 group-hover/item:bg-slate-500/20 transition-colors">
                            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm font-semibold">Paramètres</p>
                            <p className="text-xs text-slate-500">Compte & abonnement</p>
                          </div>
                        </Link>
                      </div>

                      {/* Sign out */}
                      <div className="p-1.5 border-t border-white/[0.06]">
                        <button
                          onClick={async () => {
                            setDropdownOpen(false)
                            const supabase = createBrowserClient()
                            await supabase.auth.signOut()
                            setUser(null)
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-300 hover:bg-red-500/[0.07] transition-all duration-150 group/item"
                        >
                          <div className="w-7 h-7 rounded-lg bg-transparent flex items-center justify-center flex-shrink-0 group-hover/item:bg-red-500/10 transition-colors">
                            <LogOut className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-sm font-semibold">Se déconnecter</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href="/login"
                    className="text-slate-300 hover:text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-white/[0.06] transition-all">
                    Connexion
                  </Link>
                  <Link href="/signup"
                    className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.97]">
                    Essai gratuit
                  </Link>
                </>
              )}
            </div>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/[0.06] transition-all"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {mobileOpen && (
            <div className="md:hidden pb-5 pt-2 border-t border-white/[0.05]">
              <div className="flex flex-col gap-1 mb-4">
                {[
                  ['#comment-ca-marche', 'Fonctionnement'],
                  ['#pourquoi', 'Pourquoi Surevia'],
                  ['#pricing', 'Tarifs'],
                ].map(([href, label]) => (
                  <a key={href} href={href}
                    onClick={() => setMobileOpen(false)}
                    className="text-slate-400 hover:text-white text-sm font-medium px-3 py-2.5 rounded-lg hover:bg-white/[0.05] transition-all">
                    {label}
                  </a>
                ))}
              </div>
              {user ? (
                <div className="pt-3 border-t border-white/[0.05] space-y-1">
                  <div className="flex items-center gap-3 px-3 py-2 mb-2">
                    <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                      {user.email?.[0].toUpperCase() ?? 'U'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-white font-bold text-sm truncate">{user.email?.split('@')[0]}</p>
                      <p className="text-slate-500 text-xs truncate">{user.email}</p>
                    </div>
                  </div>
                  <Link href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all">
                    <Bolt className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold">Dashboard</span>
                  </Link>
                  <Link href="/dashboard/settings"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all">
                    <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                    </svg>
                    <span className="text-sm font-semibold">Paramètres</span>
                  </Link>
                  <button
                    onClick={async () => {
                      setMobileOpen(false)
                      const supabase = createBrowserClient()
                      await supabase.auth.signOut()
                      setUser(null)
                    }}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-300 hover:bg-red-500/[0.07] transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-semibold">Se déconnecter</span>
                  </button>
                </div>
              ) : (
                <div className="flex gap-2 pt-3 border-t border-white/[0.05]">
                  <Link href="/login"
                    className="flex-1 text-center text-slate-300 text-sm font-semibold py-2.5 rounded-xl border border-white/[0.08] hover:bg-white/[0.05] transition-all">
                    Connexion
                  </Link>
                  <Link href="/signup"
                    className="flex-1 text-center bg-blue-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-blue-500 transition-all">
                    Essai gratuit
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section id="main-content" className="relative pt-32 pb-20 px-5 sm:px-8 dot-pattern">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">

            {/* Left */}
            <div className="order-2 lg:order-1">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-8">
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" aria-hidden="true" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400" />
                </span>
                <span className="text-blue-300 text-sm font-medium">Analyse IA · Résultat en 3 secondes</span>
              </div>

              {/* Headline */}
              <h1 className="font-black text-white leading-[1.05] tracking-tight mb-6"
                style={{ fontSize: 'clamp(38px, 5.5vw, 68px)' }}>
                Stoppez les arnaques{' '}
                <span className="text-gradient">avant qu'il soit</span>
                {' '}trop tard
              </h1>

              <p className="text-slate-400 text-lg leading-relaxed mb-10 max-w-lg">
                SMS frauduleux, faux conseiller bancaire, email de phishing. Surevia analyse le contenu en 3 secondes et alerte votre famille en temps réel.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-3 mb-10">
                <Link href="/signup" className="btn-primary text-base px-8 py-4">
                  Protéger ma famille
                  <Arrow className="w-4 h-4" />
                </Link>
                <a href="#analyser" className="btn-secondary text-base px-8 py-4">
                  <Shield className="w-4 h-4 text-blue-400" />
                  Essayer gratuitement
                </a>
              </div>

              {/* Social proof */}
              <div className="flex items-center gap-5">
                <div className="flex -space-x-2.5" aria-hidden="true">
                  {[
                    'from-violet-600 to-indigo-600',
                    'from-blue-600 to-cyan-600',
                    'from-emerald-600 to-teal-600',
                    'from-rose-600 to-pink-600',
                    'from-amber-600 to-orange-600',
                  ].map((g, i) => (
                    <div key={i}
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${g} border-2 flex items-center justify-center text-[10px] font-black text-white`}
                      style={{ borderColor: '#080d17' }}>
                      {['ML', 'TB', 'IR', 'JD', 'SB'][i]}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1.5" aria-label="Note 4.9 sur 5">
                    {[1,2,3,4,5].map(s => <Star key={s} className="w-3.5 h-3.5 text-amber-400" />)}
                    <span className="text-white font-bold text-sm ml-1">4,9/5</span>
                  </div>
                  <p className="text-slate-500 text-sm mt-0.5">
                    <span className="text-white font-semibold tabular-nums">{count.toLocaleString('fr-FR')}</span> analyses ce mois-ci
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Hero phone animation */}
            <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
              <HeroPhones />
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ───────────────────────────────────────────────────────── */}
      <div className="border-y border-white/[0.04]" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto px-5 py-8">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: '98 %',  label: 'Précision',       sub: 'sur cas réels' },
              { value: '< 3 s', label: 'Temps d\'analyse', sub: 'par requête' },
              { value: '0',     label: 'Donnée stockée',  sub: 'RGPD strict' },
              { value: '24/7',  label: 'Protection',      sub: 'toute l\'année' },
            ].map(s => (
              <div key={s.label}>
                <dt className="text-3xl font-black text-white tracking-tight tabular-nums">{s.value}</dt>
                <dd className="text-slate-400 text-xs font-semibold mt-1">{s.label}</dd>
                <dd className="text-slate-600 text-[11px] mt-0.5">{s.sub}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Free Analyzer ───────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" aria-labelledby="analyzer-title">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <span className="section-badge mb-5">
              <span className="dot-live" aria-hidden="true" />
              Essai gratuit
            </span>
            <h2 id="analyzer-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
              Testez maintenant, sans inscription
            </h2>
            <p className="text-slate-400 leading-relaxed">
              Collez n'importe quel contenu suspect. Notre IA vous donne un verdict en 3 secondes.
            </p>
          </div>
          <AnalyzerSection />
        </div>
      </section>

      {/* ── Why Surevia ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="pourquoi" aria-labelledby="why-title">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-400 mb-5">
              La menace est réelle
            </span>
            <h2 id="why-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
              1 Français sur 3 ciblé<br className="hidden sm:block" /> par une tentative d'arnaque
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
              Phishing, vishing, smishing. Les techniques évoluent. Votre famille est la cible principale.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-16">
            {[
              { value: '500M€',   label: 'perdus en 2023',                color: 'text-red-400',    bg: 'bg-red-500/[0.06] border-red-500/10' },
              { value: '+47 %',   label: 'de tentatives en 1 an',         color: 'text-amber-400',  bg: 'bg-amber-500/[0.06] border-amber-500/10' },
              { value: '65 ans+', label: 'principale cible des arnaques', color: 'text-orange-400', bg: 'bg-orange-500/[0.06] border-orange-500/10' },
            ].map(s => (
              <div key={s.label} className={`text-center rounded-2xl p-5 sm:p-8 border ${s.bg}`}>
                <p className={`text-2xl sm:text-4xl font-black tracking-tight ${s.color}`}>{s.value}</p>
                <p className="text-slate-400 text-xs sm:text-sm mt-2 leading-snug">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Features grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                Icon: Sparkles, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/15',
                title: 'Intelligence artificielle',
                desc: 'Analyse chaque signal : ton, urgence, liens, usurpation d\'identité.',
              },
              {
                Icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/15',
                title: 'Protection famille',
                desc: 'Protégez vos proches et recevez des alertes immédiates.',
              },
              {
                Icon: Lock, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/15',
                title: 'Zéro donnée',
                desc: 'Vos contenus ne sont jamais stockés. Suppression immédiate.',
              },
              {
                Icon: Bolt, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/15',
                title: 'Résultat en 3 s',
                desc: 'Disponible 24h/24, 7j/7. Score précis 0–100.',
              },
            ].map(f => (
              <div key={f.title} className="card group">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${f.bg} ${f.color}`}>
                  <f.Icon className="w-5 h-5" />
                </div>
                <h3 className="text-white font-bold text-[15px] mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="comment-ca-marche" aria-labelledby="how-title">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="section-badge mb-5">Fonctionnement</span>
            <h2 id="how-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
              3 étapes, 3 secondes
            </h2>
            <p className="text-slate-400 max-w-md mx-auto leading-relaxed">
              Aucune installation. Aucune inscription pour tester. Résultat immédiat.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-5 relative">
            {/* Connector line */}
            <div className="hidden sm:block absolute top-9 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" aria-hidden="true" />

            {[
              { step: '01', Icon: Doc,      title: 'Collez le contenu',  desc: 'SMS, email, lien ou texte. Copiez-collez le contenu suspect.' },
              { step: '02', Icon: Sparkles, title: 'L\'IA analyse',       desc: 'Notre IA examine les signaux : urgence, liens suspects, usurpation, manipulation.' },
              { step: '03', Icon: Shield,   title: 'Verdict immédiat',   desc: 'Score 0–100, verdict clair, signaux détaillés et conseil personnalisé.' },
            ].map(item => (
              <div key={item.step} className="relative card-elevated pt-9">
                <div className="absolute -top-4 left-6">
                  <span className="bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg shadow-blue-600/25">
                    {item.step}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-xl border border-blue-500/15 bg-blue-500/[0.08] flex items-center justify-center mb-4 text-blue-400">
                  <item.Icon className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold text-base mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" aria-labelledby="testimonials-title">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 id="testimonials-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
              Ils font confiance à Surevia
            </h2>
            <div className="flex items-center justify-center gap-2 mt-3" aria-label="Note globale 4.9 sur 5">
              {[1,2,3,4,5].map(s => <Star key={s} className="w-5 h-5 text-amber-400" />)}
              <span className="text-white font-bold ml-2">4,9 / 5</span>
              <span className="text-slate-500 text-sm">· 2 847 avis</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            {[
              {
                name: 'Marie L.', role: 'Retraitée, 62 ans',
                gradient: 'from-violet-600 to-indigo-600', initials: 'ML',
                text: 'Mon père a failli tomber dans un piège par SMS. Grâce à Surevia, j\'ai pu lui expliquer que c\'était une arnaque avant qu\'il rappelle.',
              },
              {
                name: 'Thomas B.', role: 'Développeur, 34 ans',
                gradient: 'from-blue-600 to-cyan-600', initials: 'TB',
                text: 'Interface épurée, résultat instantané. Je ne me pose plus de questions sur les emails suspects. 5 secondes et je sais à quoi m\'en tenir.',
              },
              {
                name: 'Isabelle R.', role: 'Infirmière, 47 ans',
                gradient: 'from-emerald-600 to-teal-600', initials: 'IR',
                text: 'Le plan Famille est parfait. Je surveille les messages douteux de mes parents depuis mon dashboard. La tranquillité d\'esprit n\'a pas de prix.',
              },
            ].map(t => (
              <figure key={t.name} className="card flex flex-col">
                <div className="flex gap-0.5 mb-4" aria-label="5 étoiles">
                  {[1,2,3,4,5].map(s => <Star key={s} className="w-3.5 h-3.5 text-amber-400" />)}
                </div>
                <blockquote className="text-slate-300 text-sm leading-relaxed flex-1 mb-6">
                  "{t.text}"
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.gradient} flex items-center justify-center text-xs font-black text-white flex-shrink-0`} aria-hidden="true">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">{t.name}</p>
                    <p className="text-slate-500 text-xs">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ─────────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="pricing" aria-labelledby="pricing-title">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="section-badge mb-5">Tarifs</span>
            <h2 id="pricing-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">
              Simple et transparent
            </h2>
            <p className="text-slate-500 mb-8">Sans engagement · Résiliation en 1 clic</p>

            {/* Billing toggle */}
            <div
              className="inline-flex items-center gap-1 p-1 rounded-xl border border-white/[0.07] bg-white/[0.03]"
              role="group"
              aria-label="Période de facturation"
            >
              <button
                onClick={() => setBillingAnnual(false)}
                aria-pressed={!billingAnnual}
                className={`px-5 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${!billingAnnual ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Mensuel
              </button>
              <button
                onClick={() => setBillingAnnual(true)}
                aria-pressed={billingAnnual}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-bold transition-all cursor-pointer ${billingAnnual ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Annuel
                <span className="bg-green-500/15 text-green-400 text-[11px] font-black px-2 py-0.5 rounded-full border border-green-500/20">
                  −20 %
                </span>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5 items-stretch">
            {PLANS.map(plan => {
              const price = (billingAnnual ? plan.annual : plan.monthly).toFixed(2).replace('.', ',')
              return (
                <div
                  key={plan.name}
                  className={`relative rounded-2xl flex flex-col transition-all duration-200 ${
                    plan.popular
                      ? 'p-7 border-2 border-blue-500/50 shadow-2xl shadow-blue-600/10 z-10'
                      : 'p-7 border border-white/[0.07] hover:border-white/[0.13]'
                  }`}
                  style={{
                    background: plan.popular
                      ? 'linear-gradient(160deg, #1e3a7a 0%, #1e2d6b 100%)'
                      : 'rgba(255,255,255,0.025)',
                  }}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 to-orange-400 text-black text-[11px] font-black px-4 py-1 rounded-full whitespace-nowrap">
                      LE PLUS POPULAIRE
                    </div>
                  )}

                  <div className="mb-5">
                    <h3 className="text-white font-black text-xl">{plan.name}</h3>
                    <p className={`text-sm mt-1 ${plan.popular ? 'text-blue-200' : 'text-slate-500'}`}>{plan.desc}</p>
                  </div>

                  <div className="flex items-end gap-1 mb-7">
                    <span className="text-5xl font-black text-white tracking-tight tabular-nums">{price}€</span>
                    <span className={`text-sm pb-1.5 ${plan.popular ? 'text-blue-200' : 'text-slate-500'}`}>/mois</span>
                  </div>

                  <ul className="space-y-3 flex-1 mb-7" role="list">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-start gap-2.5">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${plan.popular ? 'bg-blue-400/25' : 'bg-blue-500/15'}`}>
                          <Check className={`w-3 h-3 ${plan.popular ? 'text-white' : 'text-blue-400'}`} />
                        </div>
                        <span className={`text-sm ${plan.popular ? 'text-blue-50' : 'text-slate-400'}`}>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/signup"
                    className={`block text-center py-3.5 rounded-xl font-bold text-[15px] transition-all active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 ${
                      plan.popular
                        ? 'bg-white text-blue-900 hover:bg-blue-50 shadow-lg focus-visible:ring-white'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/15 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080d17]'
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" aria-labelledby="cta-title">
        <div className="max-w-3xl mx-auto">
          <div className="relative rounded-3xl p-10 sm:p-16 overflow-hidden text-center border border-blue-500/20"
            style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.7) 0%, rgba(49,46,129,0.5) 100%)' }}>
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl bg-indigo-600/15 pointer-events-none" aria-hidden="true" />
            <div className="relative">
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-7 shadow-2xl shadow-blue-600/30">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h2 id="cta-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
                Vos proches méritent d'être protégés
              </h2>
              <p className="text-blue-100/80 mb-9 leading-relaxed max-w-md mx-auto">
                Rejoignez des milliers de familles françaises qui font confiance à Surevia chaque jour.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/signup"
                  className="flex items-center justify-center gap-2 bg-white text-blue-900 hover:bg-blue-50 font-black py-4 px-10 rounded-2xl transition-all shadow-2xl shadow-black/20 active:scale-[0.97]">
                  Commencer gratuitement
                  <Arrow className="w-4 h-4" />
                </Link>
                <Link href="/login"
                  className="flex items-center justify-center gap-2 text-white font-bold py-4 px-10 rounded-2xl transition-all border border-white/20 hover:bg-white/[0.08]">
                  J'ai déjà un compte
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.05] py-14 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-600/25">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <span className="text-white font-black tracking-tight text-lg">Surevia</span>
              </div>
              <p className="text-slate-600 text-sm leading-relaxed max-w-[200px]">
                Protection anti-arnaque par IA pour vous et toute votre famille.
              </p>
            </div>

            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Produit</h3>
              <nav aria-label="Liens produit">
                <ul className="space-y-3">
                  {[
                    ['#comment-ca-marche', 'Fonctionnement'],
                    ['#pricing', 'Tarifs'],
                    ['/signup', 'Créer un compte'],
                    ['/login', 'Se connecter'],
                  ].map(([href, label]) => (
                    <li key={href}>
                      <a href={href} className="text-slate-600 hover:text-slate-300 text-sm transition-colors">{label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Légal</h3>
              <nav aria-label="Liens légaux">
                <ul className="space-y-3">
                  {[
                    ['/confidentialite', 'Confidentialité'],
                    ['/cgu', 'CGU'],
                    ['/mentions-legales', 'Mentions légales'],
                    ['/contact', 'Contact'],
                  ].map(([href, label]) => (
                    <li key={label}>
                      <a href={href} className="text-slate-600 hover:text-slate-300 text-sm transition-colors">{label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Sécurité</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                  HTTPS chiffré
                </li>
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  Données en Europe
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                  RGPD conforme
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-700 text-sm">© {new Date().getFullYear()} Surevia · Tous droits réservés</p>
            <p className="text-slate-700 text-xs">Hébergé en Europe · Conforme RGPD</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
