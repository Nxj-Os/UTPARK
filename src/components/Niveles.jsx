import { Bike, ChevronDown, Info, SquareParking } from 'lucide-react'
import { useState } from 'react'
import { useUTPARK } from '../context/UTPARKContext'
import { NIVELES } from '../data/plazas'
import { AvisoVelocidad, calcularAforo } from './Metricas'

function IconoNivel({ tipo, size = 16 }) {
  return tipo === 'moto' ? <Bike size={size} /> : <SquareParking size={size} />
}

const COLOR_TEXTO = {
  DISPONIBLE: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  'PARCIALMENTE LLENO': 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  LLENO: 'text-red-400 bg-red-500/10 border-red-500/30',
}

export function LevelsPanel() {
  const { plazas, nivel, setNivel } = useUTPARK()

  return (
    <div className="hidden w-56 shrink-0 lg:block">
      <div className="rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="mb-3 text-[10px] font-extrabold tracking-[0.14em] text-slate-400">NIVELES</p>
        <ul className="space-y-1.5">
          {NIVELES.map((n) => {
            const activo = nivel === n.id
            const { libres } = calcularAforo(plazas, n.id)
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => setNivel(n.id)}
                  className={`relative flex w-full items-center gap-2.5 overflow-hidden rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                    activo
                      ? 'bg-navy text-white shadow-[0_6px_16px_-6px_rgba(11,17,32,0.6)]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className={activo ? 'text-white' : 'text-slate-400'}>
                    <IconoNivel tipo={n.tipo} />
                  </span>
                  <span className="flex-1">{n.nombre}</span>
                  <span
                    className={`text-[10px] font-bold ${activo ? 'text-emerald-400' : 'text-slate-400'}`}
                  >
                    {libres}
                  </span>
                  {activo && (
                    <span className="absolute right-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-l-full bg-utp" />
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-4 flex gap-2 border-t border-line pt-3.5 text-[11px] leading-snug text-slate-500">
          <Info size={14} className="mt-0.5 shrink-0 text-slate-400" />
          Elige un nivel para consultar su disponibilidad.
        </div>

        <div className="mt-3">
          <AvisoVelocidad />
        </div>
      </div>
    </div>
  )
}

export function LevelSelectBar() {
  const { plazas, nivel, setNivel } = useUTPARK()
  const [abierto, setAbierto] = useState(false)
  const cfg = NIVELES.find((n) => n.id === nivel) ?? NIVELES[1]
  const { texto } = calcularAforo(plazas, nivel)

  return (
    <div className="relative lg:hidden">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-navy-800 px-4 py-3 text-white shadow-[0_10px_30px_-14px_rgba(15,23,42,0.8)]">
        <button
          type="button"
          onClick={() => setAbierto((v) => !v)}
          className="flex items-center gap-2 text-sm font-bold"
        >
          <IconoNivel tipo={cfg.tipo} size={17} />
          {cfg.nombre}
          <ChevronDown
            size={16}
            className={`text-slate-400 transition-transform ${abierto ? 'rotate-180' : ''}`}
          />
        </button>
        <span
          className={`rounded-full border px-2.5 py-1 text-[9px] font-extrabold tracking-wide ${COLOR_TEXTO[texto]}`}
        >
          {texto}
        </span>
      </div>

      {abierto && (
        <>
          <button
            type="button"
            aria-label="Cerrar selector"
            className="fixed inset-0 z-10 cursor-default"
            onClick={() => setAbierto(false)}
          />
          <ul className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-xl border border-line bg-white shadow-2xl">
            {NIVELES.map((n) => {
              const { libres, pct } = calcularAforo(plazas, n.id)
              const activo = nivel === n.id
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setNivel(n.id)
                      setAbierto(false)
                    }}
                    className={`flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm transition ${
                      activo ? 'bg-navy text-white' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <IconoNivel tipo={n.tipo} />
                    <span className="flex-1 font-semibold">{n.nombre}</span>
                    <span className={`text-[11px] font-bold ${activo ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {libres} libres · {pct}%
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}

export function AvisoConduccion() {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[12px] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <span className="flex items-center gap-2 font-semibold text-slate-600">
        <Info size={15} className="text-slate-400" />
        Conduce con precaución
      </span>
      <span className="font-extrabold text-navy">Máx. 10 km/h</span>
    </div>
  )
}
