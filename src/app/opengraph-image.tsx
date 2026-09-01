import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Imagen() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: '#FBFCFD',
        padding: 64,
      }}
    >
      <div style={{ display: 'flex', color: '#12527E', fontSize: 28, letterSpacing: 4 }}>
        EL IMPORTADOR DE VEHÍCULOS
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            color: '#0B2033',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          El daño, el título y el precio,
        </div>
        <div
          style={{
            display: 'flex',
            color: '#C22630',
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          antes de que pujes.
        </div>
      </div>
    </div>,
    { ...size },
  )
}
