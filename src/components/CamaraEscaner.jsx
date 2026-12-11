import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { Camera, CameraOff, RefreshCw } from 'lucide-react'

const INTERVALO_MS = 130
const COOLDOWN_MS = 1600

export default function CamaraEscaner({ onEscaneado, activo = true, alto = 260 }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const onRef = useRef(onEscaneado)
  const ultimoRef = useRef({ texto: '', t: 0 })
  const [estado, setEstado] = useState('iniciando') // iniciando | listo | denegado | sin-camara
  const [intento, setIntento] = useState(0)

  useEffect(() => {
    onRef.current = onEscaneado
  }, [onEscaneado])

  useEffect(() => {
    if (!activo) return undefined
    let cancelado = false
    let intervalo = 0
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    setEstado('iniciando')

    const decodificar = () => {
      const video = videoRef.current
      if (!video || !ctx || video.readyState !== video.HAVE_ENOUGH_DATA) return
      const { videoWidth: w, videoHeight: h } = video
      if (!w || !h) return
      canvas.width = w
      canvas.height = h
      ctx.drawImage(video, 0, 0, w, h)
      const imagen = ctx.getImageData(0, 0, w, h)
      const codigo = jsQR(imagen.data, w, h, { inversionAttempts: 'dontInvert' })
      if (!codigo?.data) return
      const ahora = Date.now()
      if (codigo.data === ultimoRef.current.texto && ahora - ultimoRef.current.t < COOLDOWN_MS) return
      ultimoRef.current = { texto: codigo.data, t: ahora }
      if (onRef.current) onRef.current(codigo.data)
    }

    const iniciar = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          setEstado('sin-camara')
          return
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        if (cancelado) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        const video = videoRef.current
        if (!video) return
        video.srcObject = stream
        video.setAttribute('playsinline', '')
        try {
          await video.play()
        } catch {
          // el navegador puede requerir interacción; el loop igual intentará leer
        }
        if (cancelado) return
        setEstado('listo')
        intervalo = window.setInterval(decodificar, INTERVALO_MS)
      } catch (error) {
        if (cancelado) return
        console.warn('Cámara:', error)
        if (error?.name === 'NotFoundError' || error?.name === 'OverconstrainedError') {
          setEstado('sin-camara')
        } else {
          setEstado('denegado')
        }
      }
    }

    iniciar()

    return () => {
      cancelado = true
      clearInterval(intervalo)
      const stream = streamRef.current
      if (stream) {
        stream.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
      const video = videoRef.current
      if (video) video.srcObject = null
    }
  }, [activo, intento])

  if (!activo) return null

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="relative w-full overflow-hidden rounded-xl border-2 border-emerald-400/50 bg-black"
        style={{ minHeight: alto }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          autoPlay
          className={`h-full w-full object-cover ${estado === 'listo' ? 'block' : 'hidden'}`}
          style={{ minHeight: alto }}
        />

        {estado !== 'listo' && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center"
            style={{ minHeight: alto }}
          >
            {estado === 'iniciando' && (
              <>
                <RefreshCw size={22} className="animate-spin text-emerald-400" />
                <p className="text-xs font-bold text-slate-300">Activando cámara…</p>
              </>
            )}
            {(estado === 'denegado' || estado === 'sin-camara') && (
              <>
                {estado === 'denegado' ? (
                  <CameraOff size={26} className="text-amber-400" />
                ) : (
                  <Camera size={26} className="text-slate-500" />
                )}
                <p className="text-xs font-bold text-slate-300">
                  {estado === 'denegado'
                    ? 'Permiso de cámara denegado'
                    : 'No se detectó una cámara'}
                </p>
                <p className="max-w-xs text-[11px] leading-snug text-slate-500">
                  Permite el acceso a la cámara en tu navegador. Puedes continuar con el registro
                  manual.
                </p>
                <button
                  type="button"
                  onClick={() => setIntento((n) => n + 1)}
                  className="mt-1 flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  <RefreshCw size={13} />
                  Reintentar
                </button>
              </>
            )}
          </div>
        )}

        <span className="pointer-events-none absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-emerald-400" />
        <span className="pointer-events-none absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-emerald-400" />
        <span className="pointer-events-none absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-emerald-400" />
        <span className="pointer-events-none absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-emerald-400" />
        {estado === 'listo' && (
          <span className="scanline pointer-events-none absolute left-3 right-3 top-2 h-0.5 rounded-full bg-emerald-400 shadow-[0_0_14px_3px_rgba(52,211,153,0.65)]" />
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-400">
        <span
          className={`h-2 w-2 rounded-full ${
            estado === 'listo' ? 'animate-pulse bg-emerald-400' : 'bg-slate-500'
          }`}
        />
        {estado === 'listo'
          ? 'Cámara activa · Acerca el código QR al marco'
          : 'Esperando cámara…'}
      </p>
    </div>
  )
}
