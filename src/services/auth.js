const CLAVE_SESION = 'utpark.sesion'

const CODIGO_UTP = 'U23324005'
const CONTRASENA_UTP = 'utpark2026'

export function esFormatoValido(codigo) {
  return /^U\d{8}$/i.test(String(codigo ?? '').trim())
}

export function iniciarSesion(codigo, contrasena) {
  const cod = String(codigo ?? '').trim().toUpperCase()

  if (!esFormatoValido(cod)) {
    return {
      ok: false,
      error: 'Formato inválido. Usa U seguido de 8 dígitos (ej. U23324005).',
    }
  }

  if (cod !== CODIGO_UTP || String(contrasena ?? '') !== CONTRASENA_UTP) {
    return { ok: false, error: 'Código UTP o contraseña incorrectos.' }
  }

  const sesion = { codigo: cod, iniciadaEn: Date.now() }
  try {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion))
  } catch {
    // sin storage disponible: la sesión vive solo en memoria
  }
  return { ok: true, sesion }
}

export function leerSesion() {
  try {
    const raw = localStorage.getItem(CLAVE_SESION)
    if (!raw) return null
    const sesion = JSON.parse(raw)
    return sesion && sesion.codigo ? sesion : null
  } catch {
    return null
  }
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION)
  } catch {
    // ignorar
  }
}
