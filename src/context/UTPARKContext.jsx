import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { Check, Info, TriangleAlert, X } from 'lucide-react'
import { PLAZAS_BASE, codigoDe, generarPlazasUTP } from '../data/plazas'
import { actualizarPlaza, inicializarPlazasUTP, suscribirPlazas } from '../services/firebase'
import {
  generarToken,
  guardarTicket as guardarTicketServicio,
  guardarTicketLocal,
  nuevoIdTicket,
  parsearQR,
  qrDeIngreso,
  qrDeSalida,
  suscribirTickets,
  suscribirTicketsLocal,
} from '../services/tickets'
import { leerSesion } from '../services/auth'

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
  const [ticketsDocs, setTicketsDocs] = useState([])
  const [modoTickets, setModoTickets] = useState('cargando')
  const [ticketId, setTicketId] = useState(null)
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
  const unsubTicketsRef = useRef(null)
  const procesandoRef = useRef(new Set())
  const procesandoTicketsRef = useRef(new Set())
  const usuario = useMemo(() => {
    try {
      return leerSesion()?.codigo ?? null
    } catch {
      return null
    }
  }, [])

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
    let cancelado = false
    const conectarLocal = () => {
      if (cancelado) return
      setModoTickets('local')
      if (unsubTicketsRef.current) unsubTicketsRef.current()
      unsubTicketsRef.current = suscribirTicketsLocal((datos) => {
        if (!cancelado) setTicketsDocs(datos)
      })
    }
    try {
      unsubTicketsRef.current = suscribirTickets(
        (datos) => {
          if (cancelado) return
          setTicketsDocs(datos)
          setModoTickets('firebase')
        },
        (error) => {
          if (cancelado) return
          console.warn('Firestore tickets:', error)
          conectarLocal()
        },
      )
    } catch (error) {
      console.warn('Tickets:', error)
      conectarLocal()
    }
    return () => {
      cancelado = true
      if (unsubTicketsRef.current) {
        unsubTicketsRef.current()
        unsubTicketsRef.current = null
      }
    }
  }, [])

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

  const tickets = useMemo(
    () =>
      ticketsDocs
        .filter((t) => !t.usuario || !usuario || t.usuario === usuario)
        .sort((a, b) => (b.creadoEn || 0) - (a.creadoEn || 0)),
    [ticketsDocs, usuario],
  )

  const ticket = useMemo(
    () => (ticketId ? tickets.find((t) => t.id === ticketId) ?? null : null),
    [tickets, ticketId],
  )

  const ticketsRef = useRef(null)
  const ticketRef = useRef(null)

  useEffect(() => {
    ticketsRef.current = tickets
  }, [tickets])

  useEffect(() => {
    ticketRef.current = ticket
  }, [ticket])

  const caerTicketsALocal = useCallback(() => {
    if (unsubTicketsRef.current) {
      unsubTicketsRef.current()
      unsubTicketsRef.current = null
    }
    setModoTickets('local')
    try {
      for (const t of ticketsRef.current || []) guardarTicketLocal(t)
    } catch {
      // sin storage disponible
    }
    unsubTicketsRef.current = suscribirTicketsLocal((datos) => setTicketsDocs(datos))
  }, [])

  const construirTicket = useCallback(
    ({ plazaId, placa, estado, expiraEn = null }) => {
      const id = nuevoIdTicket()
      const token = generarToken()
      return {
        id,
        plazaId,
        codigo: codigoDe(plazaId),
        nivel: plazaId.split('-')[0],
        placa,
        usuario,
        estado,
        token,
        qrIngreso: qrDeIngreso(id, token),
        qrSalida: qrDeSalida(id, token),
        expiraEn,
        creadoEn: Date.now(),
        ingresoEn: estado === 'ingresado' ? Date.now() : null,
        salidaEn: null,
      }
    },
    [usuario],
  )

  const persistirTicket = useCallback(
    async (t) => {
      const actual = { ...t, actualizadoEn: Date.now() }
      setTicketsDocs((prev) => {
        const i = prev.findIndex((x) => x.id === actual.id)
        if (i >= 0) {
          const copia = [...prev]
          copia[i] = { ...copia[i], ...actual }
          return copia
        }
        return [...prev, actual]
      })
      if (modoTickets === 'firebase') {
        try {
          await guardarTicketServicio(actual)
          return actual
        } catch (error) {
          console.warn('Firestore ticket write:', error)
          caerTicketsALocal()
          notificar('Firestore bloqueado. Tickets guardados en modo local.', 'error')
        }
      }
      guardarTicketLocal(actual)
      return actual
    },
    [modoTickets, caerTicketsALocal, notificar],
  )

  const coleccionVacia = modo === 'firebase' && docs.length === 0

  useEffect(() => {
    if (modo === 'cargando' || !plazas.length) return
    const expiradas = plazas.filter(
      (p) => p.estado === 'reservado' && p.expiraEn && p.expiraEn <= ahora,
    )
    for (const p of expiradas) {
      if (procesandoRef.current.has(p.id)) continue
      procesandoRef.current.add(p.id)
      if (ticketRef.current && ticketRef.current.plazaId === p.id) {
        setTicketVisible(false)
      }
      aplicar(p.id, { estado: 'libre', placa: '', expiraEn: null }).then((ok) => {
        procesandoRef.current.delete(p.id)
        if (ok) notificar(`La reserva de ${p.codigo} expiró · plaza liberada`, 'info')
      })
    }
  }, [ahora, plazas, modo, aplicar, notificar])

  useEffect(() => {
    if (modoTickets === 'cargando') return
    const expirados = tickets.filter(
      (t) => t.estado === 'reservado' && t.expiraEn && t.expiraEn <= ahora,
    )
    for (const t of expirados) {
      if (procesandoTicketsRef.current.has(t.id)) continue
      procesandoTicketsRef.current.add(t.id)
      if (ticketRef.current && ticketRef.current.id === t.id) setTicketVisible(false)
      persistirTicket({ ...t, estado: 'expirado' }).finally(() =>
        procesandoTicketsRef.current.delete(t.id),
      )
    }
  }, [ahora, tickets, modoTickets, persistirTicket])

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

  const abrirTicket = useCallback((id) => {
    if (id) setTicketId(id)
    setTicketVisible(true)
  }, [])
  const cerrarTicket = useCallback(() => setTicketVisible(false), [])

  // Una sola plaza activa por coche: busca la placa en tickets activos y en plazas
  // ocupadas/reservadas (excluye el ticket/plaza propio cuando se indica).
  const buscarPlacaActiva = useCallback(
    (placa, excluir = {}) => {
      const cod = (placa || '').trim().toUpperCase()
      if (!cod) return null
      const t = ticketsDocs.find(
        (x) =>
          x.id !== excluir.ticketId &&
          (x.estado === 'reservado' || x.estado === 'ingresado') &&
          (x.placa || '').trim().toUpperCase() === cod,
      )
      if (t) return { plazaId: t.plazaId, codigo: t.codigo }
      const p = plazas.find(
        (x) =>
          x.id !== excluir.plazaId &&
          x.estado !== 'libre' &&
          (x.placa || '').trim().toUpperCase() === cod,
      )
      if (p) return { plazaId: p.id, codigo: p.codigo }
      return null
    },
    [ticketsDocs, plazas],
  )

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
      const cod = (placa || '').trim()
      const conflicto = buscarPlacaActiva(cod)
      if (conflicto) {
        notificar(
          `Tu placa ${cod.toUpperCase()} ya tiene la plaza ${conflicto.codigo} activa · una plaza por coche`,
          'error',
        )
        return false
      }
      const expiraEn = Date.now() + 600000
      const ok = await aplicar(id, { estado: 'reservado', placa, expiraEn })
      setModalPlaza(null)
      if (!ok) return false
      const nuevo = construirTicket({ plazaId: id, placa, estado: 'reservado', expiraEn })
      await persistirTicket(nuevo)
      setTicketId(nuevo.id)
      setTicketVisible(true)
      notificar(`Reserva creada · ${codigoDe(id)} · 10 minutos`)
      return true
    },
    [buscarPlacaActiva, aplicar, construirTicket, persistirTicket, notificar],
  )

  const liberar = useCallback(
    async (id) => {
      const ok = await aplicar(id, { estado: 'libre', placa: '', expiraEn: null })
      const t = (ticketsRef.current || []).find(
        (x) => x.plazaId === id && (x.estado === 'reservado' || x.estado === 'ingresado'),
      )
      if (t) {
        await persistirTicket({
          ...t,
          estado: t.estado === 'ingresado' ? 'salido' : 'cancelado',
          salidaEn: t.estado === 'ingresado' ? Date.now() : (t.salidaEn ?? null),
        })
      }
      if (ticketRef.current && ticketRef.current.plazaId === id) setTicketVisible(false)
      setModalPlaza(null)
      if (ok) notificar(`Plaza ${codigoDe(id)} liberada`, 'info')
      return ok
    },
    [aplicar, notificar, persistirTicket],
  )

  const registrarIngreso = useCallback(
    async (datosQR) => {
      const parsed = typeof datosQR === 'string' ? parsearQR(datosQR) : datosQR
      if (!parsed) return { ok: false, error: 'Código QR no reconocido' }
      if (parsed.tipo !== 'UTP-ING') return { ok: false, error: 'Este QR no es de ingreso' }
      const t = (ticketsRef.current || []).find((x) => x.id === parsed.id)
      if (!t) return { ok: false, error: 'Ticket no encontrado' }
      if (t.token !== parsed.token) return { ok: false, error: 'Código QR inválido' }
      if (t.estado === 'ingresado') return { ok: false, error: 'Este ticket ya registró ingreso' }
      if (t.estado !== 'reservado') {
        return {
          ok: false,
          error: t.estado === 'expirado' ? 'La reserva expiró' : 'Ticket no válido para ingreso',
        }
      }
      if (t.expiraEn && t.expiraEn <= Date.now()) {
        await persistirTicket({ ...t, estado: 'expirado' })
        return { ok: false, error: 'La reserva expiró' }
      }
      const conflicto = buscarPlacaActiva(t.placa, { ticketId: t.id, plazaId: t.plazaId })
      if (conflicto) {
        return { ok: false, error: `Tu placa ya tiene la plaza ${conflicto.codigo} activa` }
      }
      const okPlaza = await aplicar(t.plazaId, {
        estado: 'ocupado',
        placa: t.placa,
        expiraEn: null,
      })
      const actualizado = await persistirTicket({ ...t, estado: 'ingresado', ingresoEn: Date.now() })
      setMiPlaza(t.plazaId)
      setTicketId(t.id)
      notificar(`Check-in QR · Plaza ${t.codigo} ocupada · ${t.placa}`)
      return { ok: true, ticket: actualizado, okPlaza }
    },
    [buscarPlacaActiva, aplicar, persistirTicket, notificar, setMiPlaza],
  )

  const registrarSalida = useCallback(
    async (datosQR) => {
      const parsed = typeof datosQR === 'string' ? parsearQR(datosQR) : datosQR
      if (!parsed) return { ok: false, error: 'Código QR no reconocido' }
      if (parsed.tipo !== 'UTP-SAL') return { ok: false, error: 'Este QR no es de salida' }
      const t = (ticketsRef.current || []).find((x) => x.id === parsed.id)
      if (!t) return { ok: false, error: 'Ticket no encontrado' }
      if (t.token !== parsed.token) return { ok: false, error: 'Código QR inválido' }
      if (t.estado === 'salido') return { ok: false, error: 'Este ticket ya salió' }
      if (t.estado !== 'ingresado') return { ok: false, error: 'El ticket aún no registra ingreso' }
      const ok = await liberar(t.plazaId)
      if (!ok) return { ok: false, error: 'No se pudo liberar la plaza' }
      const final = (ticketsRef.current || []).find((x) => x.id === t.id)
      return { ok: true, ticket: final ?? { ...t, estado: 'salido' } }
    },
    [liberar],
  )

  const crearTicketIngresado = useCallback(
    async (plazaId, placa) => {
      const t = construirTicket({ plazaId, placa, estado: 'ingresado' })
      await persistirTicket(t)
      setTicketId(t.id)
      setMiPlaza(plazaId)
      return t
    },
    [construirTicket, persistirTicket, setMiPlaza],
  )

  const cancelarReserva = useCallback(
    async (id) => {
      const t = (ticketsRef.current || []).find(
        (x) => x.plazaId === id && (x.estado === 'reservado' || x.estado === 'ingresado'),
      )
      if (!t) {
        notificar('Esta plaza no tiene tu reserva activa', 'error')
        return false
      }
      const ok = await aplicar(id, { estado: 'libre', placa: '', expiraEn: null })
      await persistirTicket({ ...t, estado: 'cancelado' })
      setTicketVisible(false)
      setModalPlaza(null)
      if (ok) notificar(`Reserva cancelada · Plaza ${codigoDe(id)} liberada`, 'info')
      return ok
    },
    [aplicar, notificar, persistirTicket],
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
    tickets,
    modoTickets,
    ticketVisible,
    abrirTicket,
    cerrarTicket,
    ocupar,
    apartar,
    liberar,
    buscarPlacaActiva,
    registrarIngreso,
    registrarSalida,
    crearTicketIngresado,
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
