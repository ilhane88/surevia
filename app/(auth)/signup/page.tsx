'use client'

import { useRef, useState, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { createBrowserClient } from '@/lib/supabase'

export default function SignupPage() {
  return (
    <Suspense fallback={
      <div className="w-full max-w-md flex items-center justify-center py-20">
        <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    }>
      <SignupForm />
    </Suspense>
  )
}

function SignupForm() {
  const loadedAt     = useRef(Date.now())
  const searchParams = useSearchParams()
  const shouldReduce = useReducedMotion()
  const inviteToken  = searchParams.get('invite')
  const inviteEmail  = searchParams.get('email')
  const isInvite     = Boolean(inviteToken && inviteEmail)

  const [fullName, setFullName]   = useState('')
  const [email, setEmail]         = useState(inviteEmail ?? '')
  const [password, setPassword]   = useState('')
  const [honeypot, setHoneypot]   = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [success, setSuccess]     = useState(false)

  useEffect(() => {
    if (inviteEmail) setEmail(inviteEmail)
  }, [inviteEmail])

  const passwordStrength = getPasswordStrength(password)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(null)
    setLoading(true)

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email:        email.trim(),
          password,
          fullName:     fullName.trim(),
          invite_token: inviteToken ?? undefined,
          _hp: honeypot,
          _t:  loadedAt.current,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Erreur lors de la création du compte.')
        return
      }

      setSuccess(true)
    } catch {
      setError('Connexion impossible. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogleSignup() {
    setGoogleLoading(true)
    try {
      const supabase = createBrowserClient()
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback?next=/dashboard` },
      })
    } catch {
      setError('Connexion Google impossible.')
      setGoogleLoading(false)
    }
  }

  const cardVariants = {
    hidden:  { opacity: 0, y: shouldReduce ? 0 : 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } },
  }

  // ── Success screen ───────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, scale: shouldReduce ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-200/80 p-10 text-center">
            <motion.div
              className="w-16 h-16 bg-green-50 border-2 border-green-200 rounded-full flex items-center justify-center mx-auto mb-5"
              initial={{ scale: shouldReduce ? 1 : 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', bounce: 0.45 }}
            >
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </motion.div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Vérifiez votre email !</h2>
            <p className="text-slate-500 text-sm leading-relaxed mb-5">
              Un lien de confirmation a été envoyé à{' '}
              <span className="text-blue-600 font-semibold">{email}</span>.
              Cliquez dessus pour activer votre compte.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 mb-5 text-left">
              <p className="text-blue-700 text-xs leading-relaxed">
                Vous n'avez pas reçu l'email ? Vérifiez votre dossier spam ou{' '}
                <button onClick={() => setSuccess(false)} className="underline underline-offset-2 font-semibold hover:text-blue-800">
                  réessayez
                </button>.
              </p>
            </div>
            <Link
              href="/login"
              className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all text-sm text-center shadow-md shadow-blue-600/20 active:scale-[0.98]"
            >
              Aller à la connexion
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  // ── Form ────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full max-w-md">
      <motion.div variants={cardVariants} initial="hidden" animate="visible">
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-200/80 p-8">

          {/* Header */}
          <div className="text-center mb-7">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Créer votre compte</h1>
            <p className="text-slate-500 mt-1 text-sm">Commencez à protéger vos proches gratuitement</p>
          </div>

          {/* Google */}
          <motion.button
            type="button"
            onClick={handleGoogleSignup}
            disabled={googleLoading || loading}
            whileHover={shouldReduce ? {} : { scale: 1.01 }}
            whileTap={shouldReduce ? {} : { scale: 0.98 }}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold py-3 px-4 rounded-xl transition-colors duration-150 text-sm shadow-sm disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 mb-5"
          >
            {googleLoading ? (
              <svg className="w-4 h-4 animate-spin text-slate-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : (
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            )}
            Continuer avec Google
          </motion.button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-slate-400 font-medium">ou avec votre email</span>
            </div>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">

            {/* Honeypot anti-bot */}
            <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}>
              <input
                name="website"
                type="text"
                tabIndex={-1}
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                autoComplete="off"
              />
            </div>

            {/* Full name */}
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Prénom et nom <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Marie Dupont"
                required
                autoComplete="name"
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200 hover:border-slate-300"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Adresse email <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { if (!isInvite) setEmail(e.target.value) }}
                placeholder="vous@exemple.fr"
                required
                readOnly={isInvite}
                autoComplete="email"
                className={`w-full border rounded-xl px-4 py-3 text-slate-900 placeholder-slate-400 text-[15px] focus:outline-none transition-all duration-200 ${
                  isInvite
                    ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-white border-slate-200 hover:border-slate-300 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400'
                }`}
              />
              {isInvite && (
                <p className="text-xs text-slate-400 mt-1">Email pré-rempli depuis votre invitation.</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Mot de passe <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Au moins 8 caractères"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 pr-11 text-slate-900 placeholder-slate-400 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all duration-200 hover:border-slate-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-50"
                >
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Password strength */}
              {password && (
                <div className="mt-2.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div key={level} className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        passwordStrength.score >= level
                          ? passwordStrength.score <= 1 ? 'bg-red-500'
                          : passwordStrength.score <= 2 ? 'bg-amber-500'
                          : passwordStrength.score <= 3 ? 'bg-blue-500'
                          : 'bg-green-500'
                          : 'bg-slate-200'
                      }`} />
                    ))}
                  </div>
                  <p className={`text-xs mt-1.5 font-medium ${
                    passwordStrength.score <= 1 ? 'text-red-600' :
                    passwordStrength.score <= 2 ? 'text-amber-600' :
                    passwordStrength.score <= 3 ? 'text-blue-600' : 'text-green-600'
                  }`}>
                    {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            {/* Error — shake on mount */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key={error}
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-3.5"
                  initial={{ opacity: 0 }}
                  animate={shouldReduce
                    ? { opacity: 1, x: 0 }
                    : { opacity: 1, x: [0, -6, 6, -5, 5, -3, 3, 0] }
                  }
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.4 }}
                >
                  <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <p className="text-red-700 text-sm">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Terms */}
            <p className="text-xs text-slate-400 text-center leading-relaxed">
              En créant un compte, vous acceptez nos{' '}
              <a href="/cgu" className="text-blue-600 hover:text-blue-700 font-medium">CGU</a>
              {' '}et notre{' '}
              <a href="/confidentialite" className="text-blue-600 hover:text-blue-700 font-medium">politique de confidentialité</a>.
            </p>

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileHover={shouldReduce ? {} : { scale: 1.01 }}
              whileTap={shouldReduce ? {} : { scale: 0.97 }}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3.5 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2.5 shadow-md shadow-blue-600/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              <AnimatePresence mode="wait" initial={false}>
                {loading ? (
                  <motion.span
                    key="loading"
                    className="flex items-center gap-2.5"
                    initial={{ opacity: 0, y: shouldReduce ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduce ? 0 : -6 }}
                    transition={{ duration: 0.15 }}
                  >
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Création du compte…
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, y: shouldReduce ? 0 : 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: shouldReduce ? 0 : -6 }}
                    transition={{ duration: 0.15 }}
                  >
                    Créer mon compte gratuit
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-slate-400 font-medium">Déjà un compte ?</span>
            </div>
          </div>

          <Link
            href="/login"
            className="block w-full text-center bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 font-semibold py-3 px-6 rounded-xl transition-all duration-150 text-sm"
          >
            Se connecter
          </Link>
        </div>
      </motion.div>

      {/* Free plan features */}
      <motion.div
        className="mt-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
      >
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Inclus gratuitement</p>
        <ul className="space-y-2">
          {['Analyses gratuites sans inscription', 'Verdict IA instantané', 'Score de risque détaillé'].map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-slate-600">
              <div className="w-4 h-4 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-2.5 h-2.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              {f}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  )
}

function getPasswordStrength(password: string): { score: number; label: string } {
  if (!password) return { score: 0, label: '' }
  let score = 0
  if (password.length >= 8)  score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score++
  const labels = ['', 'Très faible', 'Faible', 'Bon', 'Excellent']
  return { score, label: labels[score] }
}
