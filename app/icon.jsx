import { ImageResponse } from 'next/og'

export const size = { width: 512, height: 512 }
export const contentType = 'image/png'

// Indigo "RA" monogram — matches the brand accent (#6366f1) and footer monogram.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
          color: '#ffffff',
          fontSize: 300,
          fontWeight: 700,
          letterSpacing: -16,
          fontFamily: 'sans-serif',
          borderRadius: 104,
        }}
      >
        RA
      </div>
    ),
    { ...size }
  )
}
