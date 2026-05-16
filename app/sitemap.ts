import type { MetadataRoute } from 'next'

const BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://surevia.fr'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: BASE,                         lastModified: new Date(), changeFrequency: 'weekly',  priority: 1 },
    { url: `${BASE}/login`,              lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/signup`,             lastModified: new Date(), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/cgu`,                lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/confidentialite`,    lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/mentions-legales`,   lastModified: new Date(), changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${BASE}/contact`,            lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ]
}
