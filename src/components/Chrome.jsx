import { useEffect, useRef, useState } from 'react'
import { Bell, BookOpen, CircleHelp, ExternalLink, LogOut, Mail, ShieldCheck, SquareParking, Ticket } from 'lucide-react'

export const ALERTAS = [
  { id: 1, tipo: 'error', texto: 'Plaza B-04 liberada por vigilancia', tiempo: 'Hace 2 min' },
  { id: 2, tipo: 'info', texto: 'Tu reserva A-02 vence en 5 minutos', tiempo: 'Hace 4 min' },
  { id: 3, tipo: 'alerta', texto: 'Sótano 2 supera el 70% de ocupación', tiempo: 'Hace 12 min' },
  { id: 4, tipo: 'ok', texto: 'Acceso habilitado · Zona Motos', tiempo: 'Hace 25 min' },
  { id: 5, tipo: 'info', texto: 'Nuevo pase de ingreso registrado en garita', tiempo: 'Hace 40 min' },
]

const COLOR_ALERTA = {
  error: 'bg-red-50 text-red-600',
  alerta: 'bg-amber-50 text-amber-600',
  ok: 'bg-emerald-50 text-emerald-600',
  info: 'bg-sky-50 text-sky-600',
}

export function NotificationBell({ compacto = false }) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!abierto) return
    const manejar = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false)
    }
    const esc = (e) => e.key === 'Escape' && setAbierto(false)
    document.addEventListener('mousedown', manejar)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', manejar)
      document.removeEventListener('keydown', esc)
    }
  }, [abierto])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Notificaciones"
        onClick={() => setAbierto((v) => !v)}
        className={`relative rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white ${
          compacto ? 'p-1.5' : 'p-2'
        }`}
      >
        <Bell size={compacto ? 19 : 20} />
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber-400 px-1 text-[10px] font-extrabold text-navy">
          5
        </span>
      </button>

      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(21rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-line bg-slate-50 px-4 py-3">
            <p className="text-sm font-bold text-navy">Notificaciones</p>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
              5 nuevas
            </span>
          </div>
          <ul className="max-h-80 divide-y divide-line overflow-y-auto">
            {ALERTAS.map((a) => (
              <li
                key={a.id}
                className="flex cursor-pointer items-start gap-3 px-4 py-3 transition hover:bg-slate-50"
              >
                <span
                  className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-extrabold ${
                    COLOR_ALERTA[a.tipo]
                  }`}
                >
                  {a.id}
                </span>
                <span className="flex-1">
                  <span className="block text-xs font-medium leading-snug text-slate-700">
                    {a.texto}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-slate-400">{a.tiempo}</span>
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="w-full border-t border-line bg-white px-4 py-2.5 text-xs font-bold text-utp hover:bg-slate-50"
          >
            Ver todas las alertas
          </button>
        </div>
      )}
    </div>
  )
}

export function LogoUTPARK({ pequeno = false }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`rounded bg-utp font-extrabold tracking-wide text-white ${
          pequeno ? 'px-1.5 py-1 text-[11px]' : 'px-2 py-1 text-sm'
        }`}
      >
        UTP
      </span>
      <span className={`font-bold text-white ${pequeno ? 'text-sm' : 'text-[15px]'}`}>
        {pequeno ? 'UTPARK' : '+ UTPARK'}
      </span>
    </div>
  )
}

const ITEMS_CAMPUS = [
  { id: 'estacionamiento', nombre: 'Estacionamiento', Icono: SquareParking },
  { id: 'ticket', nombre: 'Mi Ticket', Icono: Ticket },
  { id: 'ayuda', nombre: 'Ayuda', Icono: CircleHelp },
]

export function Sidebar({ seccion = 'estacionamiento', onSeccion, onCerrarSesion }) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col overflow-y-auto bg-navy md:flex">
      <nav className="flex-1 px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.14em] text-slate-500">
          MI CAMPUS
        </p>
        <ul className="space-y-1">
          {ITEMS_CAMPUS.map(({ id, nombre, Icono }) => {
            const activo = seccion === id
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => onSeccion?.(id)}
                  aria-current={activo ? 'page' : undefined}
                  className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                    activo
                      ? 'bg-utp text-white shadow-[0_6px_16px_rgba(200,16,46,0.35)]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icono size={17} />
                  {nombre}
                </button>
              </li>
            )
          })}
        </ul>

        <p className="px-3 pb-2 pt-7 text-[10px] font-bold tracking-[0.14em] text-slate-500">
          SERVICIOS UTP
        </p>
        <ul className="space-y-1">
          {[
            { nombre: 'Correo UTP', Icono: Mail },
            { nombre: 'UTP+biblio', Icono: BookOpen },
          ].map(({ nombre, Icono }) => (
            <li key={nombre}>
              <button
                type="button"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                <Icono size={17} />
                <span className="flex-1">{nombre}</span>
                <ExternalLink size={13} className="text-slate-600" />
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-7 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onCerrarSesion}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <LogOut size={17} />
            Cerrar sesión
          </button>
        </div>
      </nav>

      <div className="px-4 pb-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <div className="flex items-center gap-2 text-white">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <ShieldCheck size={14} />
            </span>
            <p className="text-[12px] font-bold">Tu campus, más seguro</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-slate-400">
            Respeta la señalización y los límites de velocidad.
          </p>
        </div>
        <p className="mt-4 text-center text-[10px] font-semibold tracking-wide text-slate-600">
          UTPARK · Portal universitario
        </p>
      </div>
    </aside>
  )
}
