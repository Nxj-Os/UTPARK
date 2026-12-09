import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Info, TriangleAlert, X } from 'lucide-react'
import { PLAZAS_BASE, codigoDe, generarPlazasUTP } from '../data/plazas'
import { actualizarPlaza, inicializarPlazasUTP, suscribirPlazas } from '../services/firebase'

const UTPARKContext = createContext(null)

export function useUTPARK() {
  const ctx = useContext(UTPARKContext)
  if (!ctx) throw new Error('useUTPARK debe usarse dentro de <UTPARKProvider>')
  return ctx
}

let toastSeq = 0

export function UTPARKProvider({ children }) {
  const [docs, setDocs] = useState([])
  const [modo, setModo] = useState('cargando')
  const [aviso, setAviso] = useState(null)
  const [ultimo, setUltimo] = useState(() => Date.now())
  const [ahora, setAhora] = useState(() => Date.now())
  const [toasts, setToasts] = useState([])
  const [modalPlaza, setModalPlaza] = useState(null)
  const [ticket, setTicket] = useState(null)
  const [ticketVisible, setTicketVisible] = useState(false)
  const [nivel, setNivelState] = useState('exterior')
  const [sector, setSector] = useState('A')
  const [miPlaza, setMiPlazaState] = useState(() => {
    try {
      return localStorage.getItem('utpark.miPlaza') || null
    } catch {
      return null
    }
  })

  const unsubRef = useRef(null)
  const procesandoRef = useRef(new Set())

  const notificar = useCallback((mensaje, tipo = 'exito') => {
    const id = ++toastSeq
    setToasts((t) => [...t, { id, mensaje, tipo }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200)
  }, [])

  const caerALocal = useCallback(
    (mensaje) => {
      if (unsubRef.current) {
        unsubRef.current()
        unsubRef.current = null
      }
      setModo('local')
      setAviso(mensaje)
      setDocs((prev) => (prev.length ? prev : generarPlazasUTP()))
      setUltimo(Date.now())
    },
    [],
  )

  useEffect(() => {
    let cancelado = false
    try {
      unsubRef.current = suscribirPlazas(
        (datos) => {
          if (cancelado) return
          setDocs(datos)
          setModo('firebase')
          setAviso(null)
          setUltimo(Date.now())
        },
        (error) => {
          if (cancelado) return
          console.warn('Firestore onSnapshot:', error)
          caerALocal('Firestore no disponible (permisos o red). Modo local activado.')
          notificar('Firestore no disponible. Trabajando en modo local.', 'error')
        },
      )
    } catch (error) {
      console.warn('Firestore:', error)
      caerALocal('Firestore no inicializado. Modo local activado.')
      notificar('Firestore no disponible. Modo local activado.', 'error')
    }
    return () => {
      cancelado = true
      if (unsubRef.current) {
        unsubRef.current()
        unsubRef.current = null
      }
    }
  }, [caerALocal, notificar])

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const setNivel = useCallback((id) => {
    setNivelState(id)
    if (id === 'motos') setSector('AD')
    else if (id === 'exterior') setSector('A')
    else setSector('AB')
  }, [])

  const aplicarLocal = useCallback((id, datos) => {
    setDocs((prev) => {
      const i = prev.findIndex((p) => p.id === id)
      const base = i >= 0 ? prev[i] : { id }
      const siguiente = { ...base, ...datos, id, actualizadoEn: Date.now() }
      if (i >= 0) {
        const copia = [...prev]
        copia[i] = siguiente
        return copia
      }
      return [...prev, siguiente]
    })
    setUltimo(Date.now())
  }, [])

  const aplicar = useCallback(
    async (id, datos) => {
      if (modo === 'firebase') {
        try {
          await actualizarPlaza(id, datos)
          aplicarLocal(id, datos)
          return true
        } catch (error) {
          console.warn('Firestore write:', error)
          caerALocal('Sin permisos de escritura en Firestore. Modo local activado.')
          aplicarLocal(id, datos)
          notificar('Firestore bloqueado (reglas). Modo local activado.', 'error')
          return false
        }
      }
      aplicarLocal(id, datos)
      return true
    },
    [modo, aplicarLocal, caerALocal, notificar],
  )

  const plazas = useMemo(() => {
    const map = new Map(docs.map((d) => [d.id, d]))
    return PLAZAS_BASE.map((b) => {
      const d = map.get(b.id)
      if (!d) return { ...b, estado: 'libre', placa: '', expiraEn: null }
      return { ...b, ...d, id: b.id }
    })
  }, [docs])

  const ticketRef = useRef(null)

  useEffect(() => {
    ticketRef.current = ticket
  }, [ticket])

  const coleccionVacia = modo === 'firebase' && docs.length === 0

  useEffect(() => {
    if (modo === 'cargando' || !plazas.length) return
    const expiradas = plazas.filter(
      (p) => p.estado === 'reservado' && p.expiraEn && p.expiraEn <= ahora,
    )
    for (const p of expiradas) {
      if (procesandoRef.current.has(p.id)) continue
      procesandoRef.current.add(p.id)
      if (ticketRef.current && ticketRef.current.id === p.id) {
        setTicket(null)
        setTicketVisible(false)
      }
      aplicar(p.id, { estado: 'libre', placa: '', expiraEn: null }).then((ok) => {
        procesandoRef.current.delete(p.id)
        if (ok) notificar(`La reserva de ${p.codigo} expiró · plaza liberada`, 'info')
      })
    }
  }, [ahora, plazas, modo, aplicar, notificar])

  const cerrarToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  const abrirPlaza = useCallback((id) => setModalPlaza(id), [])
  const cerrarPlaza = useCallback(() => setModalPlaza(null), [])

  const setMiPlaza = useCallback((id) => {
    setMiPlazaState(id || null)
    try {
      if (id) localStorage.setItem('utpark.miPlaza', id)
      else localStorage.removeItem('utpark.miPlaza')
    } catch {
      // sin storage disponible
    }
  }, [])

  useEffect(() => {
    if (!miPlaza) return
    const propia = plazas.find((p) => p.id === miPlaza)
    if (!propia || propia.estado === 'libre') setMiPlaza(null)
  }, [plazas, miPlaza, setMiPlaza])

  const abrirTicket = useCallback(() => setTicketVisible(true), [])
  const cerrarTicket = useCallback(() => setTicketVisible(false), [])

  const ocupar = useCallback(
    async (id, placa) => {
      const ok = await aplicar(id, { estado: 'ocupado', placa, expiraEn: null })
      setModalPlaza(null)
      if (ok) notificar(`Plaza ${codigoDe(id)} ocupada · ${placa}`)
      return ok
    },
    [aplicar, notificar],
  )

  const apartar = useCallback(
    async (id, placa) => {
      const expiraEn = Date.now() + 600000
      const ok = await aplicar(id, { estado: 'reservado', placa, expiraEn })
      setModalPlaza(null)
      if (!ok) return false
      setTicket({ id, codigo: codigoDe(id), nivel: id.split('-')[0], placa, expiraEn })
      setTicketVisible(true)
      notificar(`Reserva creada · ${codigoDe(id)} · 10 minutos`)
      return true
    },
    [aplicar, notificar],
  )

  const liberar = useCallback(
    async (id) => {
      const ok = await aplicar(id, { estado: 'libre', placa: '', expiraEn: null })
      if (ticket && ticket.id === id) {
        setTicket(null)
        setTicketVisible(false)
      }
      setModalPlaza(null)
      if (ok) notificar(`Plaza ${codigoDe(id)} liberada`, 'info')
      return ok
    },
    [aplicar, notificar, ticket],
  )

  const confirmarLlegada = useCallback(
    async (id) => {
      const ok = await aplicar(id, { estado: 'ocupado', expiraEn: null })
      setTicket(null)
      setTicketVisible(false)
      setModalPlaza(null)
      if (ok) notificar(`Check-in confirmado · Plaza ${codigoDe(id)} ocupada`)
      return ok
    },
    [aplicar, notificar],
  )

  const cancelarReserva = useCallback(
    async (id) => {
      const ok = await aplicar(id, { estado: 'libre', placa: '', expiraEn: null })
      setTicket(null)
      setTicketVisible(false)
      setModalPlaza(null)
      if (ok) notificar(`Reserva cancelada · Plaza ${codigoDe(id)} liberada`, 'info')
      return ok
    },
    [aplicar, notificar],
  )

  const inicializar = useCallback(async () => {
    if (modo === 'firebase') {
      try {
        const total = await inicializarPlazasUTP()
        notificar(`Colección restaurada · ${total} plazas UTP`)
      } catch (error) {
        console.warn('inicializarPlazasUTP:', error)
        caerALocal('No se pudo inicializar Firestore. Modo local activado.')
        setDocs(generarPlazasUTP())
        setUltimo(Date.now())
        notificar('Plazas restauradas en modo local', 'info')
      }
      return
    }
    setDocs(generarPlazasUTP())
    setUltimo(Date.now())
    notificar('Plazas restauradas (modo local)', 'info')
  }, [modo, notificar, caerALocal])

  const refrescar = useCallback(() => {
    setUltimo(Date.now())
    notificar('Datos sincronizados', 'info')
  }, [notificar])

  const valor = {
    plazas,
    modo,
    aviso,
    ultimo,
    ahora,
    coleccionVacia,
    nivel,
    setNivel,
    sector,
    setSector,
    miPlaza,
    setMiPlaza,
    toasts,
    notificar,
    cerrarToast,
    modalPlaza,
    abrirPlaza,
    cerrarPlaza,
    ticket,
    ticketVisible,
    abrirTicket,
    cerrarTicket,
    ocupar,
    apartar,
    liberar,
    confirmarLlegada,
    cancelarReserva,
    inicializar,
    refrescar,
  }

  return <UTPARKContext.Provider value={valor}>{children}</UTPARKContext.Provider>
}

const TOAST_STYLES = {
  exito: { borde: 'border-emerald-200', texto: 'text-emerald-700', Icono: Check, bg: 'bg-emerald-50' },
  info: { borde: 'border-sky-200', texto: 'text-sky-700', Icono: Info, bg: 'bg-sky-50' },
  error: { borde: 'border-red-200', texto: 'text-red-700', Icono: TriangleAlert, bg: 'bg-red-50' },
}

export function ToastContainer() {
  const { toasts, cerrarToast } = useUTPARK()
  return (
    <div className="pointer-events-none fixed inset-x-3 top-3 z-[100] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-4 sm:top-4 sm:w-96">
      {toasts.map((t) => {
        const estilo = TOAST_STYLES[t.tipo] ?? TOAST_STYLES.exito
        const { Icono } = estilo
        return (
          <div
            key={t.id}
            className={`toast-in pointer-events-auto flex items-start gap-3 rounded-xl border ${estilo.borde} ${estilo.bg} px-4 py-3 shadow-xl`}
          >
            <span className={`mt-0.5 shrink-0 ${estilo.texto}`}>
              <Icono size={16} />
            </span>
            <p className={`flex-1 text-sm font-medium leading-snug ${estilo.texto}`}>{t.mensaje}</p>
            <button
              type="button"
              aria-label="Cerrar"
              className={`shrink-0 ${estilo.texto} opacity-50 hover:opacity-100`}
              onClick={() => cerrarToast(t.id)}
            >
              <X size={14} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
