import { QrCode, SquareParking } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel } from '../data/plazas'
import QRReal from './QRReal'

export default function PanelMiPlaza({ compacto = false }) {
  const { tickets, plazas, abrirTicket } = useUTPARK()
  const ticket = tickets.find((t) => t.estado === 'ingresado')
  const plaza = ticket ? plazas.find((p) => p.id === ticket.plazaId) : null

  if (!ticket || !plaza) return null

  const cfg = configNivel(plaza.nivel)

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="min-w-0">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-utp/10 px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-utp">
          <QrCode size={12} />
          MI QR DE SALIDA
        </span>
        <p className="mt-2 text-[22px] font-extrabold tracking-tight text-navy">
          Plaza {plaza.codigo}
        </p>
        <p className="mt-0.5 text-[12.5px] font-semibold text-slate-500">
          {cfg.nombre} · Fila {plaza.fila} · Placa {plaza.placa || '—'}
        </p>
        <p className="mt-2.5 flex items-start gap-1.5 text-[12.5px] leading-snug text-slate-500">
          <SquareParking size={14} className="mt-0.5 shrink-0 text-emerald-600" />
          Ingreso registrado. Preséntalo en el tótem de la garita para liberar tu plaza al
          retirarte.
        </p>
        <button
          type="button"
          onClick={() => abrirTicket(ticket.id)}
          className="mt-3 rounded-xl border-2 border-line px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
        >
          Ver ticket completo
        </button>
      </div>

      <div className="shrink-0 self-center rounded-2xl border border-line bg-white p-2.5 shadow-sm">
        <QRReal value={ticket.qrSalida} size={compacto ? 116 : 132} className="mx-auto block" />
        <p className="mt-1.5 text-center text-[10px] font-extrabold tracking-wider text-slate-500">
          {plaza.codigo} · {plaza.placa || '—'}
        </p>
      </div>
    </div>
  )
}
