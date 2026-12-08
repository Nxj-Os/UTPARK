import { useMemo } from 'react'

function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export default function QRSimulado({ value = 'UTPARK', size = 168, modules = 25, className = '' }) {
  const cells = useMemo(() => {
    const rand = mulberry32(hashString(String(value)))
    const grid = Array.from({ length: modules }, () => Array(modules).fill(0))
    for (let y = 0; y < modules; y++) {
      for (let x = 0; x < modules; x++) {
        grid[y][x] = rand() > 0.52 ? 1 : 0
      }
    }
    const finder = (ox, oy) => {
      for (let y = -1; y < 8; y++) {
        for (let x = -1; x < 8; x++) {
          const yy = oy + y
          const xx = ox + x
          if (yy < 0 || xx < 0 || yy >= modules || xx >= modules) continue
          if (x === -1 || x === 7 || y === -1 || y === 7) {
            grid[yy][xx] = 0
            continue
          }
          const borde = x === 0 || x === 6 || y === 0 || y === 6
          const nucleo = x >= 2 && x <= 4 && y >= 2 && y <= 4
          grid[yy][xx] = borde || nucleo ? 1 : 0
        }
      }
    }
    finder(0, 0)
    finder(modules - 7, 0)
    finder(0, modules - 7)
    for (let i = 8; i < modules - 8; i++) {
      grid[6][i] = i % 2 === 0 ? 1 : 0
      grid[i][6] = i % 2 === 0 ? 1 : 0
    }
    return grid
  }, [value, modules])

  const rectas = []
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (cells[y][x]) rectas.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${modules} ${modules}`}
      className={className}
      role="img"
      aria-label={`Código QR simulado ${value}`}
      shapeRendering="crispEdges"
    >
      <rect width={modules} height={modules} fill="#ffffff" />
      <g fill="#0B1120">{rectas}</g>
    </svg>
  )
}
