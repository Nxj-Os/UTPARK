import { useState } from 'react'
import { Eye, EyeOff, Info, User } from 'lucide-react'
import IlustracionLogin from '../components/IlustracionLogin'
import { iniciarSesion } from '../services/auth'

function LogoUTPClass() {
  return (
    <div className="flex items-center gap-1.5">
      {['U', 'T', 'P'].map((l) => (
        <span
          key={l}
          className="grid h-11 w-11 place-items-center bg-navy text-2xl font-extrabold tracking-tight text-white"
        >
          {l}
        </span>
      ))}
      <span className="ml-1 text-3xl font-extrabold tracking-tight text-navy">
        <span className="text-utp">+</span>park
      </span>
    </div>
  )
}

export default function LoginView({ onExito }) {
  const [codigo, setCodigo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [error, setError] = useState('')

  const enviar = (e) => {
    e.preventDefault()
    const r = iniciarSesion(codigo, clave)
    if (!r.ok) {
      setError(r.error)
      return
    }
    setError('')
    onExito(r.sesion)
  }

  return (
    <div className="grid min-h-screen bg-white md:grid-cols-2">
      <IlustracionLogin />

      <div className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-[440px]">
          <LogoUTPClass />

          <h1 className="mt-7 text-[26px] font-extrabold leading-tight tracking-tight text-navy">
            La nueva experiencia digital de estacionamiento
          </h1>
          <p className="mt-1 text-[22px] font-light leading-tight text-slate-400">
            Cercana, dinámica y flexible
          </p>

          <p className="mt-8 text-sm text-slate-500">
            Ingresa tus datos para <strong className="font-bold text-navy">iniciar sesión.</strong>
          </p>

          <form onSubmit={enviar} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="codigo"
                className="block text-[13px] font-bold text-navy"
              >
                Código UTP
              </label>
              <div className="relative mt-1.5">
                <input
                  id="codigo"
                  type="text"
                  autoComplete="username"
                  spellCheck={false}
                  placeholder="Ingresa tu usuario"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-4 pr-11 text-sm text-navy placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
                <User
                  size={18}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-snug text-slate-500">
                <Info size={14} className="mt-0.5 shrink-0 text-slate-400" />
                <span>
                  Ejemplo de usuario: U23324005 (no digitar el @utp.edu.pe)
                </span>
              </p>
            </div>

            <div>
              <label
                htmlFor="clave"
                className="block text-[13px] font-bold text-navy"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="clave"
                  type={verClave ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Ingresa tu contraseña"
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-4 pr-11 text-sm text-navy placeholder:text-slate-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  onClick={() => setVerClave((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                >
                  {verClave ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[13px] font-medium text-red-600"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                className="text-[13px] font-bold text-blue-600 transition hover:text-blue-700 hover:underline"
                onClick={() =>
                  setError(
                    'Contacta al administrador de UTPARK para restablecer tu contraseña.',
                  )
                }
              >
                Restablecer contraseña
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-3.5 text-sm font-bold text-white shadow-[0_6px_16px_rgba(37,99,235,0.3)] transition hover:bg-blue-700 active:translate-y-px"
            >
              Iniciar sesión
            </button>
          </form>

          <p className="mt-8 text-center text-[11px] font-medium tracking-wide text-slate-400">
            UTPARK · Universidad Tecnológica del Perú
          </p>
        </div>
      </div>
    </div>
  )
}
