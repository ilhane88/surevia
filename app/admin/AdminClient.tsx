'use client'

import { useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'

type Tab = 'overview' | 'users' | 'analyses'

interface Stats {
  totalUsers: number
  totalAnalyses: number
  totalAlerts: number
  mrr: number
  plans: { free: number; solo: number; famille: number; famille_plus: number }
  verdictStats: { ARNAQUE: number; SUSPECT: number; LÉGITIME: number }
}

interface User {
  id: string
  email: string
  full_name: string | null
  plan: string
  subscription_status: string
  analyses_count: number
  created_at: string
  stripe_customer_id: string | null
}

interface Analysis {
  id: string
  user_id: string | null
  content_type: string
  score: number
  verdict: string
  created_at: string
}

interface Props {
  stats: Stats
  users: User[]
  analyses: Analysis[]
}

const planColors: Record<string, string> = {
  free: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
  solo: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  famille: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  famille_plus: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
}

const planLabels: Record<string, string> = {
  free: 'Gratuit',
  solo: 'Solo',
  famille: 'Famille',
  famille_plus: 'Famille+',
}

export default function AdminClient({ stats, users, analyses }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [userSearch, setUserSearch] = useState('')

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    (u.full_name || '').toLowerCase().includes(userSearch.toLowerCase())
  )

  const paying = stats.plans.solo + stats.plans.famille + stats.plans.famille_plus
  const conversionRate = stats.totalUsers > 0 ? ((paying / stats.totalUsers) * 100).toFixed(1) : '0'

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* ===== TOPBAR ===== */}
      <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <span className="font-bold text-lg">Surevia</span>
            <span className="text-xs font-semibold px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/20 rounded-full">
              ADMIN
            </span>
          </div>
          <Link
            href="/dashboard"
            className="text-slate-400 hover:text-white text-sm transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Mon compte
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Tableau de bord admin</h1>
          <p className="text-slate-400 text-sm mt-1">Vue d'ensemble de Surevia</p>
        </div>

        {/* ===== KPI CARDS ===== */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: 'Utilisateurs',
              value: stats.totalUsers,
              icon: '👥',
              color: 'text-blue-400',
              sub: `${paying} payants`,
            },
            {
              label: 'MRR estimé',
              value: `${stats.mrr.toFixed(0)} €`,
              icon: '💶',
              color: 'text-green-400',
              sub: `${conversionRate}% conversion`,
            },
            {
              label: 'Analyses',
              value: stats.totalAnalyses,
              icon: '🔍',
              color: 'text-purple-400',
              sub: `${stats.verdictStats.ARNAQUE} arnaques`,
            },
            {
              label: 'Alertes envoyées',
              value: stats.totalAlerts,
              icon: '🔔',
              color: 'text-amber-400',
              sub: 'total',
            },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-slate-900 border border-white/5 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-400 text-xs font-medium">{kpi.label}</span>
                <span className="text-xl">{kpi.icon}</span>
              </div>
              <div className={clsx('text-2xl font-bold', kpi.color)}>{kpi.value}</div>
              <div className="text-slate-500 text-xs mt-1">{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* ===== TABS ===== */}
        <div className="flex gap-1 bg-slate-900/50 rounded-xl p-1 mb-6 w-fit">
          {[
            { id: 'overview', label: 'Vue d\'ensemble', icon: '📊' },
            { id: 'users', label: `Utilisateurs (${users.length})`, icon: '👥' },
            { id: 'analyses', label: `Analyses (${analyses.length})`, icon: '🔍' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={clsx(
                'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap',
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              )}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== TAB: OVERVIEW ===== */}
        {activeTab === 'overview' && (
          <div className="grid sm:grid-cols-2 gap-6">
            {/* Distribution plans */}
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-base font-bold mb-5">Distribution des plans</h2>
              <div className="space-y-3">
                {[
                  { key: 'free', label: 'Gratuit', price: '0 €', color: 'bg-slate-500' },
                  { key: 'solo', label: 'Solo', price: '4,99 €', color: 'bg-blue-500' },
                  { key: 'famille', label: 'Famille', price: '9,99 €', color: 'bg-purple-500' },
                  { key: 'famille_plus', label: 'Famille+', price: '14,99 €', color: 'bg-amber-500' },
                ].map((plan) => {
                  const count = stats.plans[plan.key as keyof typeof stats.plans]
                  const pct = stats.totalUsers > 0 ? (count / stats.totalUsers) * 100 : 0
                  return (
                    <div key={plan.key}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-white font-medium">{plan.label}</span>
                          <span className="text-xs text-slate-500">{plan.price}/mois</span>
                        </div>
                        <span className="text-sm font-bold text-white">{count}</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={clsx('h-full rounded-full transition-all', plan.color)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Verdicts analyses */}
            <div className="bg-slate-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-base font-bold mb-5">Verdicts des analyses récentes</h2>
              <div className="space-y-4">
                {[
                  { key: 'ARNAQUE', label: 'Arnaques', icon: '🚨', color: 'text-red-400', bar: 'bg-red-500' },
                  { key: 'SUSPECT', label: 'Suspects', icon: '⚠️', color: 'text-amber-400', bar: 'bg-amber-500' },
                  { key: 'LÉGITIME', label: 'Légitimes', icon: '✅', color: 'text-green-400', bar: 'bg-green-500' },
                ].map((v) => {
                  const count = stats.verdictStats[v.key as keyof typeof stats.verdictStats]
                  const total = analyses.length
                  const pct = total > 0 ? (count / total) * 100 : 0
                  return (
                    <div key={v.key}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span>{v.icon}</span>
                          <span className="text-sm text-white font-medium">{v.label}</span>
                        </div>
                        <span className={clsx('text-sm font-bold', v.color)}>{count}</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className={clsx('h-full rounded-full', v.bar)}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="mt-6 pt-4 border-t border-white/5">
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="bg-white/5 rounded-xl p-3">
                    <div className="text-xl font-bold text-white">{analyses.length > 0 ? Math.round((stats.verdictStats.ARNAQUE / analyses.length) * 100) : 0}%</div>
                    <div className="text-xs text-slate-400 mt-0.5">taux d'arnaques</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <div className="text-xl font-bold text-white">{stats.totalUsers > 0 ? Math.round(stats.totalAnalyses / stats.totalUsers) : 0}</div>
                    <div className="text-xs text-slate-400 mt-0.5">analyses/user moy.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ===== TAB: USERS ===== */}
        {activeTab === 'users' && (
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="relative flex-1 max-w-xs">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Rechercher un utilisateur…"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <span className="text-slate-500 text-sm">{filteredUsers.length} résultats</span>
            </div>

            <div className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="text-left px-5 py-3 font-medium">Utilisateur</th>
                      <th className="text-left px-4 py-3 font-medium">Plan</th>
                      <th className="text-left px-4 py-3 font-medium">Statut</th>
                      <th className="text-right px-4 py-3 font-medium">Analyses</th>
                      <th className="text-right px-5 py-3 font-medium">Inscription</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="text-white font-medium">{user.full_name || <span className="text-slate-500 italic">Sans nom</span>}</p>
                            <p className="text-slate-500 text-xs mt-0.5">{user.email}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={clsx('text-xs font-semibold px-2.5 py-1 rounded-full border', planColors[user.plan] || planColors.free)}>
                            {planLabels[user.plan] || user.plan}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={clsx(
                            'text-xs font-medium px-2 py-0.5 rounded-md',
                            user.subscription_status === 'active'
                              ? 'text-green-400 bg-green-400/10'
                              : user.subscription_status === 'past_due'
                              ? 'text-red-400 bg-red-400/10'
                              : 'text-slate-400 bg-slate-400/10'
                          )}>
                            {user.subscription_status === 'active' ? 'Actif' :
                             user.subscription_status === 'past_due' ? 'Impayé' :
                             user.subscription_status === 'canceled' ? 'Annulé' :
                             user.subscription_status === 'inactive' ? 'Inactif' :
                             user.subscription_status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right text-slate-300 font-mono text-xs">
                          {user.analyses_count}
                        </td>
                        <td className="px-5 py-3.5 text-right text-slate-500 text-xs">
                          {new Date(user.created_at).toLocaleDateString('fr-FR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && (
                  <div className="py-12 text-center text-slate-500 text-sm">Aucun utilisateur trouvé.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ===== TAB: ANALYSES ===== */}
        {activeTab === 'analyses' && (
          <div>
            <div className="bg-slate-900 border border-white/5 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-xs uppercase tracking-wider">
                      <th className="text-left px-5 py-3 font-medium">Verdict</th>
                      <th className="text-left px-4 py-3 font-medium">Type</th>
                      <th className="text-right px-4 py-3 font-medium">Score</th>
                      <th className="text-left px-4 py-3 font-medium">User</th>
                      <th className="text-right px-5 py-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {analyses.map((analysis) => (
                      <tr key={analysis.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span>
                              {analysis.verdict === 'ARNAQUE' ? '🚨' :
                               analysis.verdict === 'SUSPECT' ? '⚠️' : '✅'}
                            </span>
                            <span className={clsx(
                              'text-xs font-bold',
                              analysis.verdict === 'ARNAQUE' ? 'text-red-400' :
                              analysis.verdict === 'SUSPECT' ? 'text-amber-400' : 'text-green-400'
                            )}>
                              {analysis.verdict}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="text-xs text-slate-400 bg-white/5 px-2 py-0.5 rounded-md capitalize">
                            {analysis.content_type}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className={clsx(
                            'font-mono text-sm font-bold',
                            analysis.score >= 70 ? 'text-red-400' :
                            analysis.score >= 31 ? 'text-amber-400' : 'text-green-400'
                          )}>
                            {analysis.score}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 text-xs font-mono">
                          {analysis.user_id ? analysis.user_id.slice(0, 8) + '…' : 'Anonyme'}
                        </td>
                        <td className="px-5 py-3.5 text-right text-slate-500 text-xs">
                          {new Date(analysis.created_at).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {analyses.length === 0 && (
                  <div className="py-12 text-center text-slate-500 text-sm">Aucune analyse.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
