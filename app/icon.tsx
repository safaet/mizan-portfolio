import { ImageResponse } from 'next/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: '#1B3F9E', color: '#FFFFFF', fontSize: 34, fontWeight: 700 }}>
      মি
    </div>,
    { ...size },
  )
}
