import type { Metadata } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import CookieBanner from '@/components/CookieBanner'
import './globals.css'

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
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={jakarta.variable}>
      <body className="antialiased min-h-screen bg-[#080d17] text-white">
        <a href="#main-content" className="skip-nav">Aller au contenu principal</a>
        {children}
        <CookieBanner />
      </body>
    </html>
  )
}
