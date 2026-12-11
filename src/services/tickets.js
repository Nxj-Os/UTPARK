import { guardarTicket as guardarTicketFB, suscribirTickets as suscribirTicketsFB } from './firebase'

const CLAVE = 'utpark.tickets'

export function leerTicketsLocal() {
  try {
    const raw = localStorage.getItem(CLAVE)
    if (!raw) return []
    const lista = JSON.parse(raw)
    return Array.isArray(lista) ? lista : []
  } catch {
    return []
  }
}

export function escribirTicketsLocal(lista) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista))
  } catch {
    // sin storage disponible
  }
}

export function upsertTicketLocal(ticket) {
  const lista = leerTicketsLocal()
  const i = lista.findIndex((t) => t.id === ticket.id)
  if (i >= 0) lista[i] = { ...lista[i], ...ticket }
  else lista.push(ticket)
  escribirTicketsLocal(lista)
  return lista
}

export function suscribirTicketsLocal(onDatos) {
  onDatos(leerTicketsLocal())
  const manejar = (e) => {
    if (e.key === CLAVE || e.key === null) onDatos(leerTicketsLocal())
  }
  window.addEventListener('storage', manejar)
  return () => window.removeEventListener('storage', manejar)
}

export function suscribirTickets(onDatos, onError) {
  try {
    return suscribirTicketsFB(onDatos, onError)
  } catch (error) {
    if (onError) onError(error)
    return () => {}
  }
}

export async function guardarTicket(ticket) {
  await guardarTicketFB(ticket)
  upsertTicketLocal(ticket)
}

export function guardarTicketLocal(ticket) {
  return upsertTicketLocal(ticket)
}

export function nuevoIdTicket() {
  return `tk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
}

export function generarToken() {
  const bytes = new Uint8Array(6)
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes)
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

export function qrDeIngreso(id, token) {
  return `UTP-ING|${id}|${token}`
}

export function qrDeSalida(id, token) {
  return `UTP-SAL|${id}|${token}`
}

export function parsearQR(texto) {
  const partes = String(texto ?? '').trim().split('|')
  if (partes.length !== 3) return null
  const [tipo, id, token] = partes
  if (tipo !== 'UTP-ING' && tipo !== 'UTP-SAL') return null
  if (!id || !token) return null
  return { tipo, id, token }
}
