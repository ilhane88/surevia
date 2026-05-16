'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createBrowserClient } from '@/lib/supabase'
import { Suspense } from 'react'
import clsx from 'clsx'

type SettingsTab = 'profile' | 'security' | 'notifications' | 'billing' | 'danger'

const PLAN_STYLES: Record<string, string> = {
  free:         'text-slate-600 bg-slate-100 border-slate-200',
  solo:         'text-blue-600 bg-blue-50 border-blue-200',
  famille:      'text-purple-600 bg-purple-50 border-purple-200',
  famille_plus: 'text-amber-600 bg-amber-50 border-amber-200',
}
const PLAN_LABELS: Record<string, string> = { free: 'Gratuit', solo: 'Solo', famille: 'Famille', famille_plus: 'Famille+' }
const PLAN_PRICES: Record<string, string> = { free: 'Gratuit', solo: '4,99 €/mois', famille: '9,99 €/mois', famille_plus: '14,99 €/mois' }

const Spinner = ({ className }: { className?: string }) => (
  <svg className={clsx('animate-spin', className)} fill="none" viewBox="0 0 24 24" aria-hidden="true">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
)

function Toast({ message, type, onDismiss }: { message: string; type: 'success' | 'error'; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000)
    return () => clearTimeout(t)
  }, [onDismiss])
  return (
    <div
      role="status"
      aria-live="polite"
      className={clsx(
        'fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-xl shadow-lg border text-sm font-semibold animate-slide-up',
        type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
      )}
    >
      <svg className={clsx('w-4 h-4 flex-shrink-0', type === 'success' ? 'text-green-600' : 'text-red-600')} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        {type === 'success'
          ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
        }
      </svg>
      {message}
      <button onClick={onDismiss} className="ml-1 opacity-60 hover:opacity-100 transition-opacity" aria-label="Fermer">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
      </button>
    </div>
  )
}

function ToggleSwitch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 flex-shrink-0',
        checked ? 'bg-blue-600' : 'bg-slate-200'
      )}
    >
      <span
        className={clsx(
          'inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-6' : 'translate-x-1'
        )}
      />
    </button>
  )
}

