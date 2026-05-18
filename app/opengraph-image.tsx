import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = "Surevia — Protection Anti-Arnaque par l'IA"
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: '#080d17',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px',
        }}
      >
        {/* Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 32,
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              background: '#2563eb',
              borderRadius: 18,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ color: 'white', fontSize: 38, fontWeight: 800 }}>S</span>
          </div>
          <span style={{ color: 'white', fontSize: 48, fontWeight: 800, letterSpacing: '-1px' }}>
            Surevia
          </span>
        </div>

        {/* Headline */}
        <div
          style={{
            color: 'white',
            fontSize: 52,
            fontWeight: 700,
            textAlign: 'center',
            lineHeight: 1.15,
            marginBottom: 20,
            maxWidth: 900,
          }}
        >
          Protégez vos proches des arnaques
        </div>

        {/* Subtitle */}
        <div
          style={{
            color: '#94a3b8',
            fontSize: 26,
            textAlign: 'center',
            maxWidth: 700,
            lineHeight: 1.4,
          }}
        >
          Détection IA en secondes · Alertes famille · Zéro données personnelles stockées
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 6,
            background: 'linear-gradient(90deg, #2563eb, #7c3aed)',
          }}
        />
      </div>
    ),
    { ...size }
  )
}
