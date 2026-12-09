import { useCallback, useEffect, useState } from 'react'
import EcosystemSwitcher from './components/EcosystemSwitcher'
import PlazaModal from './components/PlazaModal'
import TicketModal from './components/TicketModal'
import { ToastContainer } from './context/UTPARKContext'
import { cerrarSesion, leerSesion } from './services/auth'
import AdminView from './views/AdminView'
import LoginView from './views/LoginView'
import StudentView from './views/StudentView'
import TotemView from './views/TotemView'

function rutaActual() {
  const p = window.location.pathname
  if (p.startsWith('/totem')) return 'totem'
  if (p.startsWith('/admin')) return 'admin'
  return 'app'
}

function App() {
  const [sesion, setSesion] = useState(leerSesion)
  const [vista, setVista] = useState(rutaActual)

  useEffect(() => {
    const manejar = () => setVista(rutaActual())
    window.addEventListener('popstate', manejar)
    return () => window.removeEventListener('popstate', manejar)
  }, [])

  const navegar = useCallback((ruta) => {
    window.history.pushState({}, '', ruta)
    setVista(rutaActual())
    window.scrollTo({ top: 0 })
  }, [])

  const cerrar = useCallback(() => {
    cerrarSesion()
    setSesion(null)
  }, [])

  if (!sesion) {
    return <LoginView onExito={setSesion} />
  }

  return (
    <>
      {vista === 'totem' ? (
        <TotemView />
      ) : vista === 'admin' ? (
        <AdminView />
      ) : (
        <StudentView onCerrarSesion={cerrar} />
      )}

      <EcosystemSwitcher actual={vista} onNavigate={navegar} />
      <PlazaModal />
      <TicketModal />
      <ToastContainer />
    </>
  )
}

export default App
