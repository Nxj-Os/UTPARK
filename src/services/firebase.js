import { initializeApp } from 'firebase/app'
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import { generarPlazasUTP } from '../data/plazas'

const firebaseConfig = {
  apiKey: 'AIzaSyDOLsqJfE6dVXivYB7gsuteuywo824T4YY',
  authDomain: 'utpark-utp.firebaseapp.com',
  projectId: 'utpark-utp',
  storageBucket: 'utpark-utp.firebasestorage.app',
  messagingSenderId: '721332979045',
  appId: '1:721332979045:web:3e803b6afce205d9b20d8c',
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export const COLLECCION_PLAZAS = 'plazas'
export const COLLECCION_TICKETS = 'tickets'

export function suscribirPlazas(onDatos, onError) {
  return onSnapshot(
    collection(db, COLLECCION_PLAZAS),
    (snapshot) => {
      const plazas = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      onDatos(plazas)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function actualizarPlaza(id, datos) {
  await setDoc(
    doc(db, COLLECCION_PLAZAS, id),
    { ...datos, actualizadoEn: Date.now() },
    { merge: true },
  )
}

export function suscribirTickets(onDatos, onError) {
  return onSnapshot(
    collection(db, COLLECCION_TICKETS),
    (snapshot) => {
      const tickets = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      onDatos(tickets)
    },
    (error) => {
      if (onError) onError(error)
    },
  )
}

export async function guardarTicket(ticket) {
  await setDoc(
    doc(db, COLLECCION_TICKETS, ticket.id),
    { ...ticket, actualizadoEn: Date.now() },
    { merge: true },
  )
}

export async function coleccionVacia() {
  const snap = await getDocs(collection(db, COLLECCION_PLAZAS))
  return snap.empty
}

export async function inicializarPlazasUTP() {
  const plazas = generarPlazasUTP()
  const snapshot = await getDocs(collection(db, COLLECCION_PLAZAS))
  const batch = writeBatch(db)
  snapshot.docs.forEach((d) => batch.delete(d.ref))
  plazas.forEach((p) => {
    const { id, ...resto } = p
    batch.set(doc(db, COLLECCION_PLAZAS, id), resto)
  })
  await batch.commit()
  return plazas.length
}

export { app, db }
