import { Fragment, useState } from 'react'
import { ArrowRight, ArrowUp, Clock, Info, LayoutGrid, Sparkles } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { configNivel, etiquetaSector } from '../data/plazas'
import MapaExterior from './MapaExterior'
import PlazaCell from './PlazaCell'
import { calcularAforo } from './Metricas'

function Aisle({ variante = 'sentido', ruta }) {
  if (variante === 'entrada') {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-slate-100 px-3 py-2.5 text-[10px] font-extrabold tracking-wider text-slate-500 select-none">
        <span className="flex items-center gap-1 whitespace-nowrap">
          <ArrowRight size={13} /> ENTRADA
        </span>
        <span className="flex-1 text-center text-[10px] font-semibold text-slate-400">
          {ruta ? `Tu ruta · ${ruta}` : 'Circulación controlada'}
        </span>
        <span className="flex items-center gap-1 whitespace-nowrap">
          SALIDA <ArrowRight size={13} />
        </span>
      </div>
    )
  }
  return (
    <div className="relative flex items-center justify-center rounded-lg bg-slate-100 px-3 py-2.5 text-[10px] font-extrabold tracking-[0.12em] text-slate-500 select-none">
      <ArrowRight size={13} className="absolute left-3 text-slate-400" />
      <span>SENTIDO ÚNICO</span>
      <ArrowRight size={13} className="absolute right-3 text-slate-400" />
    </div>
  )
}

export default function PlanCard({ onPlaza, seleccion }) {
  const { plazas, nivel, sector, setSector, abrirPlaza } = useUTPARK()
  const cfg = configNivel(nivel)
  const [cenital, setCenital] = useState(false)
  const esMoto = cfg.tipo === 'moto'
  const esExterior = nivel === 'exterior'

  const delNivel = plazas.filter((p) => p.nivel === nivel)
  const visibles = esMoto || esExterior ? delNivel : delNivel.filter((p) => p.sector === sector)
  const filas = [...new Set(visibles.map((p) => p.fila))]
  const libres = visibles.filter((p) => p.estado === 'libre').length
  const reservadas = visibles.filter((p) => p.estado === 'reservado').length
  const ocupados = visibles.length - libres - reservadas
  const { total: totalNivel } = calcularAforo(plazas, nivel)

  const minAncho = esMoto ? 'min-w-[600px]' : 'min-w-[340px]'

  const elegir = (plaza) => (onPlaza ? onPlaza(plaza) : abrirPlaza(plaza.id))

  const asignarme = () => {
    const libre = delNivel.find((p) => p.estado === 'libre')
    if (libre) elegir(libre)
  }

  return (
    <CardShell>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <div>
          <h3 className="text-[15px] font-extrabold tracking-tight text-navy">
            Plano 2D · {cfg.nombre}
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {esMoto
              ? `Filas A-D · ${totalNivel} plazas para moto`
              : esExterior
                ? `Zonas A, B, C · ${totalNivel} plazas al aire libre`
                : `Sector ${etiquetaSector(sector)} · Fragmento de ${visibles.length} plazas del nivel`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!esMoto && !esExterior && (
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {cfg.sectores.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSector(s)}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-bold transition ${
                    sector === s ? 'bg-navy text-white' : 'text-slate-500 hover:text-navy'
                  }`}
                >
                  {etiquetaSector(s)}
                </button>
              ))}
            </div>
          )}
          {esMoto && (
            <button
              type="button"
              onClick={asignarme}
              className="flex items-center gap-1.5 rounded-lg border border-utp/40 bg-utp/5 px-3 py-1.5 text-[11px] font-bold text-utp transition hover:bg-utp hover:text-white"
            >
              <Sparkles size={13} />
              Asígneme una plaza
            </button>
          )}
          {!esExterior && (
            <button
              type="button"
              onClick={() => setCenital((v) => !v)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-bold transition ${
                cenital
                  ? 'border-navy bg-navy text-white'
                  : 'border-line bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid size={13} />
              Vista cenital
            </button>
          )}
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <div className="mb-3 flex items-center justify-between text-[10px] font-extrabold tracking-wider text-slate-400">
          <span>→ {esExterior ? 'ACCESO VEHICULAR' : 'ACCESO AL SECTOR'}</span>
          <span className="flex items-center gap-1">
            <ArrowUp size={12} /> NORTE
          </span>
        </div>

        {esExterior ? (
          <MapaExterior plazas={visibles} onPlaza={elegir} seleccion={seleccion} />
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className={`${minAncho} space-y-2.5 rounded-xl p-3 transition-colors ${
              cenital ? 'blueprint bg-slate-700' : 'border border-line bg-slate-50'
            }`}>
              {filas.map((fila, i) => (
                <Fragment key={fila}>
                  <div className="flex items-stretch gap-2.5">
                    <span
                      className={`flex w-5 shrink-0 items-center justify-center text-[13px] font-extrabold ${
                        cenital ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {fila}
                    </span>
                    <div className="flex flex-1 gap-2.5">
                      {visibles
                        .filter((p) => p.fila === fila)
                        .map((p) => (
                          <PlazaCell
                            key={p.id}
                            plaza={p}
                            seleccionada={seleccion === p.id}
                            onClick={elegir}
                          />
                        ))}
                    </div>
                  </div>
                  {esMoto ? (
                    (fila === 'A' || fila === 'C') && (
                      <Aisle variante={fila === 'A' ? 'entrada' : 'sentido'} />
                    )
                  ) : (
                    i < filas.length - 1 && <Aisle variante="sentido" />
                  )}
                </Fragment>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3.5 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Libre
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              {esMoto ? 'Ocupada' : 'Ocupado'}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Reservado
            </span>
            <span className="hidden items-center gap-1.5 sm:flex">
              <Clock size={12} className="text-amber-500" /> Cuenta regresiva en vivo
            </span>
          </div>
          <p className="text-[11px] font-semibold text-slate-500">
            {esExterior ? 'En el exterior:' : 'En este sector:'}{' '}
            <strong className="text-emerald-600">{libres} libres</strong> ·{' '}
            <strong className="text-red-500">{ocupados} ocupados</strong>
            {reservadas > 0 && (
              <>
                {' '}
                · <strong className="text-amber-600">{reservadas} reservados</strong>
              </>
            )}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-2 border-t border-line pt-3 text-[11px] leading-snug text-slate-400">
          <p className="flex items-start gap-1.5">
            <Info size={13} className="mt-0.5 shrink-0" />
            {esMoto ? (
              <>
                Los indicadores corresponden únicamente a la Zona Motos. Aquí solo se muestran motos
                y plazas para moto.
              </>
            ) : esExterior ? (
              <>
                Los indicadores corresponden al estacionamiento exterior ({totalNivel} plazas). El
                plano muestra las zonas A, B y C con estado en vivo.
              </>
            ) : (
              <>
                Los indicadores corresponden a todo el {cfg.nombre} ({totalNivel} plazas). El plano
                muestra únicamente el sector {etiquetaSector(sector)}.
              </>
            )}
          </p>
          <span className="hidden font-semibold sm:inline">UTPARK · Campus UTP</span>
        </div>
      </div>
    </CardShell>
  )
}

function CardShell({ children }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      {children}
    </div>
  )
}
