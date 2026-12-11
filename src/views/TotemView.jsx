import { useEffect, useRef, useState } from 'react'
import {
  Bike,
  Camera,
  ChevronRight,
  Info,
  List,
  Lock,
  LogIn,
  LogOut,
  QrCode,
  SquareParking,
  Timer,
  Zap,
} from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { NIVELES, codigoDe, configNivel } from '../data/plazas'
import { AforoGeneral } from '../components/Movil'
import PlanCard from '../components/PlanCard'
import QRReal from '../components/QRReal'
import CamaraEscaner from '../components/CamaraEscaner'
import { calcularAforo } from '../components/Metricas'
import { LogoUTPARK } from '../components/Chrome'

function TranqueraAnim({ placa }) {
  const [levanta, setLevanta] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLevanta(true), 120)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="flex flex-col items-center gap-8">
      <p className="flex items-center gap-2 text-sm font-extrabold tracking-[0.18em] text-emerald-400">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        LEVANTANDO TRANQUERA…
      </p>
      <div className="relative h-36 w-64">
        <div className="absolute left-0 top-0 h-36 w-4 rounded bg-slate-600 shadow-inner" />
        <div className="absolute left-0 bottom-0 h-3 w-20 rounded bg-slate-700" />
        <div
          className={`absolute left-4 top-1/2 h-6 w-56 origin-left rounded-r-md transition-transform duration-[1500ms] ease-in-out ${
            levanta ? '-translate-y-1/2 -rotate-[62deg]' : '-translate-y-1/2 rotate-0'
          }`}
          style={{
            background: 'repeating-linear-gradient(45deg, #C8102E 0 16px, #ffffff 16px 32px)',
            boxShadow: '0 6px 18px rgba(0,0,0,0.4)',
          }}
        />
      </div>
      <p className="text-sm font-semibold text-slate-400">
        Acceso habilitado para <strong className="text-white">{placa}</strong>
      </p>
    </div>
  )
}

function PaseDigital({ pase, onNuevo }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-center text-navy shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
      <p className="text-[10px] font-extrabold tracking-[0.18em] text-slate-400">
        PASE DE INGRESO DIGITAL
      </p>
      <p className="mt-1 text-lg font-extrabold text-navy">UTPARK · UTP+class</p>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{pase.plaza}</p>
      <p className="text-sm font-semibold text-slate-500">
        {pase.nivel} · Placa {pase.placa}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] font-bold">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
          Código {pase.codigo}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{pase.hora}</span>
      </div>
      <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-extrabold text-emerald-700">
        TRANQUERA ABIERTA · CHECK-IN REGISTRADO
      </p>

      <div className="mt-4 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-3">
        <p className="flex items-center justify-center gap-1.5 text-[10px] font-extrabold tracking-[0.18em] text-emerald-700">
          <QrCode size={13} />
          TU QR DE SALIDA
        </p>
        <div className="mt-2 rounded-xl bg-white p-2">
          <QRReal value={pase.qrSalida} size={176} className="mx-auto" />
        </div>
        <p className="mt-2 text-[11px] font-semibold leading-snug text-emerald-800">
          También quedó guardado en <strong>Mi Ticket</strong> de tu cuenta. Al retirarte,
          escanéalo en el tótem para liberar tu plaza.
        </p>
      </div>

      <button
        type="button"
        onClick={onNuevo}
        className="mt-4 w-full rounded-xl bg-navy px-4 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800"
      >
        Nuevo ingreso
      </button>
    </div>
  )
}

