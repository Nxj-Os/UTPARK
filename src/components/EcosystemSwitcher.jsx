const VISTAS = [
  { id: 'app', etiqueta: 'Vista Estudiante', ruta: '/app' },
  { id: 'totem', etiqueta: 'Tótem', ruta: '/totem' },
  { id: 'admin', etiqueta: 'Panel Vigilancia', ruta: '/admin' },
]

export default function EcosystemSwitcher({ actual, onNavigate }) {
  return (
    <div className="fixed bottom-24 right-3 z-40 md:bottom-4 md:right-4">
      <div className="flex items-center gap-1 rounded-full border border-white/10 bg-navy/95 p-1 shadow-2xl backdrop-blur">
        <span className="hidden px-2 text-[9px] font-bold uppercase tracking-wider text-slate-500 sm:inline">
          Ecosistema
        </span>
        {VISTAS.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => onNavigate(v.ruta)}
            className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold transition sm:text-[11px] ${
              actual === v.id
                ? 'bg-utp text-white shadow-[0_4px_12px_rgba(200,16,46,0.4)]'
                : 'text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {v.etiqueta}
          </button>
        ))}
      </div>
    </div>
  )
}
