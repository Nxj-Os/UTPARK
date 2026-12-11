import { Clock, QrCode, Ticket, Trash2 } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'
import QRReal from './QRReal'
import { formatearCuenta } from './PlazaCell'

const BADGES = {
  reservado: { texto: 'PENDIENTE DE INGRESO', clase: 'bg-amber-100 text-amber-700' },
  ingresado: { texto: 'PENDIENTE DE SALIDA', clase: 'bg-sky-100 text-sky-700' },
  salido: { texto: 'COMPLETADO', clase: 'bg-emerald-100 text-emerald-700' },
  cancelado: { texto: 'CANCELADO', clase: 'bg-slate-100 text-slate-500' },
  expirado: { texto: 'EXPIRADO', clase: 'bg-red-100 text-red-600' },
}

const ACTIVOS = ['reservado', 'ingresado']

function TicketActivo({ t, ahora, onVer, onCancelar }) {
  const cfg = configNivel(t.nivel)
  const esReserva = t.estado === 'reservado'
  const restante = esReserva && t.expiraEn ? Math.max(0, t.expiraEn - ahora) : 0
  const badge = BADGES[t.estado] ?? BADGES.reservado

  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
            {cfg.nombre} · {t.placa}
          </p>
          <p className="mt-0.5 text-xl font-extrabold tracking-tight text-navy">
            Plaza {t.codigo}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${badge.clase}`}>
          {badge.texto}
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          {esReserva ? (
            <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-3">
              <Clock size={16} className="shrink-0 text-amber-600" />
              <div>
                <p className="text-[10px] font-extrabold tracking-wider text-amber-600">
                  EXPIRA EN
                </p>
                <p className="text-lg font-extrabold tabular-nums text-amber-700">
                  {formatearCuenta(restante)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-3">
              <QrCode size={16} className="shrink-0 text-sky-600" />
              <div>
                <p className="text-[10px] font-extrabold tracking-wider text-sky-600">
                  QR DE SALIDA ACTIVO
                </p>
                <p className="text-[12.5px] font-bold text-sky-700">
                  Preséntalo en el tótem al retirarte
                </p>
              </div>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onVer(t.id)}
              className="flex items-center gap-1.5 rounded-xl bg-utp px-4 py-2.5 text-xs font-bold text-white transition hover:bg-utp-dark"
            >
              <QrCode size={14} />
              Ver QR {esReserva ? 'de ingreso' : 'de salida'}
            </button>
            {esReserva && (
              <button
                type="button"
                onClick={() => onCancelar(t.plazaId)}
                className="flex items-center gap-1.5 rounded-xl border-2 border-line px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
              >
                <Trash2 size={14} />
                Cancelar
              </button>
            )}
          </div>
        </div>

        <div className="shrink-0 self-center rounded-2xl border border-line bg-white p-2.5 shadow-sm">
          <QRReal
            value={esReserva ? t.qrIngreso : t.qrSalida}
            size={104}
            className="mx-auto block"
          />
          <p className="mt-1.5 text-center text-[9px] font-extrabold tracking-wider text-slate-400">
            {esReserva ? 'INGRESO' : 'SALIDA'} · {t.codigo}
          </p>
        </div>
      </div>
    </div>
  )
}

export default function MiTicketPanel({ onExplorar }) {
  const { tickets, abrirTicket, cancelarReserva, ahora } = useUTPARK()

  const activos = tickets.filter((t) => ACTIVOS.includes(t.estado))
  const historial = tickets.filter((t) => !ACTIVOS.includes(t.estado)).slice(0, 6)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold tracking-tight text-navy">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-utp/10 text-utp">
            <Ticket size={16} />
          </span>
          Mi Ticket
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-extrabold text-slate-500">
          {activos.length} ACTIVO{activos.length === 1 ? '' : 'S'}
        </span>
      </div>

      {activos.length === 0 && historial.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-white px-4 py-8 text-center">
          <Ticket size={24} className="mx-auto text-slate-300" />
          <p className="mt-2 text-sm font-bold text-slate-500">Aún no tienes tickets</p>
          <p className="mt-1 text-xs leading-snug text-slate-400">
            Aparta una plaza libre y tu QR de ingreso quedará guardado aquí.
          </p>
          {onExplorar && (
            <button
              type="button"
              onClick={onExplorar}
              className="mt-4 rounded-xl border-2 border-line px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Explorar plazas libres
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {activos.map((t) => (
            <TicketActivo
              key={t.id}
              t={t}
              ahora={ahora}
              onVer={abrirTicket}
              onCancelar={cancelarReserva}
            />
          ))}
        </div>
      )}

      {historial.length > 0 && (
        <div className="rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
            HISTORIAL RECIENTE
          </p>
          <ul className="mt-2 divide-y divide-line">
            {historial.map((t) => {
              const badge = BADGES[t.estado] ?? BADGES.cancelado
              return (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-extrabold text-navy">
                      Plaza {t.codigo} · {t.placa}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {t.creadoEn
                        ? new Date(t.creadoEn).toLocaleString('es-PE', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${badge.clase}`}>
                      {badge.texto}
                    </span>
                    <button
                      type="button"
                      onClick={() => abrirTicket(t.id)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-navy"
                      aria-label={`Ver ticket ${t.codigo}`}
                    >
                      <QrCode size={15} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
