import { Analytics } from '@vercel/analytics/next'
import { Noto_Serif_Bengali } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import { getSiteConfig } from '@/lib/cms'
import './globals.css'

const notoSerifBengali = Noto_Serif_Bengali({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], variable: '--font-noto-serif-bengali', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getSiteConfig()
  return {
    title: `${siteConfig.name} | ${siteConfig.position}, ${siteConfig.union}`,
    description: `${siteConfig.name} — ${siteConfig.union}, ${siteConfig.upazila}, ${siteConfig.district}-এর ${siteConfig.position}। জনসেবা ও উন্নয়নের অঙ্গীকার।`,
    openGraph: {
      title: `${siteConfig.name} | ${siteConfig.position}`,
      description: `${siteConfig.union}, ${siteConfig.upazila}, ${siteConfig.district}`,
      locale: 'bn_BD',
      type: 'website',
      images: ['/opengraph-image'],
    },
    icons: { icon: '/icon' },
  }
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#FAF7F0' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn" className={`${notoSerifBengali.variable} bg-background`}>
      <body className="font-sans antialiased">{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body>
    </html>
  )
}
