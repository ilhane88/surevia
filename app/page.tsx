'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  motion, AnimatePresence, useReducedMotion,
  useScroll, useTransform, useMotionValue, useSpring, useInView,
} from 'framer-motion'
import { createBrowserClient } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { User } from '@supabase/supabase-js'

// ── Icon factory ──────────────────────────────────────────────────────────────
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
const MenuIco  = Ico('M4 6h16M4 12h16M4 18h16', 2)
const XIcon    = Ico('M6 18L18 6M6 6l12 12', 2)
const Info     = Ico('M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z')
const ChevronDown = Ico('M19 9l-7 7-7-7')
const LogOut   = Ico('M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1')
const Star     = Ico('M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z', 2)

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
    features: ['Analyses illimitées', 'SMS, emails, liens, textes', 'Score de risque 0–100', 'Historique 30 jours', 'Support par email'],
  },
  {
    name: 'Famille',
    desc: 'Protection pour toute la famille',
    monthly: 9.99,
    annual: 7.99,
    popular: true,
    cta: 'Choisir Famille',
    features: ['Tout Solo inclus', 'Jusqu\'à 5 membres', 'Alertes en temps réel', 'Dashboard famille', 'Historique illimité', 'Support prioritaire'],
  },
  {
    name: 'Famille+',
    desc: 'Protection maximale étendue',
    monthly: 14.99,
    annual: 11.99,
    popular: false,
    cta: 'Choisir Famille+',
    features: ['Tout Famille inclus', 'Jusqu\'à 10 membres', 'Rapports hebdomadaires', 'Accès API', 'Support téléphonique'],
  },
]

const TESTIMONIALS = [
  { name: 'Marie P.', role: 'Maman de 3 enfants', quote: 'Surevia a détecté l\'arnaque en 2 secondes. Mes parents ne sont plus vulnérables aux escroqueries.', rating: 5 },
  { name: 'Jean-Pierre M.', role: 'Retraité, 67 ans', quote: 'J\'ai failli perdre 3 000 €. Surevia a analysé le message en quelques secondes et m\'a sauvé.', rating: 5 },
  { name: 'Sophie L.', role: 'Infirmière', quote: 'Interface simple, résultats immédiats. Je protège toute ma famille avec un seul abonnement.', rating: 5 },
  { name: 'Thomas B.', role: 'Chef d\'entreprise', quote: 'Indispensable. J\'ai 4 membres de famille protégés. Le rapport hebdomadaire est très utile.', rating: 5 },
]

// ── Phone Demo ─────────────────────────────────────────────────────────────────
type DemoPhase = 'idle' | 'incoming' | 'scanning' | 'verdict'
type DemoVariant = 'sms' | 'email' | 'call'

