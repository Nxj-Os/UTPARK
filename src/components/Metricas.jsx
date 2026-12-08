import { CircleParking, Gauge, Info, RefreshCw, TriangleAlert } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'

export function estadoTexto(pct) {
  if (pct >= 95) return 'LLENO'
  if (pct >= 50) return 'PARCIALMENTE LLENO'
  return 'DISPONIBLE'
}

export function calcularAforo(plazas, nivelId) {
  const delNivel = plazas.filter((p) => p.nivel === nivelId)
  const total = delNivel.length
  const libres = delNivel.filter((p) => p.estado === 'libre').length
  const reservadas = delNivel.filter((p) => p.estado === 'reservado').length
  const ocupadas = total - libres - reservadas
  const pct = total ? Math.round(((total - libres) / total) * 100) : 0
  return { total, libres, reservadas, ocupadas, pct, texto: estadoTexto(pct) }
}

export function relativo(ultimo, ahora) {
  const seg = Math.max(0, Math.floor((ahora - ultimo) / 1000))
  if (seg < 5) return 'Actualizado hace un momento'
  if (seg < 60) return `Actualizado hace ${seg} s`
  return `Actualizado hace ${Math.floor(seg / 60)} min`
}

export function StatusBanner() {
  const { plazas, nivel } = useUTPARK()
  const cfg = configNivel(nivel)
  const { texto } = calcularAforo(plazas, nivel)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-navy-800 px-4 py-3.5 shadow-[0_10px_30px_-12px_rgba(15,23,42,0.6)] sm:px-5">
      <div className="flex items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-white/60 text-[11px] font-extrabold text-white">
          P
        </span>
        <p className="text-[12px] font-extrabold tracking-wide text-white sm:text-[13px]">
          ESTADO: {cfg.nombre.toUpperCase()} - {texto}
        </p>
      </div>
      <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] font-extrabold tracking-wide text-emerald-400">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
        ACCESO HABILITADO
      </span>
    </div>
  )
}

export function KpiCards() {
  const { plazas, nivel } = useUTPARK()
  const cfg = configNivel(nivel)
  const { total, libres, reservadas, ocupadas, pct } = calcularAforo(plazas, nivel)

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex items-start justify-between gap-4">
          <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
            OCUPACIÓN GLOBAL · {cfg.nombre.toUpperCase()}
          </p>
          <div className="shrink-0 text-right">
            <p className="text-[11px] font-bold text-slate-500">
              {ocupadas + reservadas} de {total} plazas
            </p>
            <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-utp transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-utp/10 text-utp">
            <Gauge size={22} />
          </span>
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-navy">{pct}%</span>
            <span className="text-sm font-medium text-slate-500">Ocupado</span>
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
          DISPONIBILIDAD GLOBAL · {cfg.nombre.toUpperCase()}
        </p>
        <div className="mt-4 flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <CircleParking size={24} />
          </span>
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-navy">{libres}</span>
            <span className="text-sm font-medium text-slate-500">Espacios Libres</span>
          </p>
        </div>
        <p className="mt-3 text-[11px] font-semibold text-slate-400">
          {reservadas > 0 ? `${reservadas} reservada(s) en curso` : 'Sin reservas en este nivel'}
        </p>
      </div>
    </div>
  )
}

export function KpiCompact() {
  const { plazas, nivel } = useUTPARK()
  const { libres, pct } = calcularAforo(plazas, nivel)

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-[9px] font-extrabold tracking-wider text-slate-400">PLAZAS LIBRES</p>
        <p className="mt-1 text-xl font-extrabold tracking-tight text-navy">
          {libres}{' '}
          <span className="text-[11px] font-bold text-emerald-600">Disp. 🟢</span>
        </p>
      </div>
      <div className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-[9px] font-extrabold tracking-wider text-slate-400">OCUPACIÓN</p>
        <p className="mt-1 text-xl font-extrabold tracking-tight text-navy">
          {pct}% <span className="text-[11px] font-bold text-red-500">🔴</span>
        </p>
      </div>
    </div>
  )
}

export function AvisoInicializar() {
  const { inicializar } = useUTPARK()
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
      <div className="flex items-start gap-2.5">
        <TriangleAlert size={17} className="mt-0.5 shrink-0 text-amber-600" />
        <p className="text-[13px] leading-snug text-amber-800">
          <strong className="font-bold">La colección está vacía.</strong> Inicializa las plazas UTP
          para sincronizar el mapa en tiempo real con Firestore.
        </p>
      </div>
      <button
        type="button"
        onClick={inicializar}
        className="rounded-lg bg-utp px-4 py-2.5 text-[13px] font-bold text-white transition hover:bg-utp-dark"
      >
        Restaurar / Inicializar Plazas
      </button>
    </div>
  )
}

export function BotonInicializar({ oscuro = false }) {
  const { inicializar } = useUTPARK()
  return (
    <button
      type="button"
      onClick={inicializar}
      title="Restaurar / Inicializar Plazas"
      className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
        oscuro
          ? 'border-white/20 text-slate-300 hover:bg-white/10 hover:text-white'
          : 'border-line bg-white text-slate-500 hover:bg-slate-50 hover:text-navy'
      }`}
    >
      <RefreshCw size={12} />
      Restaurar / Inicializar Plazas
    </button>
  )
}

export function IndicadorVivo({ compacto = false }) {
  const { ultimo, ahora } = useUTPARK()
  return (
    <span
      className={`flex items-center gap-1.5 font-medium text-slate-500 ${
        compacto ? 'text-[11px]' : 'text-xs'
      }`}
    >
      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
      {relativo(ultimo, ahora)}
    </span>
  )
}

export function AvisoVelocidad() {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-[11px] font-bold text-amber-700">
      <Info size={13} className="shrink-0" />
      Velocidad máxima: 10 km/h
    </div>
  )
}
