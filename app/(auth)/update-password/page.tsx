'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase'

function UpdatePasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fromInvite = searchParams.get('from') === 'invite'

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  // Supabase injecte la session via le hash de l'URL après le clic sur le lien email
  useEffect(() => {
    const supabase = createBrowserClient()
    supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true)
      }
    })
    // Si l'utilisateur arrive ici sans token valide, on le redirige
    const timeout = setTimeout(() => {
      supabase.auth.getSession().then(({ data }) => {
        if (!data.session) router.replace('/reset-password')
      })
    }, 2000)
    return () => clearTimeout(timeout)
  }, [router])

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(null)

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setLoading(true)
    try {
      const supabase = createBrowserClient()
      const { error: updateError } = await supabase.auth.updateUser({ password })

      if (updateError) {
        setError('Erreur lors de la mise à jour. Le lien a peut-être expiré.')
        return
      }

      if (fromInvite) {
        router.push('/dashboard')
      } else {
        await supabase.auth.signOut()
        router.push('/login?reset=success')
      }
    } catch {
      setError('Connexion impossible. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = getPasswordStrength(password)

  return (
    <div className="w-full max-w-md">
      <div className="bg-white/[0.04] backdrop-blur-2xl border border-white/[0.10] rounded-3xl p-8 shadow-2xl shadow-black/30 ring-1 ring-white/[0.04]">

        <div className="text-center mb-8">
          <div className="relative w-14 h-14 mx-auto mb-5">
            <div className="absolute inset-0 bg-blue-600/25 rounded-2xl blur-xl" aria-hidden="true" />
            <div className="relative w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/40">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            {fromInvite ? 'Bienvenue sur Surevia !' : 'Nouveau mot de passe'}
          </h1>
          <p className="text-slate-400 mt-1.5 text-[14px]">
            {fromInvite ? 'Choisissez un mot de passe pour accéder à votre compte' : 'Choisissez un mot de passe sécurisé'}
          </p>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-slate-300 mb-2">
              Nouveau mot de passe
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
                className="w-full bg-white/[0.06] border border-white/[0.10] rounded-xl px-4 py-3.5 pr-12 text-white placeholder-slate-500 text-[15px] hover:border-white/[0.18] hover:bg-white/[0.09] focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/40 focus:bg-white/[0.08] transition-all duration-200"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors duration-150 p-1 rounded-lg hover:bg-white/[0.06]"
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

            {password && (
              <div className="mt-2.5">
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                        passwordStrength.score >= level
                          ? passwordStrength.score <= 1 ? 'bg-red-500'
                          : passwordStrength.score <= 2 ? 'bg-amber-500'
                          : passwordStrength.score <= 3 ? 'bg-blue-500'
                          : 'bg-green-500'
                          : 'bg-white/[0.08]'
                      }`}
                    />
                  ))}
                </div>
                <p className={`text-xs mt-1.5 font-medium ${
                  passwordStrength.score <= 1 ? 'text-red-400' :
                  passwordStrength.score <= 2 ? 'text-amber-400' :
                  passwordStrength.score <= 3 ? 'text-blue-400' : 'text-green-400'
                }`}>
                  {passwordStrength.label}
                </p>
              </div>
            )}
          </div>

          {/* Confirm */}
          <div>
            <label htmlFor="confirm" className="block text-sm font-semibold text-slate-300 mb-2">
              Confirmer le mot de passe
            </label>
            <input
              id="confirm"
              type={showPassword ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Répétez le mot de passe"
              required
              autoComplete="new-password"
              className={`w-full bg-white/[0.06] border rounded-xl px-4 py-3.5 text-white placeholder-slate-500 text-[15px] focus:outline-none focus:ring-2 focus:bg-white/[0.08] transition-all duration-200 ${
                confirm && password !== confirm
                  ? 'border-red-500/40 focus:ring-red-500/30'
                  : 'border-white/[0.10] hover:border-white/[0.18] hover:bg-white/[0.09] focus:ring-blue-500/50 focus:border-blue-500/40'
              }`}
            />
            {confirm && password !== confirm && (
              <p className="text-red-400 text-xs mt-1.5 font-medium">Les mots de passe ne correspondent pas</p>
            )}
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-3 bg-red-500/[0.10] border border-red-500/[0.20] rounded-xl p-4">
              <svg className="w-[18px] h-[18px] text-red-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <p className="text-red-300 text-sm leading-relaxed">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !password || !confirm || password !== confirm}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2.5 shadow-lg shadow-blue-600/25 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
          >
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Mise à jour…
              </>
            ) : fromInvite ? (
              'Accéder à mon compte →'
            ) : (
              'Mettre à jour le mot de passe'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default function UpdatePasswordPage() {
  return (
    <Suspense>
      <UpdatePasswordForm />
    </Suspense>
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
