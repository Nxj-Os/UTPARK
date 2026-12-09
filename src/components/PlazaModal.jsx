import { useEffect, useState } from 'react'
import { Clock, SquareParking, Timer, Trash2, X } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'
import { EstadoPill, formatearCuenta } from './PlazaCell'

export default function PlazaModal() {
  const {
    modalPlaza,
    cerrarPlaza,
    plazas,
    ocupar,
    apartar,
    liberar,
    confirmarLlegada,
    cancelarReserva,
    ahora,
    miPlaza,
    setMiPlaza,
  } = useUTPARK()
  const plaza = plazas.find((p) => p.id === modalPlaza)
  const [placa, setPlaca] = useState('ABC-123')

  const liberarPlaza = () => {
    if (miPlaza === plaza.id) setMiPlaza(null)
    liberar(plaza.id)
  }

  useEffect(() => {
    if (plaza) setPlaca(plaza.placa || 'ABC-123')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plaza?.id])

  useEffect(() => {
    if (!plaza) return
    const manejar = (e) => e.key === 'Escape' && cerrarPlaza()
    window.addEventListener('keydown', manejar)
    return () => window.removeEventListener('keydown', manejar)
  }, [plaza, cerrarPlaza])

  if (!plaza) return null

  const cfg = configNivel(plaza.nivel)
  const restante =
    plaza.estado === 'reservado' && plaza.expiraEn ? Math.max(0, plaza.expiraEn - ahora) : 0

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && cerrarPlaza()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle de plaza ${plaza.codigo}`}
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-md sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-sm font-extrabold text-white">
              {plaza.codigo}
            </span>
            <div>
              <p className="text-[15px] font-extrabold tracking-tight text-navy">
                Plaza {plaza.codigo}
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                {cfg.nombre} · Fila {plaza.fila} · {plaza.tipo === 'moto' ? 'Motocicleta' : 'Automóvil'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cerrarPlaza}
            aria-label="Cerrar"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-navy"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <span className="text-[11px] font-extrabold tracking-wider text-slate-400">
              ESTADO ACTUAL
            </span>
            <EstadoPill estado={plaza.estado} tipo={plaza.tipo} className="text-[11px]" />
          </div>

          {plaza.estado === 'libre' && (
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-[11px] font-extrabold tracking-wider text-slate-400">
                  PLACA VEHICULAR
                </span>
                <input
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  maxLength={10}
                  placeholder="ABC-123"
                  className="mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-lg font-extrabold tracking-widest text-navy outline-none transition focus:border-utp focus:ring-2 focus:ring-utp/20"
                />
              </label>

              <button
                type="button"
                disabled={!placa.trim()}
                onClick={() => {
                  setMiPlaza(plaza.id)
                  ocupar(plaza.id, placa.trim())
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-utp px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(200,16,46,0.7)] transition hover:bg-utp-dark disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SquareParking size={18} />
                Ocupar Inmediatamente
              </button>

              <button
                type="button"
                disabled={!placa.trim()}
                onClick={() => apartar(plaza.id, placa.trim())}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-amber-400 bg-amber-50 px-4 py-3.5 text-sm font-bold text-amber-700 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Clock size={18} />
                Apartar · Micro-Reserva (10 min)
              </button>

              <p className="text-center text-[11px] leading-snug text-slate-400">
                La micro-reserva libera la plaza automáticamente si no confirmas tu llegada en 10
                minutos.
              </p>
            </div>
          )}

          {plaza.estado === 'ocupado' && (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-line px-3.5 py-3">
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-400">PLACA</p>
                  <p className="mt-1 text-base font-extrabold tracking-wider text-navy">
                    {plaza.placa || '—'}
                  </p>
                </div>
                <div className="rounded-xl border border-line px-3.5 py-3">
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
                    VEHÍCULO
                  </p>
                  <p className="mt-1 text-base font-extrabold text-navy">
                    {plaza.tipo === 'moto' ? 'Moto' : 'Auto'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={liberarPlaza}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-emerald-500 bg-emerald-50 px-4 py-3.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
              >
                <Trash2 size={17} />
                Liberar Plaza
              </button>
            </div>
          )}

          {plaza.estado === 'reservado' && (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-center">
                <p className="text-[10px] font-extrabold tracking-wider text-amber-600">
                  RESERVA ACTIVA · PLACA {plaza.placa || '—'}
                </p>
                <p className="mt-1 text-4xl font-extrabold tabular-nums tracking-tight text-amber-700">
                  {formatearCuenta(restante)}
                </p>
                <div className="mx-auto mt-2 h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-amber-200">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-1000"
                    style={{ width: `${Math.max(0, Math.min(100, (restante / 600000) * 100))}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMiPlaza(plaza.id)
                  confirmarLlegada(plaza.id)
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-utp px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(200,16,46,0.7)] transition hover:bg-utp-dark"
              >
                <Timer size={18} />
                Confirmar Llegada (Check-in)
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => cancelarReserva(plaza.id)}
                  className="rounded-xl border-2 border-line px-3 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancelar Reserva
                </button>
                <button
                  type="button"
                  onClick={liberarPlaza}
                  className="rounded-xl border-2 border-emerald-500 px-3 py-3 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  Liberar Plaza
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
