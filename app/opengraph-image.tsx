import { ImageResponse } from 'next/og'
import { siteConfig } from '@/lib/site-config'

export const alt = `${siteConfig.name} — ${siteConfig.position}, ${siteConfig.union}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '88px', background: '#1B3F9E', color: '#FFFFFF' }}>
      <div style={{ display: 'flex', marginBottom: '34px', fontSize: 26, opacity: 0.94 }}>{siteConfig.bismillah}</div>
      <div style={{ display: 'flex', fontSize: 72, fontWeight: 700, marginBottom: '20px' }}>{siteConfig.name}</div>
      <div style={{ display: 'flex', fontSize: 34 }}>{siteConfig.position} · {siteConfig.union}</div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: 18, background: '#F2C230' }} />
    </div>,
    { ...size },
  )
}
