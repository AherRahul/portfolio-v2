import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// Full-bleed for Apple (iOS applies its own rounded mask).
export default function AppleIcon() {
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
          fontSize: 104,
          fontWeight: 700,
          letterSpacing: -5,
          fontFamily: 'sans-serif',
        }}
      >
        RA
      </div>
    ),
    { ...size }
  )
}
