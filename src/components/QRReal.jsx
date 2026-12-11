import { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export default function QRReal({ value, size = 168, className = '', margin = 1 }) {
  const [src, setSrc] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let vivo = true
    setSrc(null)
    setError(false)
    QRCode.toDataURL(String(value ?? ''), {
      width: Math.max(336, size * 2),
      margin,
      errorCorrectionLevel: 'M',
      color: { dark: '#0B1120', light: '#FFFFFF' },
    })
      .then((url) => {
        if (vivo) setSrc(url)
      })
      .catch((err) => {
        console.warn('QRCode:', err)
        if (vivo) setError(true)
      })
    return () => {
      vivo = false
    }
  }, [value, size, margin])

  if (error) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`grid place-items-center rounded bg-red-50 p-3 text-center text-[10px] font-bold text-red-500 ${className}`}
      >
        QR no disponible
      </div>
    )
  }

  if (!src) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`animate-pulse rounded bg-slate-100 ${className}`}
        aria-hidden="true"
      />
    )
  }

  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={`Código QR ${value}`}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  )
}
