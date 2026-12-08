import { useEffect } from 'react'
import { DoorOpen, Timer, X } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'
import QRSimulado from './QRSimulado'
import { formatearCuenta } from './PlazaCell'

export default function TicketModal() {
  const { ticket, ticketVisible, cerrarTicket, confirmarLlegada, cancelarReserva, ahora } =
    useUTPARK()

  useEffect(() => {
    if (!ticketVisible) return
    const manejar = (e) => e.key === 'Escape' && cerrarTicket()
    window.addEventListener('keydown', manejar)
    return () => window.removeEventListener('keydown', manejar)
  }, [ticketVisible, cerrarTicket])

  if (!ticketVisible || !ticket) return null

  const cfg = configNivel(ticket.nivel)
  const restante = Math.max(0, ticket.expiraEn - ahora)
  const expirado = restante <= 0
  const pct = Math.max(0, Math.min(100, (restante / 600000) * 100))

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && cerrarTicket()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ticket de reserva"
        className="max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-sm sm:rounded-3xl"
      >
        <div className="flex items-center justify-between bg-navy px-5 py-4 text-white sm:rounded-t-3xl">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.16em] text-slate-400">
              TICKET DE RESERVA
            </p>
            <p className="text-lg font-extrabold tracking-tight">{ticket.codigo}</p>
          </div>
          <button
            type="button"
            onClick={cerrarTicket}
            aria-label="Cerrar ticket"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-5 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-600">
            {cfg.nombre} · Placa {ticket.placa}
          </div>

          <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
            <QRSimulado value={`${ticket.id}-${ticket.expiraEn}`} size={168} className="mx-auto" />
            <p className="mt-2 text-[10px] font-bold tracking-wider text-slate-400">
              UTPARK · UTP+class
            </p>
          </div>

          <div className="mt-4 rounded-2xl bg-navy-800 px-4 py-4 text-white">
            <p className="flex items-center justify-center gap-1.5 text-[10px] font-extrabold tracking-wider text-slate-400">
              <Timer size={13} className="text-amber-400" />
              {expirado ? 'RESERVA EXPIRADA' : 'TIEMPO RESTANTE'}
            </p>
            <p
              className={`mt-1 text-4xl font-extrabold tabular-nums tracking-tight ${
                expirado ? 'text-red-400' : 'text-amber-400'
              }`}
            >
              {formatearCuenta(restante)}
            </p>
            <div className="mx-auto mt-2.5 h-1.5 w-full max-w-44 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  expirado ? 'bg-red-500' : 'bg-amber-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {expirado ? (
            <div className="mt-4 space-y-3">
              <p className="rounded-xl bg-red-50 px-3 py-3 text-sm font-bold text-red-600">
                Tu reserva expiró y la plaza fue liberada automáticamente.
              </p>
              <button
                type="button"
                onClick={cerrarTicket}
                className="w-full rounded-xl bg-navy px-4 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800"
              >
                Entendido
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => confirmarLlegada(ticket.id)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-utp px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(200,16,46,0.7)] transition hover:bg-utp-dark"
              >
                <DoorOpen size={18} />
                Confirmar Llegada (Check-in)
              </button>
              <button
                type="button"
                onClick={() => cancelarReserva(ticket.id)}
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
              >
                Cancelar Reserva
              </button>
            </div>
          )}

          <p className="mt-4 text-[11px] leading-snug text-slate-400">
            Presenta este código QR en el tótem de garita. La reserva se libera automáticamente al
            llegar a <strong className="text-slate-500">00:00</strong>.
          </p>
        </div>
      </div>
    </div>
  )
}