function SettingsContent() {
  const router       = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    (searchParams.get('tab') as SettingsTab) || 'profile'
  )
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // Profile state
  const [fullName, setFullName] = useState('')
  const [email, setEmail]       = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  // Security state
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd, setNewPwd]         = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')
  const [savingPwd, setSavingPwd]   = useState(false)
  const [showCurrentPwd, setShowCurrentPwd] = useState(false)
  const [showNewPwd, setShowNewPwd]         = useState(false)

  // Notifications state
  const [notifs, setNotifs] = useState({
    email_alerts: true,
    scam_detected: true,
    weekly_report: false,
    product_updates: false,
  })

  // Billing state
  const [plan, setPlan]   = useState('free')
  const [endDate, setEndDate] = useState<string | null>(null)
  const [portalLoading, setPortalLoading] = useState(false)

  // Danger Zone state
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteInput, setDeleteInput]         = useState('')
  const [deletePassword, setDeletePassword]   = useState('')
  const [deleting, setDeleting]               = useState(false)

  const supabase = createBrowserClient()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) { router.push('/login'); return }
      setEmail(user.email || '')
      const { data: profile } = await supabase.from('profiles').select('full_name, plan, subscription_end_date').eq('id', user.id).single()
      setFullName(profile?.full_name || '')
      setPlan(profile?.plan || 'free')
      setEndDate(profile?.subscription_end_date || null)
    })
  }, [])

  const showToast = (message: string, type: 'success' | 'error') => setToast({ message, type })

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { error } = await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', user.id)
      if (error) showToast('Impossible de sauvegarder. Réessayez.', 'error')
      else { showToast('Profil mis à jour avec succès.', 'success'); router.refresh() }
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (newPwd !== confirmPwd) { showToast('Les mots de passe ne correspondent pas.', 'error'); return }
    if (newPwd.length < 8) { showToast('Le mot de passe doit contenir au moins 8 caractères.', 'error'); return }
    setSavingPwd(true)
    try {
      // Vérifier le mot de passe actuel via re-authentification
      const { error: verifyError } = await supabase.auth.signInWithPassword({ email, password: currentPwd })
      if (verifyError) { showToast('Mot de passe actuel incorrect.', 'error'); return }
      const { error } = await supabase.auth.updateUser({ password: newPwd })
      if (error) showToast(`Erreur : ${error.message}`, 'error')
      else { showToast('Mot de passe mis à jour.', 'success'); setCurrentPwd(''); setNewPwd(''); setConfirmPwd('') }
    } finally {
      setSavingPwd(false)
    }
  }

  async function handleDeleteAccount() {
    if (deleteInput !== 'DELETE' || !deletePassword) return
    setDeleting(true)
    try {
      const res = await fetch('/api/delete-account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: deletePassword }),
      })
      if (res.ok) {
        await supabase.auth.signOut()
        router.push('/')
      } else {
        const data = await res.json().catch(() => ({}))
        showToast(data.error ?? 'Impossible de supprimer le compte. Contactez le support.', 'error')
      }
    } catch {
      showToast('Contactez support@surevia.fr pour supprimer votre compte.', 'error')
    } finally {
      setDeleting(false)
      setShowDeleteModal(false)
      setDeletePassword('')
    }
  }

  async function handleManageSubscription() {
    setPortalLoading(true)
    try {
      const res = await fetch('/api/portal', { method: 'POST' })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else showToast('Impossible d\'accéder au portail. Réessayez.', 'error')
    } catch {
      showToast('Erreur lors de l\'accès au portail.', 'error')
    } finally {
      setPortalLoading(false)
    }
  }

  async function handleSubscribe(planName: string) {
    try {
      const res = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan: planName }) })
      const data = await res.json()
      if (data.url) window.location.href = data.url
    } catch { showToast('Erreur lors de la redirection vers le paiement.', 'error') }
  }

  const TABS: { id: SettingsTab; label: string; icon: string }[] = [
    { id: 'profile',       label: 'Profil',         icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z' },
    { id: 'security',      label: 'Sécurité',       icon: 'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z' },
    { id: 'notifications', label: 'Notifications',  icon: 'M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0' },
    { id: 'billing',       label: 'Abonnement',     icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z' },
    { id: 'danger',        label: 'Zone de danger', icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z' },
  ]

  return (
    <div className="p-4 sm:p-6 xl:p-8">
      <div className="max-w-3xl">

        {/* Tab nav */}
        <div className="flex gap-1 overflow-x-auto bg-slate-100 rounded-xl p-1 mb-7 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={clsx(
                'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-150 flex-shrink-0',
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-500 hover:text-slate-900',
                tab.id === 'danger' && activeTab !== 'danger' ? 'hover:text-red-600' : ''
              )}
            >
              <svg className={clsx('w-4 h-4 hidden sm:block', tab.id === 'danger' ? 'text-red-500' : 'text-slate-400')} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ─── PROFILE ─── */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="font-bold text-slate-900 text-base mb-5">Informations personnelles</h2>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Avatar placeholder */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow-md">
                    {fullName ? fullName.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full border border-slate-200 shadow-sm flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors">
                    <svg className="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">{fullName || 'Votre nom'}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{email}</p>
                </div>
              </div>

              <div>
                <label htmlFor="full-name" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Prénom et nom <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all hover:border-slate-300"
                />
              </div>

              <div>
                <label htmlFor="email-display" className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Adresse email
                </label>
                <input
                  id="email-display"
                  type="email"
                  value={email}
                  readOnly
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-500 text-[15px] cursor-default"
                />
                <p className="text-xs text-slate-400 mt-1.5">L'adresse email ne peut pas être modifiée ici.</p>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/15 active:scale-[0.97]"
              >
                {savingProfile ? <><Spinner className="w-4 h-4" /> Sauvegarde…</> : 'Enregistrer les modifications'}
              </button>
            </form>
          </div>
        )}

        {/* ─── SECURITY ─── */}
        {activeTab === 'security' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="font-bold text-slate-900 text-base mb-5">Changer le mot de passe</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                {[
                  { id: 'current-pwd', label: 'Mot de passe actuel', value: currentPwd, setter: setCurrentPwd, show: showCurrentPwd, toggle: setShowCurrentPwd, autoComplete: 'current-password' },
                  { id: 'new-pwd', label: 'Nouveau mot de passe', value: newPwd, setter: setNewPwd, show: showNewPwd, toggle: setShowNewPwd, autoComplete: 'new-password' },
                  { id: 'confirm-pwd', label: 'Confirmer le nouveau mot de passe', value: confirmPwd, setter: setConfirmPwd, show: false, toggle: null, autoComplete: 'new-password' },
                ].map((field) => (
                  <div key={field.id}>
                    <label htmlFor={field.id} className="block text-sm font-semibold text-slate-700 mb-1.5">
                      {field.label} <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id={field.id}
                        type={field.toggle ? (field.show ? 'text' : 'password') : 'password'}
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        required
                        autoComplete={field.autoComplete}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 pr-11 text-slate-900 text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-all hover:border-slate-300"
                      />
                      {field.toggle && (
                        <button type="button" onClick={() => field.toggle(!field.show)} aria-label={field.show ? 'Masquer' : 'Afficher'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-colors">
                          {field.show ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button type="submit" disabled={savingPwd || !currentPwd || !newPwd || !confirmPwd}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/15 active:scale-[0.97]">
                  {savingPwd ? <><Spinner className="w-4 h-4" /> Modification…</> : 'Modifier le mot de passe'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="font-bold text-slate-900 text-base mb-2">Double authentification (2FA)</h2>
              <p className="text-slate-500 text-sm mb-4">Ajoutez une couche de sécurité supplémentaire à votre compte.</p>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-200 px-2 py-1 rounded-md">Bientôt disponible</span>
                <p className="text-slate-500 text-sm">La 2FA par application d'authentification sera disponible prochainement.</p>
              </div>
            </div>
          </div>
        )}

        {/* ─── NOTIFICATIONS ─── */}
        {activeTab === 'notifications' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h2 className="font-bold text-slate-900 text-base mb-5">Préférences de notifications</h2>
            <div className="space-y-4">
              {[
                { key: 'email_alerts', label: 'Alertes email', desc: 'Recevez des emails pour les actions importantes sur votre compte' },
                { key: 'scam_detected', label: 'Arnaque détectée', desc: 'Notification immédiate quand une arnaque visant votre famille est détectée' },
                { key: 'weekly_report', label: 'Rapport hebdomadaire', desc: 'Résumé de vos analyses de la semaine par email' },
                { key: 'product_updates', label: 'Mises à jour produit', desc: 'Nouveautés et améliorations de Surevia' },
              ].map((notif) => (
                <div key={notif.key} className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{notif.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{notif.desc}</p>
                  </div>
                  <ToggleSwitch
                    checked={notifs[notif.key as keyof typeof notifs]}
                    onChange={(v) => setNotifs((n) => ({ ...n, [notif.key]: v }))}
                    label={notif.label}
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => showToast('Préférences sauvegardées.', 'success')}
              className="mt-5 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all text-sm shadow-md shadow-blue-600/15 active:scale-[0.97]"
            >
              Enregistrer
            </button>
          </div>
        )}

        {/* ─── BILLING ─── */}
        {activeTab === 'billing' && (
          <div className="space-y-5">
            {/* Current plan */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Plan actuel</p>
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl font-extrabold text-slate-900">{PLAN_LABELS[plan] ?? plan}</span>
                    <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-full border', PLAN_STYLES[plan] ?? PLAN_STYLES.free)}>Actif</span>
                  </div>
                  <p className="text-slate-400 text-sm mt-1">{PLAN_PRICES[plan] ?? ''}</p>
                </div>
                {plan !== 'free' && endDate && (
                  <div className="text-right">
                    <p className="text-slate-400 text-xs font-semibold mb-1">Prochain renouvellement</p>
                    <p className="text-slate-900 font-bold text-sm">
                      {new Date(endDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                )}
              </div>
              {plan === 'free' ? (
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700 flex items-center gap-3">
                  <svg className="w-4 h-4 flex-shrink-0 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                  </svg>
                  Passez au plan Solo pour des analyses illimitées, ou Famille pour protéger vos proches.
                </div>
              ) : (
                <button
                  onClick={handleManageSubscription}
                  disabled={portalLoading}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {portalLoading ? (
                    <><Spinner className="w-4 h-4" /> Chargement…</>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                      </svg>
                      Gérer mon abonnement
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Upgrade plans */}
            {(() => {
              const PLAN_ORDER = ['free', 'solo', 'famille', 'famille_plus']
              const ALL_PLANS = [
                { name: 'Solo',     price: '4,99',  features: ['Analyses illimitées', 'Historique 30 jours', 'Score détaillé'], plan: 'solo' },
                { name: 'Famille',  price: '9,99',  features: ['Tout Solo inclus', '5 proches protégés', 'Alertes famille'],   plan: 'famille' },
                { name: 'Famille+', price: '14,99', features: ['Tout Famille inclus', '10 proches protégés', 'Alertes email prioritaires'],   plan: 'famille_plus' },
              ]
              const currentIdx  = PLAN_ORDER.indexOf(plan)
              const visiblePlans = plan === 'free'
                ? ALL_PLANS.map((p, i) => ({ ...p, badge: p.plan === 'famille' ? 'POPULAIRE' : null, highlight: p.plan === 'famille' }))
                : ALL_PLANS
                    .filter((p) => PLAN_ORDER.indexOf(p.plan) > currentIdx)
                    .map((p, i, arr) => ({ ...p, badge: i === arr.length - 1 ? 'PREMIUM' : null, highlight: i === arr.length - 1 }))

              if (visiblePlans.length === 0) return null

              return (
                <div>
                  <p className="font-bold text-slate-900 text-sm mb-4">
                    {plan === 'free' ? 'Choisir un plan' : 'Passer à un plan supérieur'}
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
                          <span className={clsx('text-2xl font-extrabold tracking-tight', opt.highlight ? 'text-white' : 'text-slate-900')}>{opt.price}€</span>
                          <span className={clsx('text-sm pb-0.5', opt.highlight ? 'text-blue-100' : 'text-slate-400')}>/mois</span>
                        </div>
                        <ul className="space-y-2 flex-1 mb-4">
                          {opt.features.map((f) => (
                            <li key={f} className="flex items-center gap-2 text-sm">
                              <div className={clsx('w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0', opt.highlight ? 'bg-blue-500/40' : 'bg-blue-50')}>
                                <svg className={clsx('w-2.5 h-2.5', opt.highlight ? 'text-white' : 'text-blue-600')} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                              </div>
                              <span className={opt.highlight ? 'text-white' : 'text-slate-600'}>{f}</span>
                            </li>
                          ))}
                        </ul>
                        <button onClick={() => handleSubscribe(opt.plan)}
                          className={clsx('w-full py-2.5 rounded-xl text-sm font-bold transition-all active:scale-[0.97]',
                            opt.highlight ? 'bg-white text-blue-700 hover:bg-blue-50 shadow-md' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-600/20')}>
                          {plan === 'free' ? 'Souscrire' : 'Passer à ce plan'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* ─── DANGER ZONE ─── */}
        {activeTab === 'danger' && (
          <div className="bg-white rounded-2xl border-2 border-red-200 shadow-sm p-6">
            <div className="flex items-start gap-3 mb-5">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base">Zone de danger</h2>
                <p className="text-slate-500 text-sm mt-0.5">Ces actions sont irréversibles. Procédez avec précaution.</p>
              </div>
            </div>

            <div className="border border-red-200 bg-red-50 rounded-xl p-5">
              <h3 className="font-bold text-red-900 text-sm mb-1.5">Supprimer mon compte</h3>
              <p className="text-red-700 text-sm leading-relaxed mb-4">
                Cette action supprimera définitivement votre compte, toutes vos analyses et vos données personnelles. Cette action est irréversible.
              </p>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-5 rounded-xl transition-all text-sm active:scale-[0.97] shadow-md shadow-red-600/20"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer mon compte
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Delete confirmation modal ── */}
      {showDeleteModal && (
        <div role="dialog" aria-modal="true" aria-labelledby="delete-modal-title" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)} aria-hidden="true" />
          <div className="relative bg-white border border-red-200 rounded-2xl p-7 w-full max-w-md shadow-2xl">
            <div className="flex items-start gap-3 mb-5">
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                </svg>
              </div>
              <div>
                <h3 id="delete-modal-title" className="font-bold text-slate-900 text-lg">Supprimer le compte</h3>
                <p className="text-slate-500 text-sm mt-0.5">Cette action est permanente et irréversible.</p>
              </div>
            </div>
            <p className="text-slate-700 text-sm leading-relaxed mb-5">
              Tapez <span className="font-bold text-red-600 font-mono bg-red-50 px-1.5 py-0.5 rounded">DELETE</span> et confirmez votre mot de passe pour supprimer votre compte.
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="Tapez DELETE pour confirmer"
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-[15px] mb-3 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400 transition-all"
              autoComplete="off"
            />
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Votre mot de passe"
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-[15px] mb-4 focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-400 transition-all"
              autoComplete="current-password"
            />
            <div className="flex gap-3">
              <button onClick={() => { setShowDeleteModal(false); setDeleteInput(''); setDeletePassword('') }}
                className="flex-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 font-semibold py-3 rounded-xl transition-all text-sm">
                Annuler
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteInput !== 'DELETE' || !deletePassword || deleting}
                className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2 shadow-md shadow-red-600/20 active:scale-[0.97]"
              >
                {deleting ? <><Spinner className="w-4 h-4" /> Suppression…</> : 'Supprimer définitivement'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="p-8 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
      </div>
    }>
      <SettingsContent />
    </Suspense>
  )
}
