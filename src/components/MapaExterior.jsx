import { useUTPARK } from '../context/UTPARKContext'
import CarTopIcon from './CarTopIcon'

const ESTADO_COLOR = {
  libre: '#10b981',
  ocupado: '#ef4444',
  reservado: '#f59e0b',
}

const ESTADO_LABEL = {
  libre: 'disponible',
  ocupado: 'ocupado',
  reservado: 'reservado',
}

const ESTADO_TINT = {
  libre: 'rgba(16,185,129,0.25)',
  ocupado: 'rgba(239,68,68,0.28)',
  reservado: 'rgba(245,158,11,0.28)',
}

function Flecha({ x, y, largo, dir = 'up', color = '#f1f5f9', ancho = 5 }) {
  const rot = { up: 0, right: 90, down: 180, left: 270 }[dir]
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rot})`}
      stroke={color}
      strokeWidth={ancho}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.85"
    >
      <line x1="0" y1="0" x2="0" y2={-largo} />
      <path d={`M -9 ${-largo + 15} L 0 ${-largo} L 9 ${-largo + 15}`} />
    </g>
  )
}

function IndicadorReserva({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#f59e0b" />
      <path
        d={`M ${cx} ${cy} L ${cx} ${cy - r * 0.55} M ${cx} ${cy} L ${cx + r * 0.4} ${cy}`}
        stroke="#0f172a"
        strokeWidth={Math.max(1.2, r * 0.22)}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  )
}

function PlazaMapa({ plaza, onPlaza, seleccionada }) {
  const { abrirPlaza } = useUTPARK()
  const { id, codigo, estado, x, y, w, h } = plaza
  const color = ESTADO_COLOR[estado] ?? ESTADO_COLOR.libre
  const etiqueta = ESTADO_LABEL[estado] ?? estado
  const relleno = ESTADO_TINT[estado] ?? ESTADO_TINT.libre
  const horizontal = w >= 50 && h >= 20
  const accion = () => (onPlaza ? onPlaza(plaza) : abrirPlaza(id))

  let contenido
  if (horizontal) {
    const carH = h - 8
    const carW = carH / 1.5
    const carX = x + w - 5 - carW
    const carY = y + 4
    contenido = (
      <>
        <text x={x + 6} y={y + h / 2 + 3.7} fill="#f8fafc" fontSize="10.5" fontWeight="700">
          {codigo}
        </text>
        {estado === 'reservado' ? (
          <IndicadorReserva
            cx={carX + carW / 2}
            cy={carY + carH / 2}
            r={Math.max(5, Math.min(carW, carH) / 2)}
          />
        ) : (
          <g transform={`translate(${carX} ${carY})`} style={{ color }}>
            <CarTopIcon size={carW} />
          </g>
        )}
      </>
    )
  } else {
    const carH = Math.min(h * 0.5, (w - 8) * 1.5)
    const carW = carH / 1.5
    const carX = x + (w - carW) / 2
    const carY = y + Math.max(4, (h - 14 - carH) / 2)
    contenido = (
      <>
        {estado === 'reservado' ? (
          <IndicadorReserva
            cx={carX + carW / 2}
            cy={carY + carH / 2}
            r={Math.max(5, Math.min(carW, carH) / 2)}
          />
        ) : (
          <g transform={`translate(${carX} ${carY})`} style={{ color }}>
            <CarTopIcon size={carW} />
          </g>
        )}
        <text
          x={x + w / 2}
          y={y + h - 8}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize={w < 30 ? 9.5 : 10.5}
          fontWeight="700"
        >
          {codigo}
        </text>
      </>
    )
  }

  return (
    <g
      className="group cursor-pointer focus:outline-none"
      role="button"
      tabIndex={0}
      aria-label={`Plaza ${codigo}, ${etiqueta}`}
      onClick={accion}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          accion()
        }
      }}
    >
      <title>{`Plaza ${codigo} · ${etiqueta}`}</title>
      <rect
        className="transition-[filter] duration-150 group-hover:brightness-150 group-focus-visible:stroke-navy group-focus-visible:stroke-[2.5]"
        x={x}
        y={y}
        width={w}
        height={h}
        rx="2"
        fill={relleno}
        stroke={seleccionada ? '#fbbf24' : '#f1f5f9'}
        strokeWidth={seleccionada ? 3.4 : 1.6}
      />
      {contenido}
    </g>
  )
}

export default function MapaExterior({ plazas, onPlaza, seleccion }) {
  return (
    <div className="overflow-x-auto pb-1">
      <div className="mx-auto min-w-[520px] max-w-[680px] rounded-xl border border-line bg-slate-50 p-3">
        <svg
          viewBox="0 0 864 1176"
          className="h-auto w-full"
          aria-label="Mapa cenital del estacionamiento exterior UTP"
        >
          <rect x="0" y="0" width="864" height="1176" fill="#0f172a" />

          <rect x="0" y="0" width="150" height="1176" fill="#334155" />
          <rect x="0" y="1055" width="864" height="121" fill="#334155" />

          <line
            x1="75"
            y1="0"
            x2="75"
            y2="1055"
            stroke="#e2e8f0"
            strokeWidth="3"
            strokeDasharray="18 14"
            opacity="0.55"
          />
          <line
            x1="0"
            y1="1115"
            x2="864"
            y2="1115"
            stroke="#e2e8f0"
            strokeWidth="3"
            strokeDasharray="18 14"
            opacity="0.55"
          />

          <text
            transform="translate(46 470) rotate(-90)"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="15"
            fontWeight="700"
            letterSpacing="3"
          >
            C. CORTEZ DEL REYNO
          </text>
          <text
            x="432"
            y="1098"
            textAnchor="middle"
            fill="#cbd5e1"
            fontSize="16"
            fontWeight="700"
            letterSpacing="3"
          >
            AV. SIMÓN BOLÍVAR
          </text>

          {[688, 699, 710, 721].map((yy) => (
            <rect key={yy} x="42" y={yy} width="96" height="6" rx="1" fill="#f1f5f9" opacity="0.9" />
          ))}

          <rect
            x="150"
            y="0"
            width="714"
            height="465"
            fill="#e9e2d0"
            stroke="#f8f6f0"
            strokeWidth="3"
          />
          <rect x="150" y="0" width="714" height="64" fill="#f2eee2" />
          <line x1="150" y1="64" x2="864" y2="64" stroke="#d6cdb8" strokeWidth="2" />
          <rect x="506" y="110" width="140" height="74" fill="#ddd7c6" stroke="#c9c0aa" strokeWidth="2" />
          <rect x="350" y="226" width="238" height="112" fill="none" stroke="#cec5ae" strokeWidth="2.5" />
          <rect x="610" y="288" width="54" height="84" fill="#b9b4a8" stroke="#a29c90" strokeWidth="2" />
          <text
            x="495"
            y="420"
            textAnchor="middle"
            fill="#6f6244"
            fontSize="27"
            fontWeight="800"
            letterSpacing="4"
          >
            PABELLÓN UTP
          </text>

          <rect x="420" y="590" width="175" height="300" fill="#2f6fb5" />
          <rect
            x="428"
            y="598"
            width="159"
            height="284"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <line x1="428" y1="740" x2="587" y2="740" stroke="#eff6ff" strokeWidth="1.5" opacity="0.9" />
          <circle
            cx="507.5"
            cy="740"
            r="20"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <rect
            x="480"
            y="598"
            width="55"
            height="61"
            fill="rgba(255,255,255,0.07)"
            stroke="#eff6ff"
            strokeWidth="1.5"
          />
          <circle
            cx="507.5"
            cy="659"
            r="19"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <rect
            x="480"
            y="821"
            width="55"
            height="61"
            fill="rgba(255,255,255,0.07)"
            stroke="#eff6ff"
            strokeWidth="1.5"
          />
          <circle
            cx="507.5"
            cy="821"
            r="19"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <path
            d="M 432 598 A 77 77 0 0 0 583 598"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <path
            d="M 432 882 A 77 77 0 0 1 583 882"
            fill="none"
            stroke="#eff6ff"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <line x1="493" y1="603" x2="522" y2="603" stroke="#eff6ff" strokeWidth="3" />
          <circle cx="507.5" cy="611" r="3.5" fill="#eff6ff" />
          <line x1="493" y1="877" x2="522" y2="877" stroke="#eff6ff" strokeWidth="3" />
          <circle cx="507.5" cy="869" r="3.5" fill="#eff6ff" />
          <text
            transform="translate(507 740) rotate(-90)"
            textAnchor="middle"
            fill="#eff6ff"
            fontSize="13"
            fontWeight="700"
            letterSpacing="1"
            stroke="#2f6fb5"
            strokeWidth="4"
            paintOrder="stroke"
          >
            LOSA DE VÓLEY Y BÁSQUET
          </text>

          <rect x="150" y="890" width="714" height="165" fill="#3f9d4e" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => (
            <rect
              key={i}
              x={150 + i * 51}
              y="890"
              width="51"
              height="165"
              fill="#ffffff"
              opacity={i % 2 === 0 ? 0.05 : 0}
            />
          ))}
          <rect
            x="150"
            y="890"
            width="714"
            height="165"
            fill="none"
            stroke="#dcfce7"
            strokeWidth="2.5"
          />
          <rect
            x="158"
            y="898"
            width="698"
            height="149"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <line x1="507" y1="898" x2="507" y2="1047" stroke="#f0fdf4" strokeWidth="1.5" opacity="0.85" />
          <circle
            cx="507"
            cy="972"
            r="26"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <circle cx="507" cy="972" r="2.5" fill="#f0fdf4" opacity="0.85" />
          <rect
            x="158"
            y="928"
            width="63"
            height="89"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <rect
            x="793"
            y="928"
            width="63"
            height="89"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <rect
            x="158"
            y="952"
            width="21"
            height="40"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <rect
            x="835"
            y="952"
            width="21"
            height="40"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <circle cx="200" cy="972" r="2.5" fill="#f0fdf4" opacity="0.85" />
          <circle cx="814" cy="972" r="2.5" fill="#f0fdf4" opacity="0.85" />
          <path
            d="M 221 944 A 35 35 0 0 1 221 1000"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <path
            d="M 793 944 A 35 35 0 0 0 793 1000"
            fill="none"
            stroke="#f0fdf4"
            strokeWidth="1.5"
            opacity="0.85"
          />
          <text
            x="507"
            y="978"
            textAnchor="middle"
            fill="#f0fdf4"
            fontSize="15"
            fontWeight="700"
            letterSpacing="1"
            stroke="#3f9d4e"
            strokeWidth="4"
            paintOrder="stroke"
          >
            LOSA DEPORTIVA
          </text>

          <Flecha x={284} y={630} largo={250} dir="down" />
          <Flecha x={440} y={566} largo={120} dir="right" />
          <Flecha x={731} y={610} largo={270} dir="down" />

          <text x="740" y="570" fill="#94a3b8" fontSize="10" fontWeight="800" letterSpacing="1">
            SENTIDO ÚNICO
          </text>

          <g stroke="#ef4444" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="16" y1="566" x2="150" y2="566" strokeWidth="9" />
            <path d="M 132 548 L 160 566 L 132 584" strokeWidth="9" />
            <path d="M 166 568 C 200 584 250 590 284 612" strokeWidth="5" strokeDasharray="12 9" />
          </g>
          <text x="14" y="548" fill="#f87171" fontSize="12" fontWeight="800" letterSpacing="0.5">
            ENTRADA VEHICULAR
          </text>

          <rect x="150" y="556" width="7" height="20" rx="1.5" fill="#94a3b8" />
          <line x1="155" y1="566" x2="196" y2="566" stroke="#f1f5f9" strokeWidth="5" strokeLinecap="round" />
          <line
            x1="155"
            y1="566"
            x2="196"
            y2="566"
            stroke="#ef4444"
            strokeWidth="5"
            strokeDasharray="10 10"
          />

          <rect
            x="156"
            y="614"
            width="27"
            height="48"
            rx="3"
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <rect
            x="190"
            y="614"
            width="27"
            height="48"
            rx="3"
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <rect x="151" y="606" width="33" height="9" rx="2" fill="#c8102e" />
          <rect x="185" y="606" width="33" height="9" rx="2" fill="#c8102e" />
          <rect x="161" y="626" width="17" height="12" rx="2" fill="#334155" />
          <rect x="195" y="626" width="17" height="12" rx="2" fill="#334155" />

          <text x="210" y="570" fill="#f8fafc" fontSize="13" fontWeight="800" letterSpacing="1.5" opacity="0.9">
            ZONA A
          </text>
          <text x="340" y="570" fill="#f8fafc" fontSize="13" fontWeight="800" letterSpacing="1.5" opacity="0.9">
            ZONA B
          </text>
          <text x="620" y="570" fill="#f8fafc" fontSize="13" fontWeight="800" letterSpacing="1.5" opacity="0.9">
            ZONA C
          </text>

          {plazas.map((p) => (
            <PlazaMapa
              key={p.id}
              plaza={p}
              onPlaza={onPlaza}
              seleccionada={seleccion === p.id}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
