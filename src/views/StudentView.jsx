import { useState } from 'react'
import { ChevronRight, RefreshCw } from 'lucide-react'
import { useUTPARK } from '../context/UTPARKContext'
import { LogoUTPARK, NotificationBell, Sidebar } from '../components/Chrome'
import {
  AvisoInicializar,
  BotonInicializar,
  IndicadorVivo,
  KpiCards,
  KpiCompact,
  StatusBanner,
} from '../components/Metricas'
import { AvisoConduccion, LevelSelectBar, LevelsPanel } from '../components/Niveles'
import AyudaPanel from '../components/Ayuda'
import PanelMiPlaza from '../components/MiPlaza'
import MiTicketPanel from '../components/MiTicketPanel'
import PlanCard from '../components/PlanCard'
import { AforoGeneral, BottomNav, MiCuenta, MobileTopBar } from '../components/Movil'

function EncabezadoEscritorio() {
  return (
    <header className="hidden h-16 shrink-0 items-center justify-between bg-navy px-6 md:flex">
      <div className="flex items-center gap-4">
        <LogoUTPARK />
        <span className="h-5 w-px bg-white/15" />
        <span className="text-xs font-medium text-slate-400">Portal del estudiante</span>
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <span className="h-8 w-px bg-white/10" />
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-white/5"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-slate-700 text-xs font-extrabold text-white ring-2 ring-white/10">
            NJ
          </span>
          <span className="hidden text-left lg:block">
            <span className="block text-[13px] font-bold leading-tight text-white">
              Hola, Nilton Jhon
            </span>
            <span className="block text-[11px] text-slate-400">Estudiante</span>
          </span>
          <ChevronRight size={15} className="text-slate-500" />
        </button>
      </div>
    </header>
  )
}

function ContenidoEscritorio({ seccion, onSeccion }) {
  const { nivel, refrescar, coleccionVacia } = useUTPARK()
  const esMoto = nivel === 'motos'
  const esAyuda = seccion === 'ayuda'
  const esTicket = seccion === 'ticket'

  if (esAyuda) return <AyudaPanel />

  if (esTicket) {
    return (
      <div className="mx-auto w-full max-w-[900px] px-6 py-6 xl:px-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
          <span>Mi campus</span>
          <ChevronRight size={13} className="text-slate-300" />
          <span className="font-bold text-navy">Mi Ticket</span>
        </nav>
        <div className="mt-4">
          <MiTicketPanel onExplorar={() => onSeccion?.('estacionamiento')} />
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-6 py-6 xl:px-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-500">
        <span>Mi campus</span>
        <ChevronRight size={13} className="text-slate-300" />
        <span>Estacionamiento</span>
        {esMoto && (
          <>
            <ChevronRight size={13} className="text-slate-300" />
            <span className="font-bold text-navy">Zona Motos</span>
          </>
        )}
      </nav>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] font-extrabold tracking-tight text-navy">
          {esMoto ? 'Encuentra tu espacio para moto' : 'Encuentra tu espacio'}
        </h1>
        <div className="flex flex-wrap items-center gap-2.5">
          <IndicadorVivo />
          <button
            type="button"
            onClick={refrescar}
            className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-500 transition hover:bg-slate-50 hover:text-navy"
          >
            <RefreshCw size={12} />
            Actualizar
          </button>
          <BotonInicializar />
        </div>
      </div>

      {coleccionVacia && <AvisoInicializar />}

      <div className="mt-5 space-y-4">
        <StatusBanner />
        <KpiCards />
        <PanelMiPlaza />

        <div className="lg:hidden">
          <LevelSelectBar />
        </div>

        <div className="flex items-start gap-5">
          <LevelsPanel />
          <div className="min-w-0 flex-1">
            <PlanCard />
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 pt-1 text-[11px] font-medium text-slate-400">
          <span>UTPARK sincroniza en tiempo real con Firestore · onSnapshot activo</span>
          <span className="font-semibold">UTPARK · Campus UTP</span>
        </footer>
      </div>
    </div>
  )
}

function ContenidoMovil({ tab, onTab, onCerrarSesion }) {
  const { nivel, coleccionVacia, refrescar } = useUTPARK()

  if (tab === 'ayuda') {
    return <AyudaPanel />
  }

  if (tab === 'aforo') {
    return (
      <div className="px-4 py-5">
        <h1 className="text-xl font-extrabold tracking-tight text-navy">Aforo General</h1>
        <p className="mt-0.5 text-xs text-slate-500">Ocupación de los 4 niveles del campus</p>
        <div className="mt-4">
          <AforoGeneral />
        </div>
        <div className="mt-4">
          <AvisoConduccion />
        </div>
      </div>
    )
  }

  if (tab === 'cuenta') {
    return (
      <div className="px-4 py-5">
        <h1 className="text-xl font-extrabold tracking-tight text-navy">Mi Cuenta</h1>
        <p className="mt-0.5 text-xs text-slate-500">Hola, Nilton Jhon · Estudiante</p>
        <div className="mt-4">
          <MiCuenta onExplorar={() => onTab('mapa')} onCerrarSesion={onCerrarSesion} />
        </div>
      </div>
    )
  }

  const esMoto = nivel === 'motos'

  return (
    <div className="px-4 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-navy">
            {esMoto ? 'Zona de motos' : 'Estacionamiento'}
          </h1>
          <p className="mt-0.5 text-xs font-medium text-slate-500">Hola, Nilton Jhon</p>
        </div>
        <IndicadorVivo compacto />
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Plazas libres
        </span>
        <button
          type="button"
          onClick={refrescar}
          className="flex items-center gap-1 text-[11px] font-bold text-slate-500"
        >
          <RefreshCw size={11} /> Sincronizar
        </button>
      </div>

      <div className="mt-2">
        <KpiCompact />
      </div>

      {coleccionVacia && <AvisoInicializar />}

      <div className="mt-4">
        <LevelSelectBar />
      </div>

      <div className="mt-4">
        <PlanCard />
      </div>

      <div className="mt-4">
        <AvisoConduccion />
      </div>
    </div>
  )
}

export default function StudentView({ onCerrarSesion }) {
  const [tab, setTab] = useState('mapa')
  const [seccion, setSeccion] = useState('estacionamiento')
  const { tickets } = useUTPARK()
  const hayTicketActivo = tickets.some(
    (t) => t.estado === 'reservado' || t.estado === 'ingresado',
  )

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden md:hidden">
        <MobileTopBar onTicket={() => setTab('cuenta')} hayTicket={hayTicketActivo} />
        <main className="flex-1 overflow-y-auto bg-canvas pb-24">
          <ContenidoMovil tab={tab} onTab={setTab} onCerrarSesion={onCerrarSesion} />
        </main>
        <BottomNav tab={tab} onTab={setTab} />
      </div>

      <div className="hidden h-screen flex-col overflow-hidden md:flex">
        <EncabezadoEscritorio />
        <div className="flex min-h-0 flex-1">
          <Sidebar
            seccion={seccion}
            onSeccion={setSeccion}
            onCerrarSesion={onCerrarSesion}
          />
          <main className="min-w-0 flex-1 overflow-y-auto bg-canvas">
            <ContenidoEscritorio seccion={seccion} onSeccion={setSeccion} />
          </main>
        </div>
      </div>
    </>
  )
}