function PhoneDemo({ variant, sender, message, startDelay, tiltStyle, floatDelay }: {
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
        <div aria-hidden="true" className={`absolute -inset-5 rounded-full blur-2xl pointer-events-none transition-colors duration-700 ${phase === 'verdict' ? 'bg-red-500/20' : 'bg-blue-600/12'}`} />
        <div className="relative w-[112px] sm:w-[148px] rounded-[1.6rem] sm:rounded-[2rem] border border-white/10 overflow-hidden"
          style={{ background: '#090f1c', boxShadow: '0 30px 60px -10px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.07)' }}>
          <div className="flex justify-center pt-2">
            <div className="w-10 sm:w-14 h-3 sm:h-3.5 rounded-full bg-black" />
          </div>
          <div className="flex items-center justify-between px-2.5 sm:px-3 py-0.5">
            <span className="text-white text-[7px] sm:text-[8px] font-semibold tabular-nums">9:41</span>
            <div className="flex items-center gap-0.5">
              <div className="flex gap-px items-end h-2">
                {[1.2, 1.8, 2.4, 3].map((h, i) => <div key={i} className="w-px bg-white/80 rounded-full" style={{ height: `${h * 1.8}px` }} />)}
              </div>
              <div className="w-[14px] h-[7px] border border-white/50 rounded-sm ml-0.5 flex items-center pl-px">
                <div className="w-2/3 h-[3px] bg-white/70 rounded-sm" />
              </div>
            </div>
          </div>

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

          {variant === 'email' && (
            <>
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 border-b border-white/[0.06] flex items-center gap-1.5">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                <p className="text-white text-[7px] sm:text-[8px] font-bold">Boîte de réception</p>
              </div>
              <div className="px-2 sm:px-2.5 pt-1.5 sm:pt-2 pb-1 flex flex-col gap-1 sm:gap-1.5 min-h-[148px] sm:min-h-[172px]">
                <div className="bg-slate-800/60 rounded-lg px-1.5 sm:px-2 py-1 sm:py-1.5 border border-white/[0.04]">
                  <p className="text-slate-300 text-[6px] sm:text-[7px] font-semibold truncate">Notification EDF</p>
                  <p className="text-slate-500 text-[5px] sm:text-[6px] truncate mt-px">Votre facture du mois est disponible...</p>
                </div>
                <div className="bg-slate-800/40 rounded-lg px-1.5 sm:px-2 py-1 border border-white/[0.03]">
                  <p className="text-slate-400 text-[6px] sm:text-[7px] font-medium truncate">Amazon · Commande</p>
                  <p className="text-slate-600 text-[5px] sm:text-[6px] truncate mt-px">Votre colis a été expédié...</p>
                </div>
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

          {variant === 'call' && (
            <>
              <div className="px-2 sm:px-2.5 py-1 sm:py-1.5 border-b border-white/[0.06] flex items-center gap-1.5">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                <p className="text-white text-[7px] sm:text-[8px] font-bold">Téléphone</p>
              </div>
              <div className="px-2 sm:px-2.5 pt-1.5 sm:pt-2 pb-1 flex flex-col gap-1 sm:gap-1.5 min-h-[148px] sm:min-h-[172px]">
                <div className="flex items-center gap-1.5 py-1 border-b border-white/[0.04]">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-br from-green-700 to-green-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[5px] sm:text-[6px] font-black text-white">M</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-[6px] sm:text-[7px] font-medium">Maman</p>
                    <p className="text-slate-600 text-[5px] sm:text-[6px]">Il y a 2h</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 py-1 border-b border-white/[0.04]">
                  <div className="w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-br from-blue-700 to-blue-800 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-[5px] sm:text-[6px] font-black text-white">P</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-300 text-[6px] sm:text-[7px] font-medium">Pierre</p>
                    <p className="text-slate-600 text-[5px] sm:text-[6px]">Hier, 18:32</p>
                  </div>
                </div>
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

          <div className="flex justify-center py-1.5 sm:py-2">
            <div className="w-10 sm:w-14 h-[2px] rounded-full bg-white/20" />
          </div>
        </div>
      </div>
    </div>
  )
}

function HeroPhones() {
  const shouldReduce = useReducedMotion()
  return (
    <motion.div
      className="relative flex items-end justify-center gap-2 sm:gap-3 lg:gap-4 px-2"
      animate={shouldReduce ? {} : { y: [0, -12, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="animate-orb absolute top-4 left-4 w-36 h-36 bg-blue-600/18 rounded-full blur-3xl" style={{ animationDelay: '0s' }} />
        <div className="animate-orb absolute bottom-4 right-4 w-44 h-44 bg-indigo-700/12 rounded-full blur-3xl" style={{ animationDelay: '-3s' }} />
        <div className="animate-orb absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 bg-purple-600/10 rounded-full blur-2xl" style={{ animationDelay: '-5s' }} />
      </div>
      <PhoneDemo variant="sms" sender="+1 (347) 555-0192" message="Félicitations ! Vous avez gagné 5 000 €. Cliquez ici pour réclamer votre prix..." startDelay={700} tiltStyle="perspective(700px) rotateY(15deg) rotateX(-2deg)" floatDelay="0s" />
      <PhoneDemo variant="email" sender="Service Client BNP" message="URGENT: Compte suspendu · Cliquez sur ce lien pour vérifier vos informations..." startDelay={2600} tiltStyle="perspective(700px) rotateY(0deg) scale(1.06)" floatDelay="-1.8s" />
      <PhoneDemo variant="call" sender="+33 1 82 88 42 19" message="Appel manqué · Il y a 2 min" startDelay={4500} tiltStyle="perspective(700px) rotateY(-15deg) rotateX(-2deg)" floatDelay="-1s" />
    </motion.div>
  )
}

// ── Animated stat number ───────────────────────────────────────────────────────
function AnimatedStat({ value, label, sub }: { value: string; label: string; sub: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  const shouldReduce = useReducedMotion()

  return (
    <motion.div
      ref={ref}
      initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.52, ease: 'easeOut' }}
    >
      <dt className="text-3xl font-black text-white tracking-tight tabular-nums">{value}</dt>
      <dd className="text-slate-400 text-xs font-semibold mt-1">{label}</dd>
      <dd className="text-slate-600 text-[11px] mt-0.5">{sub}</dd>
    </motion.div>
  )
}

// ── Analyzer Section ───────────────────────────────────────────────────────────
function AnalyzerSection() {
  const [content, setContent] = useState('')
  const [contentType, setContentType] = useState<'text' | 'url' | 'sms' | 'email'>('text')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const shouldReduce = useReducedMotion()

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
        setError(res.status === 429 ? 'Limite d\'essai atteinte. Créez un compte gratuit pour continuer.' : data.message || 'Erreur lors de l\'analyse.')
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

    return (
      <motion.div
        className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 sm:p-8"
        initial={shouldReduce ? {} : (isScam ? { x: 0 } : { y: 20, opacity: 0 })}
        animate={isScam
          ? { x: [0, -8, 8, -8, 8, -4, 4, 0] }
          : { x: 0, y: 0, opacity: 1 }
        }
        transition={isScam
          ? { duration: 0.5, ease: 'easeOut' }
          : { duration: 0.5, type: 'spring', bounce: 0.4 }
        }
      >
        <div className="flex items-start gap-5 mb-6">
          <div className="relative flex-shrink-0 w-20 h-20">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="none" stroke={`rgba(${color === 'red' ? '239,68,68' : color === 'amber' ? '245,158,11' : '34,197,94'},0.12)`} strokeWidth="4" />
              <motion.circle
                cx="32" cy="32" r="28" fill="none"
                stroke={color === 'red' ? '#ef4444' : color === 'amber' ? '#f59e0b' : '#22c55e'}
                strokeWidth="4" strokeLinecap="round"
                initial={{ strokeDasharray: `0 ${circumference}` }}
                animate={{ strokeDasharray: `${circumference * (result.score / 100)} ${circumference}` }}
                transition={{ duration: shouldReduce ? 0 : 1, type: 'spring', bounce: 0 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-black leading-none tabular-nums ${color === 'red' ? 'text-red-400' : color === 'amber' ? 'text-amber-400' : 'text-green-400'}`}>{result.score}</span>
              <span className="text-slate-600 text-[10px]">/100</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <Badge className={`mb-2 text-xs font-black px-3 py-1 rounded-full ${
              isScam ? 'bg-red-500/10 text-red-300 border border-red-500/20 hover:bg-red-500/10' :
              isSuspect ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/10' :
              'bg-green-500/10 text-green-300 border border-green-500/20 hover:bg-green-500/10'
            }`} variant="outline">{result.verdict}</Badge>
            <h3 className="text-white font-bold text-lg leading-snug mb-1">{result.titre}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{result.résumé}</p>
          </div>
        </div>

        {result.signaux.length > 0 && (
          <div className="space-y-2 mb-5">
            <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">Signaux détectés</p>
            <AnimatePresence>
              {result.signaux.map((s, i) => (
                <motion.div
                  key={i}
                  initial={shouldReduce ? {} : { opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.32, delay: shouldReduce ? 0 : i * 0.06, ease: 'easeOut' }}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-sm font-medium ${
                    s.type === 'danger'  ? 'bg-red-500/[0.08] text-red-300 border border-red-500/15' :
                    s.type === 'warning' ? 'bg-amber-500/[0.08] text-amber-300 border border-amber-500/15' :
                    'bg-green-500/[0.08] text-green-300 border border-green-500/15'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${s.type === 'danger' ? 'bg-red-500' : s.type === 'warning' ? 'bg-amber-500' : 'bg-green-500'}`} aria-hidden="true" />
                  {s.texte}
                </motion.div>
              ))}
            </AnimatePresence>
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
            <Button asChild className="flex-1 bg-blue-600 hover:bg-blue-500 text-white h-auto py-3.5 text-base rounded-xl">
              <Link href="/signup">Créer un compte gratuit</Link>
            </Button>
          ) : (
            <Button variant="outline" onClick={() => { setResult(null); setContent('') }} className="flex-1 h-auto py-3.5 text-base rounded-xl border-white/10 bg-white/[0.06] text-white hover:bg-white/[0.11] hover:text-white hover:border-white/20">
              Analyser un autre contenu
            </Button>
          )}
          <Button asChild className="flex-1 bg-blue-600 hover:bg-blue-500 text-white h-auto py-3.5 text-base rounded-xl">
            <Link href="/signup">Protéger ma famille</Link>
          </Button>
        </div>
      </motion.div>
    )
  }

  return (
    <div id="analyser" className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-6 sm:p-8">
      <div role="group" aria-label="Type de contenu" className="flex gap-2 mb-5 flex-wrap">
        {TYPES.map(t => (
          <Button
            key={t.value}
            type="button"
            aria-pressed={contentType === t.value}
            onClick={() => setContentType(t.value as typeof contentType)}
            className={`flex items-center gap-1.5 px-4 py-2 h-auto rounded-xl text-sm font-semibold transition-all duration-150 ${
              contentType === t.value
                ? 'bg-blue-600 hover:bg-blue-600 text-white shadow-lg shadow-blue-600/20'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] border border-white/[0.07]'
            }`}
          >
            {t.icon} {t.label}
          </Button>
        ))}
      </div>

      <form onSubmit={handleAnalyze}>
        <div className="mb-4">
          <label htmlFor="analyzer-input" className="sr-only">Contenu à analyser</label>
          <Textarea
            id="analyzer-input"
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={5}
            className="resize-none bg-white/[0.06] border-white/[0.10] text-white placeholder:text-slate-500 text-[15px] hover:border-white/[0.18] focus-visible:ring-blue-500/50 focus-visible:border-blue-500/40 rounded-xl transition-all duration-200"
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

        <AnimatePresence>
          {error && (
            <motion.p
              id="analyzer-error" role="alert"
              initial={shouldReduce ? {} : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-red-400 text-sm mb-4 flex items-start gap-2"
            >
              <span className="w-4 h-4 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-black">!</span>
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.div whileHover={shouldReduce ? {} : { scale: 1.01 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
          <Button
            type="submit"
            disabled={loading || !content.trim()}
            aria-busy={loading}
            className="w-full h-auto text-base py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-lg shadow-blue-500/20 disabled:opacity-40"
          >
            <AnimatePresence mode="wait">
              {loading ? (
                <motion.span key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <motion.svg
                    className="w-5 h-5" fill="none" viewBox="0 0 24 24" aria-hidden="true"
                    animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </motion.svg>
                  Analyse en cours…
                </motion.span>
              ) : (
                <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Analyser maintenant
                </motion.span>
              )}
            </AnimatePresence>
          </Button>
        </motion.div>
      </form>
      <p className="text-slate-600 text-xs text-center mt-4">Sans inscription · Résultat en 3 s</p>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [mobileOpen, setMobileOpen]     = useState(false)
  const [billingAnnual, setBillingAnnual] = useState(false)
  const [user, setUser]                 = useState<User | null>(null)
  const shouldReduce = useReducedMotion()
  const constraintsRef = useRef<HTMLDivElement>(null)

  const { scrollY } = useScroll()
  const navBgOpacity = useTransform(scrollY, [0, 40], [0, 0.97])
  const navBorderOpacity = useTransform(scrollY, [0, 40], [0.05, 0.09])

  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => setUser(session?.user ?? null))
    return () => subscription.unsubscribe()
  }, [])

  // Animation variants
  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduce ? 0 : 24 },
    visible: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: shouldReduce ? 0 : 0.5, delay, ease: [0.16, 1, 0.3, 1] } }),
  }

  const staggerContainer = (stagger = 0.1, delay = 0) => ({
    hidden: {},
    visible: { transition: { staggerChildren: shouldReduce ? 0 : stagger, delayChildren: delay } },
  })

  const wordReveal = {
    hidden: { opacity: 0, y: shouldReduce ? 0 : 20 },
    visible: { opacity: 1, y: 0, transition: { duration: shouldReduce ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] } },
  }

  const cardReveal = {
    hidden: { opacity: 0, y: shouldReduce ? 0 : 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.52, ease: 'easeOut' } },
  }

  return (
    <div className="min-h-screen" style={{ background: '#080d17' }}>
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full blur-[120px]"
          style={{ background: 'radial-gradient(ellipse, rgba(37,99,235,0.12) 0%, transparent 70%)' }} />
      </div>

      {/* ── Navbar ───────────────────────────────────────────────────────────── */}
      <motion.nav
        className="fixed top-0 w-full z-50 border-b"
        style={{
          backdropFilter: 'blur(20px)',
          backgroundColor: useTransform(navBgOpacity, v => `rgba(8,13,23,${v})`),
          borderColor: useTransform(navBorderOpacity, v => `rgba(255,255,255,${v})`),
        } as never}
        aria-label="Navigation principale"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center" aria-label="Accueil Surevia">
              <Image src="/logo-surevia-blanc.png" alt="Surevia" width={400} height={113} className="h-9 w-auto" priority />
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {[['#comment-ca-marche', 'Fonctionnement'], ['#pourquoi', 'Pourquoi Surevia'], ['#pricing', 'Tarifs']].map(([href, label]) => (
                <a key={href} href={href} className="nav-underline text-slate-400 hover:text-white text-sm font-medium px-3.5 py-2 rounded-lg hover:bg-white/[0.06] transition-all duration-150">
                  {label}
                </a>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center gap-2.5 pl-1 pr-3 py-1 h-auto rounded-xl hover:bg-white/[0.06] border border-transparent hover:border-white/[0.08] text-slate-300 hover:text-white">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg shadow-blue-600/20">
                        {user.email?.[0].toUpperCase() ?? 'U'}
                      </div>
                      <span className="text-sm font-semibold max-w-[120px] truncate">{user.email?.split('@')[0]}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60 rounded-2xl border-white/[0.08] bg-[rgba(10,15,28,0.98)] backdrop-blur-xl">
                    <DropdownMenuLabel className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                          {user.email?.[0].toUpperCase() ?? 'U'}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-bold text-sm truncate">{user.email?.split('@')[0]}</p>
                          <p className="text-slate-500 text-xs truncate">{user.email}</p>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-white/[0.06]" />
                    <DropdownMenuItem asChild className="rounded-xl text-slate-300 hover:text-white focus:text-white cursor-pointer">
                      <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2.5">
                        <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                          <Bolt className="w-3.5 h-3.5 text-blue-400" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">Dashboard</p>
                          <p className="text-xs text-slate-500">Analyses & protection</p>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-white/[0.06]" />
                    <DropdownMenuItem
                      className="rounded-xl text-slate-400 hover:text-red-300 focus:text-red-300 cursor-pointer"
                      onClick={async () => {
                        const supabase = createBrowserClient()
                        await supabase.auth.signOut()
                        setUser(null)
                      }}
                    >
                      <LogOut className="w-3.5 h-3.5 mr-2" />
                      <span className="text-sm font-semibold">Se déconnecter</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <>
                  <Button variant="ghost" asChild className="text-slate-300 hover:text-white text-sm font-semibold hover:bg-white/[0.06] h-auto py-2 px-4">
                    <Link href="/login">Connexion</Link>
                  </Button>
                  <motion.div whileHover={shouldReduce ? {} : { y: -1 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
                    <Button asChild className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-5 py-2.5 h-auto rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/35">
                      <Link href="/signup">Essai gratuit</Link>
                    </Button>
                  </motion.div>
                </>
              )}
            </div>

            <Button
              variant="ghost"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg hover:bg-white/[0.06] h-auto"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            >
              <AnimatePresence mode="wait">
                {mobileOpen
                  ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><XIcon className="w-5 h-5" /></motion.div>
                  : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><MenuIco className="w-5 h-5" /></motion.div>
                }
              </AnimatePresence>
            </Button>
          </div>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: 'easeInOut' }}
                className="md:hidden overflow-hidden border-t border-white/[0.05]"
              >
                <motion.div
                  className="pb-5 pt-2"
                  variants={staggerContainer(0.06, 0.05)}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="flex flex-col gap-1 mb-4">
                    {[['#comment-ca-marche', 'Fonctionnement'], ['#pourquoi', 'Pourquoi Surevia'], ['#pricing', 'Tarifs']].map(([href, label]) => (
                      <motion.a key={href} href={href} variants={wordReveal}
                        onClick={() => setMobileOpen(false)}
                        className="text-slate-400 hover:text-white text-sm font-medium px-3 py-2.5 rounded-lg hover:bg-white/[0.05] transition-all">
                        {label}
                      </motion.a>
                    ))}
                  </div>
                  {user ? (
                    <motion.div variants={wordReveal} className="pt-3 border-t border-white/[0.05] space-y-1">
                      <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.05] transition-all">
                        <Bolt className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-semibold">Dashboard</span>
                      </Link>
                      <button onClick={async () => { setMobileOpen(false); const sb = createBrowserClient(); await sb.auth.signOut(); setUser(null) }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-slate-400 hover:text-red-300 hover:bg-red-500/[0.07] transition-all">
                        <LogOut className="w-4 h-4" />
                        <span className="text-sm font-semibold">Se déconnecter</span>
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div variants={wordReveal} className="flex gap-2 pt-3 border-t border-white/[0.05]">
                      <Button variant="outline" asChild className="flex-1 text-slate-300 text-sm font-semibold py-2.5 h-auto rounded-xl border-white/[0.08] bg-transparent hover:bg-white/[0.05] hover:text-white">
                        <Link href="/login">Connexion</Link>
                      </Button>
                      <Button asChild className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-2.5 h-auto rounded-xl">
                        <Link href="/signup">Essai gratuit</Link>
                      </Button>
                    </motion.div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section id="main-content" className="relative pt-32 pb-20 px-5 sm:px-8 dot-pattern">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-20 items-center">
            <div className="order-2 lg:order-1">
              {/* Badge */}
              <motion.div
                initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 mb-8"
              >
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" aria-hidden="true" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400" />
                </span>
                <span className="text-blue-300 text-sm font-medium">Analyse IA · Résultat en 3 secondes</span>
              </motion.div>

              {/* Headline stagger */}
              <motion.h1
                className="font-black text-white leading-[1.05] tracking-tight mb-6"
                style={{ fontSize: 'clamp(38px, 5.5vw, 68px)' }}
                variants={staggerContainer(0.08, 0.1)}
                initial="hidden"
                animate="visible"
              >
                {['Stoppez', 'les', 'arnaques'].map(word => (
                  <motion.span key={word} variants={wordReveal} className="inline-block">
                    {word}{' '}
                  </motion.span>
                ))}
                <motion.span variants={wordReveal} className="text-gradient inline-block">
                  avant qu'il soit
                </motion.span>
                {[' trop', ' tard'].map(word => (
                  <motion.span key={word} variants={wordReveal} className="inline-block">
                    {word}
                  </motion.span>
                ))}
              </motion.h1>

              <motion.p
                className="text-slate-400 text-lg leading-relaxed mb-10 max-w-lg"
                initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                SMS frauduleux, faux conseiller bancaire, email de phishing. Surevia analyse le contenu en 3 secondes et alerte votre famille en temps réel.
              </motion.p>

              {/* CTAs */}
              <motion.div
                className="flex flex-col sm:flex-row gap-3 mb-10"
                initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div whileHover={shouldReduce ? {} : { scale: 1.02, y: -2 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
                  <Button asChild className="bg-blue-600 hover:bg-blue-500 text-white text-base px-8 py-4 h-auto rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40">
                    <Link href="/signup" className="flex items-center gap-2">
                      Protéger ma famille
                      <Arrow className="w-4 h-4" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={shouldReduce ? {} : { scale: 1.02, y: -2 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
                  <Button variant="outline" asChild className="text-base px-8 py-4 h-auto rounded-xl border-white/[0.10] bg-white/[0.06] text-white hover:bg-white/[0.11] hover:text-white hover:border-white/[0.22]">
                    <a href="#analyser" className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-blue-400" />
                      Essayer gratuitement
                    </a>
                  </Button>
                </motion.div>
              </motion.div>

              {/* Trust badges */}
              <motion.div
                className="flex flex-wrap items-center gap-4"
                initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                {[
                  { d: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', color: 'text-green-500', label: 'RGPD conforme' },
                  { d: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z', color: 'text-blue-400', label: 'Données en Europe' },
                  { d: 'M13 10V3L4 14h7v7l9-11h-7z', color: 'text-purple-400', label: 'Résultat en 3 secondes' },
                ].map(({ d, color, label }) => (
                  <div key={label} className="flex items-center gap-2 text-slate-400 text-sm">
                    <svg className={`w-4 h-4 ${color} flex-shrink-0`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} /></svg>
                    {label}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right: Hero phone */}
            <motion.div
              className="order-1 lg:order-2 flex justify-center lg:justify-end"
              initial={shouldReduce ? {} : { opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              <HeroPhones />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ─────────────────────────────────────────────────────────── */}
      <div className="border-y border-white/[0.04]" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto px-5 py-8">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: 'IA', label: 'Analyse avancée', sub: 'dernière génération' },
              { value: '< 3 s', label: 'Temps d\'analyse', sub: 'par requête' },
              { value: '0', label: 'Donnée stockée', sub: 'RGPD strict' },
              { value: '24/7', label: 'Protection', sub: 'toute l\'année' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={shouldReduce ? {} : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.52, delay: shouldReduce ? 0 : i * 0.1 }}
              >
                <dt className="text-3xl font-black text-white tracking-tight tabular-nums">{s.value}</dt>
                <dd className="text-slate-400 text-xs font-semibold mt-1">{s.label}</dd>
                <dd className="text-slate-600 text-[11px] mt-0.5">{s.sub}</dd>
              </motion.div>
            ))}
          </dl>
        </div>
      </div>

      {/* ── Free Analyzer ─────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" aria-labelledby="analyzer-title">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.52 }}
        >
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
        </motion.div>
      </section>

      {/* ── Why Surevia ───────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="pourquoi" aria-labelledby="why-title">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.52 }}
          >
            <span className="inline-flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-400 mb-5">
              La menace est réelle
            </span>
            <h2 id="why-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
              1 Français sur 3 ciblé<br className="hidden sm:block" /> par une tentative d'arnaque
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto leading-relaxed">
              Phishing, vishing, smishing. Les techniques évoluent. Votre famille est la cible principale.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="grid grid-cols-3 gap-4 mb-16"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              { value: '500M€', label: 'perdus en 2023', color: 'text-red-400', bg: 'bg-red-500/[0.06] border-red-500/10' },
              { value: '+47 %', label: 'de tentatives en 1 an', color: 'text-amber-400', bg: 'bg-amber-500/[0.06] border-amber-500/10' },
              { value: '65 ans+', label: 'principale cible des arnaques', color: 'text-orange-400', bg: 'bg-orange-500/[0.06] border-orange-500/10' },
            ].map(s => (
              <motion.div key={s.label} variants={cardReveal} className={`text-center rounded-2xl p-5 sm:p-8 border ${s.bg}`}>
                <p className={`text-2xl sm:text-4xl font-black tracking-tight ${s.color}`}>{s.value}</p>
                <p className="text-slate-400 text-xs sm:text-sm mt-2 leading-snug">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Feature cards */}
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              { Icon: Sparkles, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/15', title: 'Intelligence artificielle', desc: 'Analyse chaque signal : ton, urgence, liens, usurpation d\'identité.' },
              { Icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/15', title: 'Protection famille', desc: 'Protégez vos proches et recevez des alertes immédiates.' },
              { Icon: Lock, color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/15', title: 'Zéro donnée', desc: 'Vos contenus ne sont jamais stockés. Suppression immédiate.' },
              { Icon: Bolt, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/15', title: 'Résultat en 3 s', desc: 'Disponible 24h/24, 7j/7. Score précis 0–100.' },
            ].map(f => (
              <motion.div
                key={f.title}
                variants={cardReveal}
                whileHover={shouldReduce ? {} : { y: -6, transition: { duration: 0.2 } }}
              >
                <Card className="bg-white/[0.04] border-white/[0.07] hover:bg-white/[0.07] hover:border-white/[0.13] transition-colors duration-200 rounded-2xl group h-full">
                  <CardContent className="p-6">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 group-hover:rotate-3 transition-transform duration-200 ${f.bg} ${f.color}`}>
                      <f.Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-white font-bold text-[15px] mb-2">{f.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── How it works ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="comment-ca-marche" aria-labelledby="how-title">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.52 }}
          >
            <span className="section-badge mb-5">Fonctionnement</span>
            <h2 id="how-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">3 étapes, 3 secondes</h2>
            <p className="text-slate-400 max-w-md mx-auto leading-relaxed">Aucune installation. Aucune inscription pour tester. Résultat immédiat.</p>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-3 gap-5 relative"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <div className="hidden sm:block absolute top-9 left-1/3 right-1/3 h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" aria-hidden="true" />
            {[
              { step: '01', Icon: Doc, title: 'Collez le contenu', desc: 'SMS, email, lien ou texte. Copiez-collez le contenu suspect.' },
              { step: '02', Icon: Sparkles, title: 'L\'IA analyse', desc: 'Notre IA examine les signaux : urgence, liens suspects, usurpation, manipulation.' },
              { step: '03', Icon: Shield, title: 'Verdict immédiat', desc: 'Score 0–100, verdict clair, signaux détaillés et conseil personnalisé.' },
            ].map(item => (
              <motion.div
                key={item.step}
                variants={cardReveal}
                whileHover={shouldReduce ? {} : { y: -4, transition: { duration: 0.2 } }}
                className="relative bg-white/[0.06] border border-white/[0.12] rounded-2xl p-6 pt-9"
              >
                <div className="absolute -top-4 left-6">
                  <span className="bg-blue-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg shadow-blue-600/25">{item.step}</span>
                </div>
                <div className="w-12 h-12 rounded-xl border border-blue-500/15 bg-blue-500/[0.08] flex items-center justify-center mb-4 text-blue-400">
                  <item.Icon className="w-6 h-6" />
                </div>
                <h3 className="text-white font-bold text-base mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ──────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8 overflow-hidden" aria-labelledby="testimonials-title">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.52 }}
          >
            <span className="section-badge mb-5">Témoignages</span>
            <h2 id="testimonials-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">Ils nous font confiance</h2>
            <p className="text-slate-400 max-w-md mx-auto">Des milliers de familles protégées chaque jour.</p>
          </motion.div>

          <div ref={constraintsRef} className="overflow-hidden">
            <motion.div
              drag={shouldReduce ? false : 'x'}
              dragConstraints={constraintsRef}
              className="flex gap-5 cursor-grab active:cursor-grabbing pb-4"
              whileTap={{ cursor: 'grabbing' }}
            >
              {TESTIMONIALS.map((t, i) => (
                <motion.div
                  key={t.name}
                  className="flex-shrink-0 w-72 sm:w-80"
                  initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.52, delay: shouldReduce ? 0 : i * 0.1 }}
                  whileHover={shouldReduce ? {} : { y: -4 }}
                >
                  <Card className="bg-white/[0.04] border-white/[0.07] rounded-2xl h-full select-none">
                    <CardContent className="p-6">
                      <div className="flex gap-0.5 mb-4">
                        {Array.from({ length: t.rating }).map((_, j) => (
                          <svg key={j} className="w-4 h-4 text-amber-400 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                          </svg>
                        ))}
                      </div>
                      <p className="text-slate-300 text-sm leading-relaxed mb-4">"{t.quote}"</p>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-black text-white flex-shrink-0">
                          {t.name[0]}
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{t.name}</p>
                          <p className="text-slate-500 text-xs">{t.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Pricing ───────────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" id="pricing" aria-labelledby="pricing-title">
        <div className="max-w-5xl mx-auto">
          <motion.div
            className="text-center mb-12"
            initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.52 }}
          >
            <span className="section-badge mb-5">Tarifs</span>
            <h2 id="pricing-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">Simple et transparent</h2>
            <p className="text-slate-500 mb-8">Sans engagement · Résiliation en 1 clic</p>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-3 p-3 rounded-xl border border-white/[0.07] bg-white/[0.03]">
              <Label htmlFor="billing-switch" className={`text-sm font-semibold cursor-pointer transition-colors ${!billingAnnual ? 'text-white' : 'text-slate-500'}`}>
                Mensuel
              </Label>
              <Switch
                id="billing-switch"
                checked={billingAnnual}
                onCheckedChange={setBillingAnnual}
                className="data-[state=checked]:bg-blue-600"
                aria-label="Basculer vers la facturation annuelle"
              />
              <Label htmlFor="billing-switch" className={`text-sm font-semibold cursor-pointer transition-colors flex items-center gap-2 ${billingAnnual ? 'text-white' : 'text-slate-500'}`}>
                Annuel
                <Badge className="bg-green-500/15 text-green-400 text-[11px] font-black px-2 py-0.5 border border-green-500/20 hover:bg-green-500/15">−20 %</Badge>
              </Label>
            </div>
          </motion.div>

          <motion.div
            className="grid sm:grid-cols-3 gap-5 items-stretch"
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {PLANS.map(plan => {
              const price = (billingAnnual ? plan.annual : plan.monthly).toFixed(2).replace('.', ',')
              return (
                <motion.div
                  key={plan.name}
                  variants={cardReveal}
                  whileHover={shouldReduce ? {} : { y: plan.popular ? -8 : -6, transition: { duration: 0.2 } }}
                  className={`relative rounded-2xl flex flex-col transition-shadow duration-250 ${
                    plan.popular
                      ? 'p-7 border-2 border-blue-500/50 shadow-2xl shadow-blue-600/10 z-10 hover:shadow-blue-600/20'
                      : 'p-7 border border-white/[0.07] hover:border-white/[0.13] hover:shadow-xl'
                  }`}
                  style={{ background: plan.popular ? 'linear-gradient(160deg, #1e3a7a 0%, #1e2d6b 100%)' : 'rgba(255,255,255,0.025)' }}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-400 to-orange-400 text-black text-[11px] font-black px-4 py-1 rounded-full whitespace-nowrap animate-pulse-slow">
                      LE PLUS POPULAIRE
                    </div>
                  )}
                  <div className="mb-5">
                    <h3 className="text-white font-black text-xl">{plan.name}</h3>
                    <p className={`text-sm mt-1 ${plan.popular ? 'text-blue-200' : 'text-slate-500'}`}>{plan.desc}</p>
                  </div>
                  <div className="flex items-end gap-1 mb-7">
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={price}
                        initial={shouldReduce ? {} : { opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={shouldReduce ? {} : { opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="text-5xl font-black text-white tracking-tight tabular-nums"
                      >
                        {price}€
                      </motion.span>
                    </AnimatePresence>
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
                  <Button
                    asChild
                    className={`h-auto py-3.5 text-[15px] font-bold rounded-xl transition-all active:scale-[0.98] ${
                      plan.popular
                        ? 'bg-white text-blue-900 hover:bg-blue-50 shadow-lg'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/15'
                    }`}
                  >
                    <Link href="/signup">{plan.cta}</Link>
                  </Button>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────────────── */}
      <section className="py-24 px-5 sm:px-8" aria-labelledby="cta-title">
        <motion.div
          className="max-w-3xl mx-auto"
          initial={shouldReduce ? {} : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.52 }}
        >
          <div className="relative rounded-3xl p-10 sm:p-16 overflow-hidden text-center border border-blue-500/20"
            style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.7) 0%, rgba(49,46,129,0.5) 100%)' }}>
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl bg-indigo-600/15 pointer-events-none" aria-hidden="true" />
            <div className="relative">
              <motion.div
                className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-7 shadow-2xl shadow-blue-600/30"
                animate={shouldReduce ? {} : { y: [0, -6, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Shield className="w-8 h-8 text-white" />
              </motion.div>
              <h2 id="cta-title" className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-4">
                Vos proches méritent d'être protégés
              </h2>
              <p className="text-blue-100/80 mb-9 leading-relaxed max-w-md mx-auto">
                Analysez n'importe quel message suspect en 3 secondes. Gratuit pour commencer.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <motion.div whileHover={shouldReduce ? {} : { scale: 1.02, y: -2 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
                  <Button asChild className="bg-white text-blue-900 hover:bg-blue-50 font-black py-4 px-10 h-auto rounded-2xl shadow-2xl shadow-black/20">
                    <Link href="/signup" className="flex items-center gap-2">
                      Commencer gratuitement
                      <Arrow className="w-4 h-4" />
                    </Link>
                  </Button>
                </motion.div>
                <motion.div whileHover={shouldReduce ? {} : { scale: 1.02 }} whileTap={shouldReduce ? {} : { scale: 0.97 }}>
                  <Button variant="outline" asChild className="text-white font-bold py-4 px-10 h-auto rounded-2xl border-white/20 bg-transparent hover:bg-white/[0.08] hover:text-white hover:border-white/30">
                    <Link href="/login">J'ai déjà un compte</Link>
                  </Button>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.05] py-14 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 sm:col-span-1">
              <div className="mb-4">
                <Image src="/logo-surevia-blanc.png" alt="Surevia" width={400} height={113} className="h-8 w-auto" />
              </div>
              <p className="text-slate-600 text-sm leading-relaxed max-w-[200px]">
                Protection anti-arnaque par IA pour vous et toute votre famille.
              </p>
            </div>
            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Produit</h3>
              <ul className="space-y-3">
                {[['#comment-ca-marche', 'Fonctionnement'], ['#pricing', 'Tarifs'], ['/signup', 'Créer un compte'], ['/login', 'Se connecter']].map(([href, label]) => (
                  <li key={href}><a href={href} className="text-slate-600 hover:text-slate-300 text-sm transition-colors">{label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Légal</h3>
              <ul className="space-y-3">
                {[['/confidentialite', 'Confidentialité'], ['/cgu', 'CGU'], ['/mentions-legales', 'Mentions légales'], ['/contact', 'Contact']].map(([href, label]) => (
                  <li key={label}><a href={href} className="text-slate-600 hover:text-slate-300 text-sm transition-colors">{label}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4">Sécurité</h3>
              <ul className="space-y-3 text-sm text-slate-600">
                {[{ Icon: Lock, color: 'text-green-500', label: 'HTTPS chiffré' }, { Icon: Shield, color: 'text-blue-500', label: 'Données en Europe' }, { Icon: Check, color: 'text-purple-500', label: 'RGPD conforme' }].map(({ Icon, color, label }) => (
                  <li key={label} className="flex items-center gap-2"><Icon className={`w-3.5 h-3.5 ${color} flex-shrink-0`} />{label}</li>
                ))}
              </ul>
            </div>
          </div>
          <Separator className="bg-white/[0.04] mb-8" />
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-slate-700 text-sm">© {new Date().getFullYear()} Surevia · Tous droits réservés</p>
            <p className="text-slate-700 text-xs">Hébergé en Europe · Conforme RGPD</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
