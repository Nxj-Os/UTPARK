import { Bike, Check, Clock } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import CarTopIcon from './CarTopIcon'

export function formatearCuenta(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function etiquetaEstado(estado, tipo = 'auto') {
  if (estado === 'libre') return 'LIBRE'
  if (estado === 'reservado') return 'RESERVADO'
  return tipo === 'moto' ? 'OCUPADA' : 'OCUPADO'
}

const ESTILOS = {
  libre: 'border-emerald-500/55 bg-[rgba(16,185,129,0.08)] text-emerald-600',
  ocupado: 'border-red-400/60 bg-[rgba(239,68,68,0.08)] text-red-500',
  reservado: 'border-amber-400/60 bg-[rgba(245,158,11,0.12)] text-amber-600',
}

const PILL = {
  libre: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  ocupado: 'bg-red-50 text-red-600 border-red-200',
  reservado: 'bg-amber-50 text-amber-600 border-amber-200',
}

export function EstadoPill({ estado, tipo = 'auto', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-wide ${PILL[estado] ?? PILL.libre} ${className}`}
    >
      {etiquetaEstado(estado, tipo)}
    </span>
  )
}

export default function PlazaCell({ plaza, seleccionada = false, onClick }) {
  const { ahora, abrirPlaza } = useUTPARK()
  const { id, codigo, estado, tipo, expiraEn } = plaza
  const moto = tipo === 'moto'
  const restante = estado === 'reservado' && expiraEn ? expiraEn - ahora : 0

  const clases = seleccionada
    ? 'border-navy bg-navy text-white shadow-lg ring-2 ring-utp'
    : ESTILOS[estado] ?? ESTILOS.libre

  return (
    <button
      type="button"
      onClick={() => (onClick ? onClick(plaza) : abrirPlaza(id))}
      aria-label={`Plaza ${codigo}, ${etiquetaEstado(estado, tipo)}`}
      className={`group flex min-h-[84px] min-w-[62px] flex-1 flex-col items-center justify-center gap-1 rounded-lg border-2 px-1.5 py-2 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-1 ${clases}`}
    >
      <span className="text-[11px] font-extrabold tracking-tight">{codigo}</span>
      <span className="flex h-7 items-center justify-center">
        {estado === 'libre' && <Check size={22} strokeWidth={3} />}
        {estado === 'ocupado' &&
          (moto ? <Bike size={24} strokeWidth={2.4} /> : <CarTopIcon size={22} />)}
        {estado === 'reservado' && <Clock size={21} strokeWidth={2.6} />}
      </span>
      <span className="text-center text-[9px] font-extrabold tracking-wider">
        {estado === 'reservado' ? formatearCuenta(restante) : etiquetaEstado(estado, tipo)}
      </span>
    </button>
  )
}
