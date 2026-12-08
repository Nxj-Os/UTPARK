import { initializeApp } from 'firebase/app'
import { collection, doc, getDocs, getFirestore, writeBatch } from 'firebase/firestore'
import { generarPlazasUTP } from '../src/data/plazas.js'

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

const plazas = generarPlazasUTP()
const snap = await getDocs(collection(db, 'plazas'))
const batch = writeBatch(db)
snap.docs.forEach((d) => batch.delete(d.ref))
plazas.forEach((p) => {
  const { id, ...resto } = p
  batch.set(doc(db, 'plazas', id), resto)
})
await batch.commit()

const verificacion = await getDocs(collection(db, 'plazas'))
const estados = {}
verificacion.docs.forEach((d) => {
  const e = d.data().estado
  estados[e] = (estados[e] || 0) + 1
})
console.log('SIEMBRA OK · docs:', verificacion.size, JSON.stringify(estados))
process.exit(0)
