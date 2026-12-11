import { useEffect } from 'react'
import { CircleCheck, LogOut, Timer, X } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'
import QRReal from './QRReal'
import { formatearCuenta } from './PlazaCell'

const ETIQUETAS = {
  reservado: 'TICKET DE INGRESO',
  ingresado: 'PASE DE SALIDA',
  salido: 'TICKET FINALIZADO',
  cancelado: 'TICKET CANCELADO',
  expirado: 'TICKET EXPIRADO',
}

export default function TicketModal() {
  const { ticket, ticketVisible, cerrarTicket, cancelarReserva, ahora } = useUTPARK()

  useEffect(() => {
    if (!ticketVisible) return
    const manejar = (e) => e.key === 'Escape' && cerrarTicket()
    window.addEventListener('keydown', manejar)
    return () => window.removeEventListener('keydown', manejar)
  }, [ticketVisible, cerrarTicket])

  if (!ticketVisible || !ticket) return null

  const cfg = configNivel(ticket.nivel)
  const esReserva = ticket.estado === 'reservado'
  const esIngresado = ticket.estado === 'ingresado'
  const restante = esReserva && ticket.expiraEn ? Math.max(0, ticket.expiraEn - ahora) : 0
  const expirado = esReserva && restante <= 0
  const pct = esReserva ? Math.max(0, Math.min(100, (restante / 600000) * 100)) : 0
  const finalizado = !esReserva && !esIngresado

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(e) => e.target === e.currentTarget && cerrarTicket()}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ticket de estacionamiento"
        className="max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-sm sm:rounded-3xl"
      >
        <div className="flex items-center justify-between bg-navy px-5 py-4 text-white sm:rounded-t-3xl">
          <div>
            <p className="text-[10px] font-extrabold tracking-[0.16em] text-slate-400">
              {ETIQUETAS[ticket.estado] ?? 'TICKET'}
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

          {esReserva && (
            <>
              <div className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
                <p className="mb-2 text-[10px] font-extrabold tracking-[0.16em] text-slate-400">
                  QR DE INGRESO
                </p>
                <QRReal value={ticket.qrIngreso} size={168} className="mx-auto" />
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
                    onClick={() => cancelarReserva(ticket.plazaId)}
                    className="w-full rounded-xl border-2 border-line px-4 py-3.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancelar Reserva
                  </button>
                </div>
              )}

              <p className="mt-4 text-[11px] leading-snug text-slate-400">
                Escanea este código QR en el <strong className="text-slate-500">tótem de garita</strong>{' '}
                para levantar la tranquera. Si no llegas en{' '}
                <strong className="text-slate-500">10 minutos</strong>, la reserva se libera sola.
              </p>
            </>
          )}

          {esIngresado && (
            <>
              <div className="mt-4 rounded-2xl border-2 border-emerald-200 bg-emerald-50/60 p-4">
                <p className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-extrabold tracking-[0.16em] text-emerald-600">
                  <CircleCheck size={13} />
                  CHECK-IN REALIZADO
                </p>
                <QRReal value={ticket.qrSalida} size={168} className="mx-auto rounded bg-white" />
                <p className="mt-2 text-[10px] font-bold tracking-wider text-slate-400">
                  QR DE SALIDA · UTPARK
                </p>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-navy-800 px-4 py-3 text-white">
                <LogOut size={15} className="text-emerald-400" />
                <p className="text-[11px] font-extrabold tracking-wider text-slate-300">
                  GUARDA ESTE QR PARA TU SALIDA
                </p>
              </div>

              <button
                type="button"
                onClick={cerrarTicket}
                className="mt-4 w-full rounded-xl bg-navy px-4 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800"
              >
                Cerrar
              </button>

              <p className="mt-4 text-[11px] leading-snug text-slate-400">
                Preséntalo en el tótem de garita al retirarte para liberar la plaza{' '}
                <strong className="text-slate-500">{ticket.codigo}</strong>.
              </p>
            </>
          )}

          {finalizado && (
            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-slate-50 px-3 py-4">
                <p className="text-sm font-bold text-slate-600">
                  {ticket.estado === 'salido'
                    ? 'Salida registrada. Gracias por tu visita.'
                    : ticket.estado === 'cancelado'
                      ? 'Reserva cancelada. La plaza fue liberada.'
                      : 'La reserva expiró y la plaza fue liberada automáticamente.'}
                </p>
              </div>
              <button
                type="button"
                onClick={cerrarTicket}
                className="w-full rounded-xl bg-navy px-4 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800"
              >
                Entendido
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
