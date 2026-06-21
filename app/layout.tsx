import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, Geist } from 'next/font/google'
import CookieBanner from '@/components/CookieBanner'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  title: 'Surevia — Protection Anti-Arnaque par l\'IA',
  description: 'Détectez les arnaques en secondes. Protégez vos proches avec des alertes en temps réel.',
  keywords: ['arnaque', 'phishing', 'protection', 'sécurité', 'IA', 'famille'],
  authors: [{ name: 'Surevia' }],
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'Surevia — Protection Anti-Arnaque par l\'IA',
    description: 'Détectez les arnaques en secondes. Protégez vos proches avec des alertes en temps réel.',
    type: 'website',
    locale: 'fr_FR',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Surevia' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Surevia — Protection Anti-Arnaque par l\'IA',
    description: 'Détectez les arnaques en secondes. Protégez vos proches avec des alertes en temps réel.',
  },
  robots: { index: true, follow: true },
  icons: {
    icon: '/app-surevia-noir.png',
    apple: '/app-surevia-blanc.png',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={cn("dark font-sans", geist.variable, jakarta.variable)}>
      <body className="antialiased min-h-screen bg-[#080d17] text-white">
        <a href="#main-content" className="skip-nav">Aller au contenu principal</a>
        {children}
        <CookieBanner />
        <Toaster />
      </body>
    </html>
  )
}