function PaseSalida({ pase, onNuevo }) {
  return (
    <div className="mx-auto w-full max-w-sm rounded-3xl bg-white p-6 text-center text-navy shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)]">
      <p className="text-[10px] font-extrabold tracking-[0.18em] text-slate-400">
        PASE DE SALIDA DIGITAL
      </p>
      <p className="mt-1 text-lg font-extrabold text-navy">UTPARK · UTP+class</p>
      <div className="mt-4 rounded-2xl border border-line p-3">
        <QRReal value={pase.qr} size={176} className="mx-auto" />
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{pase.plaza}</p>
      <p className="text-sm font-semibold text-slate-500">
        {pase.nivel} · Placa {pase.placa}
      </p>
      <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] font-bold">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
          Código {pase.codigo}
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{pase.hora}</span>
      </div>
      <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-extrabold text-emerald-700">
        PLAZA LIBERADA · GRACIAS POR TU VISITA
      </p>
      <button
        type="button"
        onClick={onNuevo}
        className="mt-4 w-full rounded-xl bg-navy px-4 py-3.5 text-sm font-bold text-white transition hover:bg-navy-800"
      >
        Nuevo registro de salida
      </button>
    </div>
  )
}

export default function TotemView() {
  const {
    plazas,
    nivel,
    setNivel,
    ocupar,
    liberar,
    ahora,
    coleccionVacia,
    inicializar,
    notificar,
    registrarIngreso,
    registrarSalida,
    crearTicketIngresado,
    tickets,
  } = useUTPARK()
  const [seleccion, setSeleccion] = useState(null)
  const [placa, setPlaca] = useState('ABC-123')
  const [fase, setFase] = useState('sel')
  const [pase, setPase] = useState(null)
  const [modo, setModo] = useState('ingreso')
  const [captura, setCaptura] = useState('qr')
  const [hallazgo, setHallazgo] = useState(null)
  const ultimoProcesoRef = useRef(0)

  const cfg = configNivel(nivel)
  const libres = plazas.filter((p) => p.nivel === nivel && p.estado === 'libre')
  const ocupadas = plazas.filter((p) => p.estado !== 'libre')
  const { total, libres: libresNivel, pct } = calcularAforo(plazas, nivel)
  const reloj = new Date(ahora).toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  const elegir = (plaza) => {
    if (plaza.estado !== 'libre') {
      notificar(`La plaza ${plaza.codigo} ya no está libre`, 'error')
      return
    }
    setSeleccion((prev) => (prev === plaza.id ? null : plaza.id))
  }

  const confirmar = async () => {
    if (!seleccion) return
    setFase('abriendo')
    const placaFinal = placa.trim() || 'ABC-123'
    await ocupar(seleccion, placaFinal)
    const codigoPlaza = codigoDe(seleccion)
    const t = await crearTicketIngresado(seleccion, placaFinal)
    setTimeout(() => {
      setPase({
        codigo: `ING-${String(Date.now()).slice(-6)}`,
        plaza: codigoPlaza,
        nivel: cfg.nombre,
        placa: placaFinal,
        qrSalida: t.qrSalida,
        hora: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      })
      setFase('pase')
    }, 2100)
  }

  const manejarQR = async (texto) => {
    const marca = Date.now()
    if (marca - ultimoProcesoRef.current < 1500) return
    ultimoProcesoRef.current = marca
    try {
      if (modo === 'ingreso') {
        const r = await registrarIngreso(texto)
        if (!r.ok) {
          notificar(r.error, 'error')
          return
        }
        const t = r.ticket
        setFase('abriendo')
        setTimeout(() => {
          setPase({
            codigo: `ING-${String(Date.now()).slice(-6)}`,
            plaza: t.codigo,
            nivel: configNivel(t.nivel).nombre,
            placa: t.placa,
            qrSalida: t.qrSalida,
            hora: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
          })
          setFase('pase')
        }, 2100)
      } else {
        const r = await registrarSalida(texto)
        if (!r.ok) {
          notificar(r.error, 'error')
          return
        }
        const t = r.ticket
        setFase('abriendo')
        setTimeout(() => {
          setPase({
            qr: t.qrSalida,
            codigo: `SAL-${String(Date.now()).slice(-6)}`,
            plaza: t.codigo,
            nivel: configNivel(t.nivel).nombre,
            placa: t.placa,
            hora: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
          })
          setFase('pase')
        }, 2100)
      }
    } catch (error) {
      console.warn('QR:', error)
      notificar('No se pudo procesar el código QR', 'error')
    }
  }

  const reiniciar = () => {
    setFase('sel')
    setSeleccion(null)
    setPase(null)
    setHallazgo(null)
    ultimoProcesoRef.current = 0
  }

  const cambiarModo = (m) => {
    if (m === modo) return
    setModo(m)
    reiniciar()
  }

  const confirmarSalida = async () => {
    if (!hallazgo) return
    const datos = {
      id: hallazgo.id,
      codigo: hallazgo.codigo,
      nivel: hallazgo.nivel,
      placa: hallazgo.placa || 'Sin placa',
    }
    const tActivo = (tickets || []).find(
      (x) => x.plazaId === datos.id && (x.estado === 'ingresado' || x.estado === 'reservado'),
    )
    setFase('abriendo')
    await liberar(datos.id)
    setTimeout(() => {
      setPase({
        qr: tActivo?.qrSalida || `UTP-OK|${datos.codigo}`,
        codigo: `SAL-${String(Date.now()).slice(-6)}`,
        plaza: datos.codigo,
        nivel: configNivel(datos.nivel).nombre,
        placa: datos.placa,
        hora: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
      })
      setFase('pase')
    }, 2100)
  }

  const placaTransito = modo === 'ingreso' ? placa : hallazgo?.placa || ''

  return (
    <div className="min-h-screen bg-navy text-white">
      <header className="border-b border-white/10 bg-navy-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-4">
            <LogoUTPARK pequeno />
            <span className="hidden h-5 w-px bg-white/15 sm:block" />
            <span className="hidden text-xs font-bold tracking-[0.14em] text-slate-400 sm:block">
              TÓTEM DE GARITA
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-emerald-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              EN VIVO
            </span>
            <span className="rounded-lg bg-white/5 px-2.5 py-1.5 font-extrabold tabular-nums text-white">
              {reloj}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
            <button
              type="button"
              onClick={() => cambiarModo('ingreso')}
              aria-pressed={modo === 'ingreso'}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold tracking-wider transition ${
                modo === 'ingreso'
                  ? 'bg-utp text-white shadow-[0_10px_26px_-12px_rgba(200,16,46,0.9)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LogIn size={16} />
              ENTRADA
            </button>
            <button
              type="button"
              onClick={() => cambiarModo('salida')}
              aria-pressed={modo === 'salida'}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-extrabold tracking-wider transition ${
                modo === 'salida'
                  ? 'bg-utp text-white shadow-[0_10px_26px_-12px_rgba(200,16,46,0.9)]'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <LogOut size={16} />
              SALIDA
            </button>
          </div>
          <p className="text-[11px] font-extrabold tracking-[0.16em] text-slate-500">
            GARITA UTP · TÓTEM AUTOASISTIDO
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-slate-500">
              UNIVERSIDAD TECNOLÓGICA DEL PERÚ
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {modo === 'ingreso' ? 'Bienvenido al campus UTP' : 'Salida del estacionamiento'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {modo === 'ingreso'
                ? 'Selecciona tu plaza libre y levanta la tranquera con un toque.'
                : 'Identifica tu plaza y libérala para levantar la tranquera de salida.'}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-right">
            <p className="text-[10px] font-extrabold tracking-wider text-slate-500">
              DISPONIBILIDAD · {cfg.nombre.toUpperCase()}
            </p>
            <p className="text-2xl font-extrabold text-emerald-400">
              {libresNivel} <span className="text-sm font-bold text-slate-400">de {total}</span>
            </p>
          </div>
        </div>

        {coleccionVacia && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-3.5">
            <p className="text-sm font-semibold text-amber-300">
              La colección de plazas está vacía. Inicializa para operar el tótem.
            </p>
            <button
              type="button"
              onClick={inicializar}
              className="rounded-lg bg-utp px-4 py-2.5 text-sm font-bold text-white transition hover:bg-utp-dark"
            >
              Inicializar Plazas
            </button>
          </div>
        )}

        <div className="mt-6">
          <AforoGeneral oscuro />
        </div>

        {modo === 'ingreso' ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/10 bg-black/20 p-1.5">
              <button
                type="button"
                onClick={() => setCaptura('qr')}
                aria-pressed={captura === 'qr'}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wider transition ${
                  captura === 'qr'
                    ? 'bg-emerald-500 text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.8)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Camera size={15} />
                ESCANEAR QR
              </button>
              <button
                type="button"
                onClick={() => setCaptura('manual')}
                aria-pressed={captura === 'manual'}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wider transition ${
                  captura === 'manual'
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <List size={15} />
                REGISTRO MANUAL
              </button>
            </div>
            <p className="text-[11px] font-extrabold tracking-[0.16em] text-slate-500">
              {captura === 'qr' ? 'CHECK-IN POR CÁMARA' : 'SELECCIÓN MANUAL DE PLAZA'}
            </p>
          </div>

          {captura === 'qr' ? (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div>
                <h2 className="text-sm font-extrabold tracking-wide">1 · ESCANEA TU QR DE INGRESO</h2>
                <div className="mt-4 max-w-md">
                  <CamaraEscaner activo={fase === 'sel'} onEscaneado={manejarQR} />
                </div>
                <p className="mt-3 flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-slate-400">
                  <Info size={13} className="mt-0.5 shrink-0" />
                  Abre <strong className="text-slate-300">Mi Ticket</strong> en tu cuenta y muestra
                  el QR de ingreso. Al validarlo, la tranquera se levantará y recibirás tu QR de
                  salida.
                </p>
              </div>
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-sm font-extrabold tracking-wide">MAPA 2D · DEL CAMPUS</h2>
                  <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-extrabold text-slate-400">
                    {cfg.nombre}
                  </span>
                </div>
                <PlanCard />
              </div>
            </div>
          ) : (
          <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-extrabold tracking-wide">1 · ELIGE EL NIVEL</h2>
            <div className="flex flex-wrap gap-2">
              {NIVELES.map((n) => {
                const activo = nivel === n.id
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      setNivel(n.id)
                      setSeleccion(null)
                    }}
                    className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      activo
                        ? 'bg-utp text-white shadow-[0_8px_20px_-8px_rgba(200,16,46,0.8)]'
                        : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {n.tipo === 'moto' ? <Bike size={14} /> : <SquareParking size={14} />}
                    {n.nombre}
                    <span className={activo ? 'text-white/80' : 'text-slate-500'}>
                      {calcularAforo(plazas, n.id).libres}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold tracking-wide">2 · TOCA UNA PLAZA LIBRE</h2>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-extrabold text-emerald-400">
                  {libres.length} disponibles · {pct}% ocupado
                </span>
              </div>

              {libres.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center">
                  <Lock size={22} className="mx-auto text-slate-500" />
                  <p className="mt-2 text-sm font-bold text-slate-400">
                    No hay plazas libres en {cfg.nombre}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Elige otro nivel o libera un espacio.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 xl:grid-cols-5">
                  {libres.map((p) => {
                    const activo = seleccion === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSeleccion((prev) => (prev === p.id ? null : p.id))}
                        className={`flex flex-col items-center gap-1 rounded-xl border-2 px-1.5 py-3 text-center transition ${
                          activo
                            ? 'border-emerald-400 bg-emerald-500 text-white shadow-[0_10px_24px_-10px_rgba(16,185,129,0.9)]'
                            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 hover:border-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        <span className="text-xs font-extrabold">{p.codigo}</span>
                        <span className="text-[9px] font-extrabold tracking-wider">
                          {activo ? 'ELEGIDA' : 'LIBRE'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
              <p className="mt-3 flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-slate-500">
                <Info size={13} className="mt-0.5 shrink-0" />
                También puedes tocar tu plaza directamente en el mapa para ver dónde queda.
              </p>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold tracking-wide">MAPA 2D · PARA GUIARTE</h2>
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-extrabold text-slate-400">
                  {cfg.nombre}
                </span>
              </div>
              <PlanCard onPlaza={elegir} seleccion={seleccion} />
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-end gap-4">
              <label className="block">
                <span className="text-[10px] font-extrabold tracking-wider text-slate-500">
                  3 · PLACA DEL VEHÍCULO
                </span>
                <input
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                  maxLength={10}
                  className="mt-1.5 w-44 rounded-xl border border-white/15 bg-navy px-4 py-3 text-lg font-extrabold tracking-widest text-white outline-none transition focus:border-utp focus:ring-2 focus:ring-utp/40"
                />
              </label>

              <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-[10px] font-extrabold tracking-wider text-slate-500">
                  PLAZA SELECCIONADA
                </p>
                <p className="mt-0.5 text-lg font-extrabold">
                  {seleccion ? (
                    <>
                      {codigoDe(seleccion)}{' '}
                      <span className="text-xs font-bold text-emerald-400">· {cfg.nombre}</span>
                    </>
                  ) : (
                    <span className="text-sm font-bold text-slate-500">Ninguna aún</span>
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={confirmar}
                disabled={!seleccion}
                className="flex items-center justify-center gap-2 rounded-xl bg-utp px-6 py-4 text-sm font-extrabold text-white shadow-[0_16px_36px_-14px_rgba(200,16,46,0.9)] transition hover:bg-utp-dark disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500 disabled:shadow-none"
              >
                <Zap size={18} />
                Confirmar y Levantar Tranquera
                <ChevronRight size={16} />
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Timer size={13} /> El pase digital se genera al confirmar · Válido solo para hoy
            </p>
          </div>
          </>
          )}
        </div>
        ) : (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/10 bg-black/20 p-1.5">
              <button
                type="button"
                onClick={() => setCaptura('qr')}
                aria-pressed={captura === 'qr'}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wider transition ${
                  captura === 'qr'
                    ? 'bg-emerald-500 text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.8)]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Camera size={15} />
                ESCANEAR QR
              </button>
              <button
                type="button"
                onClick={() => setCaptura('manual')}
                aria-pressed={captura === 'manual'}
                className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wider transition ${
                  captura === 'manual'
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <List size={15} />
                LISTA MANUAL
              </button>
            </div>
            <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-[11px] font-extrabold text-sky-400">
              {ocupadas.length} plazas activas
            </span>
          </div>

          <h2 className="mt-4 text-sm font-extrabold tracking-wide">
            {captura === 'qr' ? '1 · ESCANEA TU QR DE SALIDA' : '1 · SELECCIONA TU PLAZA'}
          </h2>

          {hallazgo ? (
            <div className="mt-5 rounded-2xl border-2 border-emerald-400/40 bg-emerald-500/10 p-4">
              <p className="text-[10px] font-extrabold tracking-wider text-emerald-400">
                PLAZA ENCONTRADA
              </p>
              <div className="mt-2 flex flex-wrap items-end gap-x-8 gap-y-3">
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-500">PLAZA</p>
                  <p className="text-3xl font-extrabold tracking-tight">{hallazgo.codigo}</p>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-500">NIVEL</p>
                  <p className="text-lg font-extrabold">
                    {configNivel(hallazgo.nivel).nombre}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-500">PLACA</p>
                  <p className="text-lg font-extrabold tracking-widest">
                    {hallazgo.placa || '—'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-wider text-slate-500">
                    ESTADO
                  </p>
                  <p className="text-lg font-extrabold text-amber-400">
                    {hallazgo.estado === 'reservado' ? 'RESERVADA' : 'OCUPADA'}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={confirmarSalida}
                  className="flex items-center justify-center gap-2 rounded-xl bg-utp px-6 py-4 text-sm font-extrabold text-white shadow-[0_16px_36px_-14px_rgba(200,16,46,0.9)] transition hover:bg-utp-dark"
                >
                  <Zap size={18} />
                  Liberar plaza y levantar tranquera
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setHallazgo(null)}
                  className="rounded-xl border border-white/15 px-5 py-4 text-sm font-bold text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              {captura === 'qr' ? (
                <div className="mt-5 max-w-md">
                  <CamaraEscaner activo={fase === 'sel'} onEscaneado={manejarQR} />
                  <p className="mt-3 flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-slate-400">
                    <Info size={13} className="mt-0.5 shrink-0" />
                    Muestra el <strong className="text-slate-300">QR de salida</strong> de
                    <strong className="text-slate-300"> Mi Ticket</strong> o de tu pase. Si no
                    puedes escanearlo, usa la lista de abajo.
                  </p>
                </div>
              ) : (
                <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-white/15 bg-black/20 px-5 py-7">
                  <div className="relative h-32 w-32 overflow-hidden rounded-xl border-2 border-emerald-400/50 bg-emerald-500/5">
                    <span className="absolute left-2 top-2 h-5 w-5 border-l-2 border-t-2 border-emerald-400" />
                    <span className="absolute right-2 top-2 h-5 w-5 border-r-2 border-t-2 border-emerald-400" />
                    <span className="absolute bottom-2 left-2 h-5 w-5 border-b-2 border-l-2 border-emerald-400" />
                    <span className="absolute bottom-2 right-2 h-5 w-5 border-b-2 border-r-2 border-emerald-400" />
                    <span className="scanline absolute left-3 right-3 top-2 h-0.5 rounded-full bg-emerald-400 shadow-[0_0_14px_3px_rgba(52,211,153,0.65)]" />
                  </div>
                  <p className="text-sm font-extrabold tracking-wide text-white">
                    SELECCIONA TU PLAZA EN LA LISTA
                  </p>
                  <p className="max-w-md text-center text-[11.5px] font-semibold leading-snug text-slate-400">
                    Toca tu plaza ocupada para confirmar la salida. También puedes activar la
                    cámara para escanear tu QR.
                  </p>
                  <button
                    type="button"
                    onClick={() => setCaptura('qr')}
                    className="mt-1 flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3.5 py-2.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/25"
                  >
                    <Camera size={14} />
                    Usar cámara QR
                  </button>
                </div>
              )}

              <div className="mt-5 border-t border-white/10 pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold tracking-wide">
                  O TOCA TU PLAZA EN LA LISTA
                </h2>
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-extrabold text-slate-400">
                  Solo plazas activas
                </span>
              </div>

              {ocupadas.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center">
                  <Lock size={22} className="mx-auto text-slate-500" />
                  <p className="mt-2 text-sm font-bold text-slate-400">
                    No hay plazas ocupadas en este momento
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Todo el estacionamiento está libre.</p>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto pr-1">
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 lg:grid-cols-7">
                    {ocupadas.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHallazgo(p)}
                        className="flex flex-col items-center gap-0.5 rounded-xl border-2 border-amber-500/40 bg-amber-500/10 px-1.5 py-2.5 text-center transition hover:border-amber-400 hover:bg-amber-500/20"
                      >
                        <span className="text-xs font-extrabold text-amber-300">{p.codigo}</span>
                        <span className="max-w-full truncate text-[9px] font-extrabold tracking-wider text-amber-400/70">
                          {p.placa || '—'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            </>
          )}
        </div>
        )}
      </main>

      {fase === 'abriendo' && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-navy/97 px-5 backdrop-blur">
          <TranqueraAnim placa={placaTransito} />
        </div>
      )}

      {fase === 'pase' && pase && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 px-4 py-8 backdrop-blur">
          {modo === 'ingreso' ? (
            <PaseDigital pase={pase} onNuevo={reiniciar} />
          ) : (
            <PaseSalida pase={pase} onNuevo={reiniciar} />
          )}
        </div>
      )}
    </div>
  )
}
