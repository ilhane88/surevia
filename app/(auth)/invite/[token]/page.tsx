'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface InviteData {
  valid: boolean
  email?: string
  ownerName?: string
  error?: string
}

const Spinner = () => (
  <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
)

export default function InvitePage() {
  const { token } = useParams<{ token: string }>()
  const router = useRouter()
  const [data, setData] = useState<InviteData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/invite?token=${encodeURIComponent(token)}`)
      .then(r => r.json())
      .then(setData)
      .catch(() => setData({ valid: false, error: 'Impossible de valider l\'invitation.' }))
      .finally(() => setLoading(false))
  }, [token])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d17] flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!data?.valid) {
    return (
      <div className="min-h-screen bg-[#080d17] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Invitation invalide</h1>
          <p className="text-slate-500 text-sm mb-6">{data?.error ?? 'Ce lien n\'est plus valide ou a déjà été utilisé.'}</p>
          <Link href="/signup" className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl text-sm transition-all text-center">
            Créer un compte gratuitement
          </Link>
        </div>
      </div>
    )
  }

  function handleNewAccount() {
    const params = new URLSearchParams({ invite: token, email: data!.email! })
    router.push(`/signup?${params.toString()}`)
  }

  function handleExistingAccount() {
    const params = new URLSearchParams({ invite: token, email: data!.email! })
    router.push(`/login?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-[#080d17] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 border border-slate-200/80 p-8">

          {/* Header */}
          <div className="text-center mb-7">
            <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-600/20">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Vous êtes invité !</h1>
            <p className="text-slate-500 mt-1.5 text-sm leading-relaxed">
              <span className="font-semibold text-slate-700">{data.ownerName}</span> vous invite à rejoindre sa famille sur Surevia pour vous protéger ensemble des arnaques.
            </p>
          </div>

          {/* Avantages */}
          <div className="bg-blue-50 border border-blue-200/80 rounded-xl p-4 mb-6 space-y-2.5">
            {[
              'Analysez les messages suspects depuis votre téléphone',
              'Votre proche est alerté si quelque chose est dangereux',
              'Compte gratuit, couvert par leur abonnement',
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5">
                <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-blue-800 text-sm">{item}</span>
              </div>
            ))}
          </div>

          {/* Email affiché */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-slate-500 mb-1.5">Invitation envoyée à :</p>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 text-sm font-medium">
              {data.email}
            </div>
          </div>

          {/* CTA principal */}
          <button
            onClick={handleNewAccount}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md shadow-blue-600/20 text-sm active:scale-[0.98] mb-3"
          >
            Créer mon compte et rejoindre →
          </button>

          {/* CTA secondaire */}
          <button
            onClick={handleExistingAccount}
            className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold py-3.5 px-6 rounded-xl transition-all text-sm active:scale-[0.98]"
          >
            J'ai déjà un compte — me connecter
          </button>

          <p className="text-center text-xs text-slate-400 mt-4">
            Ce lien est valable 7 jours.
          </p>
        </div>
      </div>
    </div>
  )
}
