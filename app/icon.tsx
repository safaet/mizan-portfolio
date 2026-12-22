import { ImageResponse } from 'next/og'

export const size = { width: 64, height: 64 }
export const contentType = 'image/png'

/**
 * Tab icon: a gold "ম" on the campaign green.
 *
 * A favicon is read at 16px, so this is one letter rather than the "মি" it
 * used to be — two glyphs plus a vowel sign turn to mush at that size, and the
 * old 34px type overflowed its circle and clipped the matra. A rounded square
 * uses the full canvas where a circle threw the corners away, and the gold
 * hairline keeps the dark green from dissolving into a dark browser theme.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0B4A38',
          borderRadius: 14,
          border: '2px solid #D9A93F',
          color: '#EFD08A',
          fontSize: 40,
          fontWeight: 700,
          // the matra sits high in Bengali; nudge the glyph so the ink, not the
          // em box, is what looks centred
          lineHeight: 1,
          paddingBottom: 4,
        }}
      >
        ম
      </div>
    ),
    { ...size },
  )
}
