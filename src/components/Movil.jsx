import { Bell, CircleHelp, Gauge, LogOut, Map, User } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { NIVELES } from '../data/plazas'
import { NotificationBell, LogoUTPARK } from './Chrome'
import PanelMiPlaza from './MiPlaza'
import { calcularAforo } from './Metricas'
import { formatearCuenta } from './PlazaCell'

export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-navy px-4 md:hidden">
      <LogoUTPARK pequeno />
      <NotificationBell compacto />
    </header>
  )
}

const TABS = [
  { id: 'mapa', nombre: 'Mapa 2D', Icono: Map },
  { id: 'aforo', nombre: 'Aforo General', Icono: Gauge },
  { id: 'cuenta', nombre: 'Mi Cuenta', Icono: User },
  { id: 'ayuda', nombre: 'Ayuda', Icono: CircleHelp },
]

export function BottomNav({ tab, onTab }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-white/10 bg-navy md:hidden">
      {TABS.map(({ id, nombre, Icono }) => {
        const activo = tab === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onTab(id)}
            className={`relative flex flex-1 flex-col items-center gap-1 px-0.5 py-2.5 text-center text-[10px] font-bold leading-tight transition ${
              activo ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {activo && (
              <span className="absolute inset-x-5 top-0 h-0.5 rounded-b bg-utp" />
            )}
            <Icono size={19} />
            {nombre}
          </button>
        )
      })}
    </nav>
  )
}

export function AforoGeneral({ oscuro = false }) {
  const { plazas } = useUTPARK()

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 ${
        oscuro ? 'border-white/10 bg-white/[0.04]' : 'border-line bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]'
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className={`text-sm font-extrabold ${oscuro ? 'text-white' : 'text-navy'}`}>
          Aforo general por nivel
        </h3>
        <span className={`text-[10px] font-bold ${oscuro ? 'text-slate-500' : 'text-slate-400'}`}>
          TIEMPO REAL
        </span>
      </div>

      <div className="space-y-4">
        {NIVELES.map((n) => {
          const { total, libres, pct, texto } = calcularAforo(plazas, n.id)
          const colorBarra =
            pct >= 95 ? 'bg-red-500' : pct >= 50 ? 'bg-utp' : 'bg-emerald-500'
          return (
            <div key={n.id}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                <span className={`font-bold ${oscuro ? 'text-white' : 'text-navy'}`}>
                  {n.nombre}
                  <span className={`ml-2 font-medium ${oscuro ? 'text-slate-500' : 'text-slate-400'}`}>
                    {libres}/{total} libres
                  </span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    pct >= 95
                      ? 'bg-red-500/15 text-red-500'
                      : pct >= 50
                        ? 'bg-amber-500/15 text-amber-600'
                        : 'bg-emerald-500/15 text-emerald-600'
                  }`}
                >
                  {pct}% · {texto}
                </span>
              </div>
              <div
                className={`h-2 overflow-hidden rounded-full ${oscuro ? 'bg-white/10' : 'bg-slate-100'}`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${colorBarra}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function MiCuenta({ onExplorar, onCerrarSesion }) {
  const { ticket, ticketVisible, abrirTicket, plazas, ahora } = useUTPARK()
  const plazaActiva = ticket ? plazas.find((p) => p.id === ticket.id) : null
  const restante = ticket ? Math.max(0, ticket.expiraEn - ahora) : 0

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-navy text-sm font-extrabold text-white">
            NJ
          </span>
          <div>
            <p className="font-extrabold text-navy">Hola, Nilton Jhon</p>
            <p className="text-[11px] font-medium text-slate-500">
              Estudiante · Universidad Tecnológica del Perú
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-line bg-slate-50 px-3.5 py-3">
            <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
              VEHÍCULO REGISTRADO
            </p>
            <p className="mt-1 text-lg font-extrabold tracking-widest text-navy">ABC-123</p>
            <p className="text-[11px] font-medium text-slate-500">Mazda 3 · Plateado</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3">
            <p className="text-[10px] font-extrabold tracking-wider text-emerald-600">
              ACCESO ESTACIONAMIENTO
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-emerald-700">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              HABILITADO
            </p>
            <p className="text-[11px] font-medium text-emerald-600/80">Sótanos 1-3 · Zona Motos</p>
          </div>
        </div>
      </div>

      <PanelMiPlaza compacto />

      <div className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-navy">Ticket activo</h3>
          {ticket && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-700">
              {plazaActiva?.estado === 'reservado'
                ? `RESERVA ${formatearCuenta(restante)}`
                : 'OCUPADA'}
            </span>
          )}
        </div>

        {ticket ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <div>
                <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
                  PLAZA ASIGNADA
                </p>
                <p className="text-base font-extrabold text-navy">{ticket.codigo}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-extrabold tracking-wider text-slate-400">PLACA</p>
                <p className="text-base font-extrabold tracking-widest text-navy">
                  {ticket.placa}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={abrirTicket}
              disabled={!ticketVisible}
              className="w-full rounded-xl bg-utp px-4 py-3 text-sm font-bold text-white transition hover:bg-utp-dark disabled:opacity-60"
            >
              {ticketVisible ? 'Ticket abierto en pantalla' : 'Ver ticket con QR'}
            </button>
          </div>
        ) : (
          <div className="mt-3">
            <p className="text-sm text-slate-500">
              No tienes reservas activas. aparta una plaza libre desde el mapa.
            </p>
            <button
              type="button"
              onClick={onExplorar}
              className="mt-3 w-full rounded-xl border-2 border-line px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Explorar plazas libres
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 text-[11px] font-semibold text-slate-400">
        <span className="flex items-center gap-1.5">
          <Bell size={13} /> 5 alertas de notificación
        </span>
        <span>UTPARK · Portal universitario</span>
      </div>

      <button
        type="button"
        onClick={onCerrarSesion}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-line bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-utp hover:text-utp"
      >
        <LogOut size={16} />
        Cerrar sesión
      </button>
    </div>
  )
}
