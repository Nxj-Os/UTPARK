import { MAPA_EXTERIOR } from './mapaExterior'

export const NIVELES = [
  { id: 'exterior', nombre: 'Exterior', tipo: 'auto', sectores: ['A', 'B', 'C'] },
  { id: 's1', nombre: 'Sótano 1', tipo: 'auto', sectores: ['AB', 'CD', 'EF'] },
  { id: 's2', nombre: 'Sótano 2', tipo: 'auto', sectores: ['AB', 'CD', 'EF'] },
  { id: 'motos', nombre: 'Zona Motos', tipo: 'moto', sectores: ['AD'] },
]

export const SECTOR_ROWS = {
  AB: ['A', 'B'],
  CD: ['C', 'D'],
  EF: ['E', 'F'],
  AD: ['A', 'B', 'C', 'D'],
}

export const COLUMNAS = { auto: 4, moto: 8 }

const LETRAS_PLACA = ['ABC', 'KLM', 'XYZ', 'PQR', 'RST', 'UVW']

export function nombreNivel(id) {
  return NIVELES.find((n) => n.id === id)?.nombre ?? 'Sótano 2'
}

export function configNivel(id) {
  return NIVELES.find((n) => n.id === id) ?? NIVELES[1]
}

export function etiquetaSector(sector) {
  if (sector === 'AD') return 'A-D'
  if (sector.length === 1) return sector
  return `${sector.charAt(0)}-${sector.charAt(1)}`
}

export function codigoDe(id) {
  return id.split('-').slice(1).join('-')
}

export function nivelDe(id) {
  return id.split('-')[0]
}

function placaSemilla(i) {
  const letra = LETRAS_PLACA[i % LETRAS_PLACA.length]
  const num = 100 + ((i * 7) % 890)
  return `${letra}-${num}`
}

function estadoSemilla(nivel, i) {
  switch (nivel) {
    case 's2':
      return i % 4 === 0 ? 'libre' : 'ocupado'
    case 's1':
      return i % 3 === 0 ? 'ocupado' : 'libre'
    case 'exterior':
      if (i % 7 === 3) return 'reservado'
      return i % 2 === 0 ? 'ocupado' : 'libre'
    case 'motos':
      if (i % 11 === 4) return 'reservado'
      return i % 2 === 0 || i % 5 === 1 ? 'ocupado' : 'libre'
    default:
      return 'libre'
  }
}

function construirBase() {
  const base = []
  let idxExterior = 0
  for (const p of MAPA_EXTERIOR) {
    base.push({
      id: `exterior-${p.codigo}`,
      codigo: p.codigo,
      nivel: 'exterior',
      sector: p.sector,
      fila: p.fila,
      tipo: 'auto',
      idxEnNivel: idxExterior++,
      x: p.x,
      y: p.y,
      w: p.w,
      h: p.h,
    })
  }
  for (const nivel of NIVELES) {
    if (nivel.id === 'exterior') continue
    let idx = 0
    for (const sector of nivel.sectores) {
      for (const fila of SECTOR_ROWS[sector]) {
        for (let c = 1; c <= COLUMNAS[nivel.tipo]; c++) {
          const codigo = `${fila}-${String(c).padStart(2, '0')}`
          base.push({
            id: `${nivel.id}-${codigo}`,
            codigo,
            nivel: nivel.id,
            sector,
            fila,
            tipo: nivel.tipo,
            idxEnNivel: idx,
          })
          idx += 1
        }
      }
    }
  }
  return base
}

export const PLAZAS_BASE = construirBase()

export function generarPlazasUTP() {
  const ahora = Date.now()
  return PLAZAS_BASE.map((b) => {
    const estado = estadoSemilla(b.nivel, b.idxEnNivel)
    const expiraEn =
      estado === 'reservado' ? ahora + (240 + ((b.idxEnNivel * 37) % 360)) * 1000 : null
    const placa = estado === 'libre' ? '' : placaSemilla(b.idxEnNivel)
    return { ...b, estado, placa, expiraEn, actualizadoEn: ahora }
  })
}
