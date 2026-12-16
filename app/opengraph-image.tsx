import { ImageResponse } from 'next/og'
import { getSiteConfig } from '@/lib/cms'

export const alt = 'Candidate campaign website'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  const siteConfig = await getSiteConfig()
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '88px', background: '#0F5C46', color: '#FFFFFF' }}>
      <div style={{ display: 'flex', marginBottom: '28px' }}><span style={{ background: '#E9B44C', color: '#1B2430', padding: '10px 22px', borderRadius: '999px', fontSize: 24 }}>{siteConfig.electionLabel}</span></div>
      <div style={{ display: 'flex', fontSize: 68, fontWeight: 700, marginBottom: '18px' }}>{siteConfig.name}</div>
      <div style={{ display: 'flex', fontSize: 32 }}>{siteConfig.position} · {siteConfig.union}</div>
    </div>,
    { ...size },
  )
}
