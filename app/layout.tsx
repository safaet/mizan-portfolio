import { Analytics } from '@vercel/analytics/next'
import { Hind_Siliguri, Noto_Serif_Bengali } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { siteConfig } from '@/lib/site-config'
import './globals.css'

const hindSiliguri = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-hind-siliguri', display: 'swap' })
const notoSerifBengali = Noto_Serif_Bengali({ subsets: ['bengali'], weight: ['600', '700'], variable: '--font-noto-serif-bengali', display: 'swap' })
const deploymentHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
const metadataBase = new URL(deploymentHost ? `https://${deploymentHost}` : 'http://localhost:3000')

export const metadata: Metadata = {
  metadataBase,
  title: `${siteConfig.name} | ${siteConfig.position}, ${siteConfig.union}, ${siteConfig.upazila}`,
  description: `${siteConfig.tagline} — ${siteConfig.union}`,
  keywords: ['ঘোপাল ইউনিয়ন', 'ছাগলনাইয়া', 'ফেনী', 'চেয়ারম্যান প্রার্থী'],
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.position}, ${siteConfig.union}`,
    description: `${siteConfig.tagline} — ${siteConfig.union}`,
    locale: 'bn_BD',
    type: 'website',
    images: ['/opengraph-image'],
  },
  icons: { icon: '/icon' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#1B3F9E' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${notoSerifBengali.variable} bg-background`}>
      <body className="font-sans antialiased">{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body>
    </html>
  )
}
