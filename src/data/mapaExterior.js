// Plazas del estacionamiento exterior (vista cenital del campus UTP).
// Coordenadas en el sistema del SVG del mapa (viewBox 0 0 864 1176).

function generarSerie({ prefijo, desde, hasta, x, y, w, h, pasoX = 0, pasoY = 0, sector, fila }) {
  const plazas = []
  for (let n = desde; n <= hasta; n++) {
    const i = n - desde
    plazas.push({
      codigo: `${prefijo}-${String(n).padStart(2, '0')}`,
      sector,
      fila,
      x: x + i * pasoX,
      y: y + i * pasoY,
      w,
      h,
    })
  }
  return plazas
}

export const MAPA_EXTERIOR = [
  // Zona A · fila horizontal alineada al borde del Pabellón UTP
  ...generarSerie({
    prefijo: 'A',
    desde: 1,
    hasta: 24,
    x: 190,
    y: 472,
    w: 25,
    h: 70,
    pasoX: 27,
    sector: 'A',
    fila: 'A1',
  }),
  // Zona A · pegada a la pista (costado izquierdo)
  ...generarSerie({
    prefijo: 'A',
    desde: 25,
    hasta: 33,
    x: 156,
    y: 670,
    w: 84,
    h: 22,
    pasoY: 24,
    sector: 'A',
    fila: 'A2',
  }),
  // Zona B · pegada a la losa de vóley (costado derecho del pasillo)
  ...generarSerie({
    prefijo: 'B',
    desde: 1,
    hasta: 11,
    x: 328,
    y: 606,
    w: 84,
    h: 22,
    pasoY: 24,
    sector: 'B',
    fila: 'B1',
  }),
  // Zona C · pegada a la losa de vóley (costado izquierdo del pasillo)
  ...generarSerie({
    prefijo: 'C',
    desde: 1,
    hasta: 12,
    x: 603,
    y: 598,
    w: 84,
    h: 22,
    pasoY: 24,
    sector: 'C',
    fila: 'C1',
  }),
  // Zona C · pegada al borde derecho del estacionamiento
  ...generarSerie({
    prefijo: 'C',
    desde: 13,
    hasta: 24,
    x: 775,
    y: 598,
    w: 85,
    h: 22,
    pasoY: 24,
    sector: 'C',
    fila: 'C2',
  }),
]
