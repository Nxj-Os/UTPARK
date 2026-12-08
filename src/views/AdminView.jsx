import { useMemo, useState } from 'react'
import { Bike, Search, ShieldCheck, SquareParking, Trash2, Zap } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { NIVELES, nombreNivel } from '../data/plazas'
import { BotonInicializar, calcularAforo, IndicadorVivo } from '../components/Metricas'
import { EstadoPill, formatearCuenta } from '../components/PlazaCell'
import { LogoUTPARK } from '../components/Chrome'

const FILTROS = [
  { id: 'todos', etiqueta: 'Todas' },
  { id: 'libre', etiqueta: 'Libres' },
  { id: 'ocupado', etiqueta: 'Ocupadas' },
  { id: 'reservado', etiqueta: 'Reservadas' },
]

const BORDE = {
  libre: 'border-emerald-300',
  ocupado: 'border-red-300',
  reservado: 'border-amber-300',
}

function TarjetaStat({ etiqueta, valor, color, Icono }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-extrabold tracking-wider text-slate-400">
          {etiqueta.toUpperCase()}
        </p>
        <span className={`grid h-8 w-8 place-items-center rounded-lg ${color.fondo} ${color.texto}`}>
          <Icono size={16} />
        </span>
      </div>
      <p className={`mt-2 text-3xl font-extrabold tracking-tight ${color.texto}`}>{valor}</p>
    </div>
  )
}

