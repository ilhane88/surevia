// lib/supabase.ts

// Types de la base de données
export type Plan = 'free' | 'solo' | 'famille' | 'famille_plus'
export type Verdict = 'LÉGITIME' | 'SUSPECT' | 'ARNAQUE'
export type ContentType = 'text' | 'url' | 'sms' | 'email'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  plan: Plan
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  subscription_status: string
  subscription_end_date: string | null
  analyses_count: number
  created_at: string
}

export interface ProtectedMember {
  id: string
  owner_id: string
  name: string
  phone: string | null
  email: string | null
  relation: string | null
  is_active: boolean
  created_at: string
}

export interface Analysis {
  id: string
  user_id: string | null
  member_id: string | null
  content_type: ContentType
  score: number
  verdict: Verdict
  signals: Signal[]
  advice: string | null
  summary: string | null
  alert_sent: boolean
  created_at: string
}

export interface Signal {
  type: 'danger' | 'warning' | 'safe'
  texte: string
}

export interface RateLimit {
  id: string
  ip_hash: string
  count: number
  reset_at: string
  created_at: string
  updated_at: string
}

export interface Alert {
  id: string
  analysis_id: string
  owner_id: string
  member_id: string | null
  channel: 'push' | 'email' | 'sms'
  status: 'pending' | 'sent' | 'failed'
  sent_at: string | null
  created_at: string
}

export interface Waitlist {
  id: string
  email: string
  source: string
  ip_hash: string | null
  created_at: string
}

// Type placeholder — à remplacer par les types générés par Supabase CLI
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: {
          id: string
          email: string
          full_name?: string | null
          plan?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string
          subscription_end_date?: string | null
          analyses_count?: number
        }
        Update: {
          full_name?: string | null
          plan?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: string
          subscription_end_date?: string | null
          analyses_count?: number
        }
        Relationships: []
      }
      protected_members: {
        Row: ProtectedMember
        Insert: {
          owner_id: string
          name: string
          phone?: string | null
          email?: string | null
          relation?: string | null
          is_active?: boolean
        }
        Update: {
          name?: string
          phone?: string | null
          email?: string | null
          relation?: string | null
          is_active?: boolean
        }
        Relationships: []
      }
      analyses: {
        Row: Analysis
        Insert: {
          user_id?: string | null
          member_id?: string | null
          content_type: ContentType
          score: number
          verdict: Verdict
          signals?: Signal[] | null
          advice?: string | null
          summary?: string | null
          alert_sent?: boolean
          ip_hash?: string | null
          content_hash?: string
        }
        Update: {
          verdict?: Verdict
          score?: number
          alert_sent?: boolean
        }
        Relationships: []
      }
      rate_limits: {
        Row: RateLimit
        Insert: {
          ip_hash: string
          count?: number
          reset_at?: string
        }
        Update: {
          count?: number
          reset_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      alerts: {
        Row: Alert
        Insert: {
          analysis_id: string
          owner_id: string
          member_id?: string | null
          channel: 'push' | 'email' | 'sms'
          status?: 'pending' | 'sent' | 'failed'
          sent_at?: string | null
        }
        Update: {
          status?: 'pending' | 'sent' | 'failed'
          sent_at?: string | null
        }
        Relationships: []
      }
      waitlist: {
        Row: Waitlist
        Insert: {
          email: string
          source?: string
          ip_hash?: string | null
        }
        Update: {
          source?: string
        }
        Relationships: []
      }
    }
    Views: Record<never, never>
    Functions: Record<never, never>
    Enums: Record<never, never>
    CompositeTypes: Record<never, never>
  }
}

// Client-side Supabase client (pour Client Components uniquement)
import { createBrowserClient as _createBrowserClient } from '@supabase/ssr'
export const createBrowserClient = () => _createBrowserClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