export default function AdminView() {
  const { plazas, modo, aviso, ahora, ocupar, apartar, liberar, coleccionVacia, inicializar } =
    useUTPARK()
  const [filtro, setFiltro] = useState('todos')
  const [nivelFiltro, setNivelFiltro] = useState('todos')
  const [q, setQ] = useState('')

  const stats = useMemo(() => {
    const total = plazas.length
    const libres = plazas.filter((p) => p.estado === 'libre').length
    const reservadas = plazas.filter((p) => p.estado === 'reservado').length
    const ocupadas = total - libres - reservadas
    return { total, libres, reservadas, ocupadas }
  }, [plazas])

  const lista = useMemo(() => {
    const texto = q.trim().toLowerCase()
    return plazas.filter((p) => {
      if (filtro !== 'todos' && p.estado !== filtro) return false
      if (nivelFiltro !== 'todos' && p.nivel !== nivelFiltro) return false
      if (texto && !`${p.codigo} ${p.placa} ${nombreNivel(p.nivel)}`.toLowerCase().includes(texto))
        return false
      return true
    })
  }, [plazas, filtro, nivelFiltro, q])

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 bg-navy">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-utp text-white">
              <ShieldCheck size={20} />
            </span>
            <div>
              <div className="flex items-center gap-3">
                <LogoUTPARK pequeno />
                <span className="hidden h-4 w-px bg-white/15 sm:block" />
                <p className="text-[13px] font-extrabold text-white">Panel de Vigilancia</p>
              </div>
              <p className="text-[11px] text-slate-400">
                Supervisión en tiempo real · Campus UTP
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                modo === 'firebase'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : modo === 'local'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                    : 'border-white/15 bg-white/5 text-slate-400'
              }`}
            >
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
              {modo === 'firebase'
                ? 'Firestore en vivo'
                : modo === 'local'
                  ? 'Modo local'
                  : 'Conectando…'}
            </span>
            <IndicadorVivo />
            <BotonInicializar oscuro />
          </div>
        </div>
        {aviso && (
          <div className="border-t border-amber-400/20 bg-amber-500/10 px-4 py-2 text-center text-[11px] font-bold text-amber-300 sm:px-6">
            {aviso}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {coleccionVacia && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
            <p className="text-sm font-semibold text-amber-800">
              La colección <code className="font-bold">plazas</code> está vacía en Firestore.
            </p>
            <button
              type="button"
              onClick={inicializar}
              className="rounded-lg bg-utp px-4 py-2.5 text-sm font-bold text-white transition hover:bg-utp-dark"
            >
              Restaurar / Inicializar Plazas
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <TarjetaStat
            etiqueta="Total plazas"
            valor={stats.total}
            color={{ fondo: 'bg-slate-100', texto: 'text-navy' }}
            Icono={SquareParking}
          />
          <TarjetaStat
            etiqueta="Libres"
            valor={stats.libres}
            color={{ fondo: 'bg-emerald-50', texto: 'text-emerald-600' }}
            Icono={Zap}
          />
          <TarjetaStat
            etiqueta="Ocupadas"
            valor={stats.ocupadas}
            color={{ fondo: 'bg-red-50', texto: 'text-red-600' }}
            Icono={Bike}
          />
          <TarjetaStat
            etiqueta="Reservadas"
            valor={stats.reservadas}
            color={{ fondo: 'bg-amber-50', texto: 'text-amber-600' }}
            Icono={ShieldCheck}
          />
        </div>

        <div className="mt-5 rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por código, placa o nivel…"
                className="w-full rounded-lg border border-line bg-slate-50 py-2.5 pl-10 pr-3 text-sm font-medium text-navy outline-none transition focus:border-utp focus:bg-white focus:ring-2 focus:ring-utp/15"
              />
            </div>

            <select
              value={nivelFiltro}
              onChange={(e) => setNivelFiltro(e.target.value)}
              className="rounded-lg border border-line bg-white px-3 py-2.5 text-sm font-bold text-navy outline-none transition focus:border-utp"
            >
              <option value="todos">Todos los niveles</option>
              {NIVELES.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.nombre}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap gap-1.5 rounded-lg bg-slate-100 p-1">
              {FILTROS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFiltro(f.id)}
                  className={`rounded-md px-3 py-1.5 text-[11px] font-bold transition ${
                    filtro === f.id ? 'bg-navy text-white' : 'text-slate-500 hover:text-navy'
                  }`}
                >
                  {f.etiqueta}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-3 text-[11px] font-semibold text-slate-400">
            Mostrando <strong className="text-navy">{lista.length}</strong> de {plazas.length} plazas
            · sincronización en tiempo real (onSnapshot)
          </p>
        </div>

        {lista.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-line bg-white px-4 py-12 text-center">
            <p className="text-sm font-bold text-slate-500">Sin resultados para este filtro</p>
            <p className="mt-1 text-xs text-slate-400">Ajusta la búsqueda o el estado seleccionado.</p>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {lista.map((p) => (
              <div
                key={p.id}
                className={`rounded-xl border-l-4 border border-line ${BORDE[p.estado]} bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition hover:shadow-md`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-navy">
                    {p.tipo === 'moto' ? <Bike size={15} /> : <SquareParking size={15} />}
                    {p.codigo}
                  </span>
                  <EstadoPill estado={p.estado} tipo={p.tipo} />
                </div>

                <p className="mt-1.5 text-[11px] font-semibold text-slate-500">
                  {nombreNivel(p.nivel)} · Fila {p.fila}
                </p>

                <div className="mt-2.5 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-[10px] font-extrabold tracking-wider text-slate-400">
                    PLACA
                  </span>
                  <span className="text-xs font-extrabold tracking-widest text-navy">
                    {p.placa || '—'}
                  </span>
                </div>

                {p.estado === 'reservado' && p.expiraEn && (
                  <p className="mt-2 flex items-center justify-between text-[11px] font-bold text-amber-600">
                    <span>Expira en</span>
                    <span className="tabular-nums">
                      {formatearCuenta(Math.max(0, p.expiraEn - ahora))}
                    </span>
                  </p>
                )}

                <div className="mt-3 flex gap-2">
                  {p.estado === 'libre' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => ocupar(p.id, 'ABC-123')}
                        className="flex-1 rounded-lg bg-utp px-2 py-2 text-[11px] font-bold text-white transition hover:bg-utp-dark"
                      >
                        Ocupar
                      </button>
                      <button
                        type="button"
                        onClick={() => apartar(p.id, 'ABC-123')}
                        className="flex-1 rounded-lg border border-amber-400 px-2 py-2 text-[11px] font-bold text-amber-700 transition hover:bg-amber-50"
                      >
                        Reservar 10 min
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => liberar(p.id)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-500 px-2 py-2 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-50"
                    >
                      <Trash2 size={13} />
                      Liberar Plaza
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-[11px] font-semibold text-slate-400">
          <span>
            UTPARK · Panel operativo para supervisores · Datos desde Firestore ({modo})
          </span>
          <span className="flex items-center gap-2">
            {NIVELES.map((n) => (
              <span key={n.id} className="flex items-center gap-1">
                {n.nombre}: <strong className="text-navy">{calcularAforo(plazas, n.id).libres}</strong>
              </span>
            ))}
          </span>
        </footer>
      </main>
    </div>
  )
}
