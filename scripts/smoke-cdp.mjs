const PORT = 9333
const BASE = 'http://localhost:5173'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let seq = 0
const pending = new Map()
const errores = []

async function crearTarget(url) {
  const res = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(url)}`, {
    method: 'PUT',
  })
  return res.json()
}

function conectar(wsUrl) {
  const ws = new WebSocket(wsUrl)
  const cola = []
  let listo = false
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg)
      pending.delete(msg.id)
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errores.push('EXCEPCIÓN: ' + JSON.stringify(msg.params.exceptionDetails?.text || msg.params).slice(0, 300))
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry?.level === 'error') {
      errores.push('LOG: ' + String(msg.params.entry.text).slice(0, 300))
    } else {
      cola.push(msg)
    }
  })
  return new Promise((resolve) => {
    ws.addEventListener('open', () => {
      listo = true
      resolve({ ws, cola, listo })
    })
  })
}

function enviar(ws, method, params = {}) {
  const id = ++seq
  ws.send(JSON.stringify({ id, method, params }))
  return new Promise((resolve) => {
    pending.set(id, resolve)
    setTimeout(() => {
      if (pending.has(id)) {
        pending.delete(id)
        resolve({ error: 'timeout ' + method })
      }
    }, 15000)
  })
}

async function evaluar(ws, expression) {
  const r = await enviar(ws, 'Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  })
  if (r.result?.exceptionDetails) return { error: JSON.stringify(r.result.exceptionDetails).slice(0, 300) }
  return r.result?.result?.value
}

async function esperar(ws, expression, tiempoMs = 8000) {
  const inicio = Date.now()
  while (Date.now() - inicio < tiempoMs) {
    const v = await evaluar(ws, expression)
    if (v === true || v === 1) return { ok: true, ms: Date.now() - inicio }
    await sleep(300)
  }
  return { ok: false, ms: tiempoMs }
}

async function clicSi(ws, expression, tiempoMs = 8000) {
  const inicio = Date.now()
  while (Date.now() - inicio < tiempoMs) {
    const v = await evaluar(ws, expression)
    if (v && v !== 'SIN_BTN' && v !== 'SIN_CELDA' && v !== 'SIN_TAB') return v
    await sleep(300)
  }
  return 'TIMEOUT'
}

const resultados = []
function check(nombre, ok, extra = '') {
  resultados.push(`${ok ? 'OK  ' : 'FALTA'} ${nombre}${extra ? ' · ' + extra : ''}`)
}

// Dibuja el QR guardado en un canvas y lo entrega al <video> del escáner
// como si fuera el stream de la webcam (jsQR lo decodifica del video real).
function scriptInyectarQR(llave) {
  return `(async () => {
    const dataUrl = localStorage.getItem('${llave}')
    if (!dataUrl) return 'SIN_QR'
    const img = await new Promise((res, rej) => {
      const i = new Image()
      i.onload = () => res(i)
      i.onerror = () => rej(new Error('img'))
      i.src = dataUrl
    })
    const c = document.createElement('canvas')
    const m = 64
    c.width = img.width + m * 2
    c.height = img.height + m * 2
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, m, m)
    const video = document.querySelector('video')
    if (!video) return 'SIN_VIDEO'
    video.srcObject = c.captureStream(15)
    try { await video.play() } catch (e) {}
    return 'OK'
  })()`
}

async function asegurarSesion(ws) {
  const enLogin = await evaluar(ws, `!!document.getElementById('codigo')`)
  if (!enLogin) return false
  await evaluar(
    ws,
    `(() => {
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      set.call(document.getElementById('codigo'), 'U23324005')
      document.getElementById('codigo').dispatchEvent(new Event('input', { bubbles: true }))
      set.call(document.getElementById('clave'), 'utpark2026')
      document.getElementById('clave').dispatchEvent(new Event('input', { bubbles: true }))
      return true
    })()`,
  )
  await evaluar(ws, `document.querySelector('form button[type="submit"]').click()`)
  await sleep(1500)
  return true
}

async function main() {
  // cerrar pestañas residuales (sostienen la cámara fake y bloquean getUserMedia)
  try {
    const lista = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
    for (const t of lista) {
      if (t.type === 'page' && t.url.startsWith('http')) {
        await fetch(`http://127.0.0.1:${PORT}/json/close/${t.id}`)
      }
    }
  } catch {
    // sin pestañas que cerrar
  }
  const target = await crearTarget(BASE + '/')
  const { ws } = await conectar(target.webSocketDebuggerUrl)
  await enviar(ws, 'Page.enable')
  await enviar(ws, 'Runtime.enable')
  await enviar(ws, 'Log.enable')

  // ---------- ESCRITORIO: ESTUDIANTE ----------
  await enviar(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await enviar(ws, 'Page.navigate', { url: BASE + '/' })
  await sleep(5000)
  await asegurarSesion(ws)
  await sleep(2500)
  // esperar el snapshot inicial de Firestore (plazas ocupadas visibles)
  await esperar(
    ws,
    `Array.from(document.querySelectorAll('[aria-label^="Plaza "]')).some(x => /ocupado|ocupada/i.test(x.getAttribute('aria-label') || ''))`,
    8000,
  )

  check(
    'Vista estudiante renderiza',
    (await evaluar(ws, `document.body.innerText.includes('Encuentra tu espacio')`)) === true,
  )
  check(
    'KPI de ocupación visible',
    (await evaluar(ws, `/de \\d+ plazas/.test(document.body.innerText)`)) === true,
    await evaluar(ws, `(document.body.innerText.match(/\\d+ de \\d+ plazas/) || ['sin'])[0]`),
  )
  check(
    'Banner estado dinámico',
    (await evaluar(ws, `document.body.innerText.includes('ESTADO:')`)) === true,
    await evaluar(ws, `(document.body.innerText.match(/ESTADO:[^\\n]*/) || ['sin'])[0]`),
  )
  check(
    'Plano con celdas de plaza',
    (await evaluar(
      ws,
      `Array.from(document.querySelectorAll('[aria-label^="Plaza "]')).length > 10`,
    )) === true,
    await evaluar(ws, `String(document.querySelectorAll('[aria-label^="Plaza "]').length)`),
  )
  check(
    'Sin opción "Ocupar Inmediatamente"',
    (await evaluar(ws, `!document.body.innerText.includes('Ocupar Inmediatamente')`)) === true,
  )

  // clic en plaza libre (grid o mapa SVG)
  const clic = await evaluar(
    ws,
    `(() => {
      const celdas = Array.from(document.querySelectorAll('[aria-label^="Plaza "]'))
      const b = celdas.find(x => /LIBRE|disponible/i.test(x.getAttribute('aria-label') || ''))
      if (!b) return 'SIN_CELDA'
      b.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      return 'OK:' + (b.getAttribute('aria-label') || '').slice(0, 24)
    })()`,
  )
  const modalAbierto = await esperar(
    ws,
    `document.body.innerText.includes('Apartar · Micro-Reserva')`,
    6000,
  )
  check('Modal de plaza abre con micro-reserva', modalAbierto.ok, `${clic} (${modalAbierto.ms}ms)`)
  check(
    'Modal no ofrece ocupar directo',
    (await evaluar(ws, `!document.body.innerText.includes('Ocupar Inmediatamente')`)) === true,
  )

  // placa duplicada: bloqueada si esa placa ya tiene una plaza activa
  const placaExistente = await evaluar(
    ws,
    `(() => {
      const t = JSON.parse(localStorage.getItem('utpark.tickets') || '[]').find(x => x.estado === 'reservado' || x.estado === 'ingresado')
      return t ? (t.placa || '') : ''
    })()`,
  )
  if (placaExistente) {
    await evaluar(
      ws,
      `(() => {
        const input = Array.from(document.querySelectorAll('input')).find(i => i.offsetParent && i.placeholder === 'ABC-123')
        if (!input) return 'SIN_INPUT'
        const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
        set.call(input, ${JSON.stringify(placaExistente)})
        input.dispatchEvent(new Event('input', { bubbles: true }))
        return 'OK'
      })()`,
    )
    await sleep(300)
    await evaluar(
      ws,
      `(() => {
        const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Micro-Reserva/.test(x.textContent))
        if (!b) return 'SIN_BTN'
        b.click(); return 'OK'
      })()`,
    )
    const bloqueado = await esperar(ws, `document.body.innerText.includes('ya tiene la plaza')`, 5000)
    check('Apartar bloqueado con placa ya activa', bloqueado.ok, `${placaExistente} (${bloqueado.ms}ms)`)
    await evaluar(
      ws,
      `(() => {
        const b = Array.from(document.querySelectorAll('[aria-label="Cerrar"]')).find(x => x.closest('.toast-in'))
        if (b) b.click()
        return !!b
      })()`,
    )
    await sleep(300)
  } else {
    check('Apartar bloqueado con placa ya activa', true, 'sin placas activas previas')
  }

  // placa fresca para la reserva de este turno
  const placaNueva = 'UTO-' + String(Date.now()).slice(-5)
  await evaluar(
    ws,
    `(() => {
      const input = Array.from(document.querySelectorAll('input')).find(i => i.offsetParent && i.placeholder === 'ABC-123')
      if (!input) return 'SIN_INPUT'
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      set.call(input, ${JSON.stringify(placaNueva)})
      input.dispatchEvent(new Event('input', { bubbles: true }))
      return 'OK'
    })()`,
  )
  await sleep(300)

  // micro-reserva → QR de ingreso real
  const reservar = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Micro-Reserva/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  const ticketAbierto = await esperar(ws, `document.body.innerText.includes('TICKET DE INGRESO')`, 10000)
  check('Ticket de ingreso abre', ticketAbierto.ok, `${reservar} (${ticketAbierto.ms}ms)`)
  check(
    'Cuenta regresiva visible',
    (await evaluar(ws, `/\\d{2}:\\d{2}/.test(document.body.innerText)`)) === true,
    await evaluar(ws, `(document.body.innerText.match(/\\d{2}:\\d{2}/) || ['sin'])[0]`),
  )
  check(
    'QR real renderizado (img data URL)',
    (await evaluar(
      ws,
      `Array.from(document.querySelectorAll('img')).some(i => i.alt && i.alt.startsWith('Código QR') && i.src.startsWith('data:image/png'))`,
    )) === true,
  )
  check(
    'Sin botón "Confirmar Llegada"',
    (await evaluar(ws, `!document.body.innerText.includes('Confirmar Llegada')`)) === true,
  )
  // guardar QR de ingreso para la prueba de escaneo en el tótem
  check(
    'QR de ingreso guardado para escaneo',
    (await evaluar(
      ws,
      `(() => {
        const img = Array.from(document.querySelectorAll('img')).find(i => i.alt && i.alt.includes('UTP-ING') && i.src.startsWith('data:image/png'))
        if (!img) return 'SIN_IMG'
        localStorage.setItem('utpark.qrPrueba', img.src)
        const tickets = JSON.parse(localStorage.getItem('utpark.tickets') || '[]')
        const t = tickets.filter(x => x.estado === 'reservado').slice(-1)[0]
        if (!t) return 'SIN_TICKET'
        localStorage.setItem('utpark.qrPruebaId', t.id)
        return 'OK'
      })()`,
    )) === 'OK',
  )

  // cerrar ticket y abrir "Mi Ticket"
  await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Cancelar Reserva/.test(x.textContent))
      return !!b
    })()`,
  )
  const cerrar = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('[aria-label="Cerrar ticket"]')).find(x => x.offsetParent)
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    5000,
  )
  const ticketCerrado = await esperar(ws, `!document.body.innerText.includes('TICKET DE INGRESO')`, 6000)
  check('Ticket se puede cerrar', ticketCerrado.ok, `${cerrar} (${ticketCerrado.ms}ms)`)

  const abrirMiTicket = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('aside button')).find(x => /Mi Ticket/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    5000,
  )
  const panelTicket = await esperar(ws, `document.body.innerText.includes('Mi Ticket')`, 6000)
  check('Sección "Mi Ticket" en sidebar', panelTicket.ok, `${abrirMiTicket}`)
  check(
    'Ticket guardado con estado pendiente',
    (await evaluar(
      ws,
      `document.body.innerText.includes('PENDIENTE DE INGRESO') || document.body.innerText.includes('PENDIENTE DE SALIDA')`,
    )) === true,
  )

  // plaza ocupada ajena: sin opción de liberar
  const abrirOcupada = await evaluar(
    ws,
    `(() => {
      const mias = JSON.parse(localStorage.getItem('utpark.tickets') || '[]')
        .filter(t => t.estado === 'reservado' || t.estado === 'ingresado')
        .map(t => t.codigo)
      const miPlazaId = localStorage.getItem('utpark.miPlaza')
      if (miPlazaId) mias.push(miPlazaId.split('-').slice(1).join('-'))
      const celdas = Array.from(document.querySelectorAll('[aria-label^="Plaza "]'))
      const b = celdas.find(x => {
        const lab = x.getAttribute('aria-label') || ''
        return /ocupado|ocupada/i.test(lab) && !mias.some(c => c && lab.includes(c))
      })
      if (!b) return 'SIN_OCUPADA'
      b.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      return 'OK:' + (b.getAttribute('aria-label') || '').slice(0, 26)
    })()`,
  )
  const ocupadaInfo = await esperar(
    ws,
    `document.body.innerText.includes('PLAZA DE OTRO USUARIO') || document.body.innerText.includes('CON OTRO USUARIO')`,
    6000,
  )
  check('Plaza ocupada ajena muestra aviso', ocupadaInfo.ok, `${abrirOcupada} (${ocupadaInfo.ms}ms)`)
  check(
    'Sin "Liberar Plaza" en plaza ajena',
    (await evaluar(ws, `!document.body.innerText.includes('Liberar Plaza')`)) === true,
  )
  await evaluar(
    ws,
    `(() => {
      const b = document.querySelector('[role="dialog"] [aria-label="Cerrar"]')
      if (b) b.click()
      return !!b
    })()`,
  )
  await sleep(400)

  // ---------- TÓTEM ----------
  await enviar(ws, 'Page.navigate', { url: BASE + '/totem' })
  await sleep(4500)
  check('Tótem renderiza', (await evaluar(ws, `document.body.innerText.includes('Bienvenido al campus UTP')`)) === true)
  check(
    'Tótem inicia en modo escáner QR',
    (await evaluar(
      ws,
      `document.body.innerText.includes('ESCANEA TU QR DE INGRESO')`,
    )) === true,
  )
  const camaraActiva = await esperar(ws, `document.body.innerText.includes('Cámara activa')`, 12000)
  check('Cámara del tótem activa', camaraActiva.ok, `${camaraActiva.ms}ms`)

  // escaneo real del QR de ingreso: se inyecta el QR como stream de la webcam
  const inyIngreso = await evaluar(ws, scriptInyectarQR('utpark.qrPrueba'))
  check('Inyección de QR de ingreso en el escáner', inyIngreso === 'OK', String(inyIngreso))
  const tranqueScan = await esperar(ws, `document.body.innerText.includes('LEVANTANDO TRANQUERA')`, 10000)
  check('Escaneo QR → levanta tranquilera', tranqueScan.ok, `${tranqueScan.ms}ms`)
  const pase = await esperar(ws, `document.body.innerText.includes('PASE DE INGRESO DIGITAL')`, 12000)
  check('Pase digital generado', pase.ok, `${pase.ms}ms`)
  const paseQR = await esperar(
    ws,
    `document.body.innerText.includes('TU QR DE SALIDA') && Array.from(document.querySelectorAll('img')).some(i => i.alt && i.alt.includes('UTP-SAL') && i.src.startsWith('data:image/png'))`,
    8000,
  )
  check('Pase incluye QR de salida real', paseQR.ok, `${paseQR.ms}ms`)
  const guardarSalida = await evaluar(
    ws,
    `(() => {
      const img = Array.from(document.querySelectorAll('img')).find(i => i.alt && i.alt.includes('UTP-SAL') && i.src.startsWith('data:image/png'))
      if (!img) return 'SIN_IMG'
      localStorage.setItem('utpark.qrPruebaSalida', img.src)
      return 'OK'
    })()`,
  )
  check('QR de salida guardado para escaneo', guardarSalida === 'OK', String(guardarSalida))
  check(
    'Ticket marcado como ingresado',
    (await evaluar(
      ws,
      `(() => {
        const id = localStorage.getItem('utpark.qrPruebaId')
        const t = JSON.parse(localStorage.getItem('utpark.tickets') || '[]').find(x => x.id === id)
        return !!t && t.estado === 'ingresado'
      })()`,
    )) === true,
  )

  // ---------- TÓTEM: ESCANEO DE SALIDA ----------
  const nuevoIngreso1 = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /Nuevo ingreso/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  await sleep(600)
  await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.textContent.trim() === 'SALIDA')
      if (b) b.click()
      return !!b
    })()`,
  )
  const salidaModo = await esperar(
    ws,
    `document.body.innerText.includes('ESCANEA TU QR DE SALIDA')`,
    8000,
  )
  check('Tótem modo salida con escáner QR', salidaModo.ok, `${nuevoIngreso1} (${salidaModo.ms}ms)`)
  const camaraSalida = await esperar(ws, `document.body.innerText.includes('Cámara activa')`, 12000)
  check('Cámara activa en modo salida', camaraSalida.ok, `${camaraSalida.ms}ms`)
  const inySalida = await evaluar(ws, scriptInyectarQR('utpark.qrPruebaSalida'))
  check('Inyección de QR de salida en el escáner', inySalida === 'OK', String(inySalida))
  const salidaOK = await esperar(
    ws,
    `document.body.innerText.includes('PASE DE SALIDA DIGITAL') || document.body.innerText.includes('PLAZA LIBERADA')`,
    12000,
  )
  check('Escaneo QR de salida → pase de salida', salidaOK.ok, `${salidaOK.ms}ms`)
  check(
    'Ticket marcado como salido',
    (await evaluar(
      ws,
      `(() => {
        const id = localStorage.getItem('utpark.qrPruebaId')
        const t = JSON.parse(localStorage.getItem('utpark.tickets') || '[]').find(x => x.id === id)
        return !!t && t.estado === 'salido'
      })()`,
    )) === true,
  )

  // ---------- TÓTEM: SALIDA MANUAL POR PLACA ----------
  // cerrar el pase de salida para volver a la selección
  await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /Nuevo registro de salida/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  await sleep(600)
  const listaManual = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /LISTA MANUAL/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    5000,
  )
  const placaUI = await esperar(
    ws,
    `document.body.innerText.includes('ESCRIBE EL CÓDIGO DE TU PLACA')`,
    5000,
  )
  check('Salida manual pide código de placa', placaUI.ok, `${listaManual} (${placaUI.ms}ms)`)
  check(
    'Sin lista de plazas para liberar a voluntad',
    (await evaluar(ws, `!document.body.innerText.includes('O TOCA TU PLAZA EN LA LISTA')`)) === true,
  )
  await evaluar(
    ws,
    `(() => {
      const input = Array.from(document.querySelectorAll('input')).find(i => i.offsetParent && i.placeholder === 'ABC-123')
      if (!input) return 'SIN_INPUT'
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      set.call(input, 'ZZZ-999')
      input.dispatchEvent(new Event('input', { bubbles: true }))
      return 'OK'
    })()`,
  )
  await sleep(300)
  await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Buscar plaza/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    5000,
  )
  const sinCoincidencia = await esperar(
    ws,
    `document.body.innerText.includes('No hay plazas activas con la placa ZZZ-999')`,
    5000,
  )
  check('Placa inexistente avisa sin liberar', sinCoincidencia.ok, `${sinCoincidencia.ms}ms`)

  // búsqueda positiva con la placa de un ticket activo previo (si existe)
  const placaReal = await evaluar(
    ws,
    `(() => {
      const t = JSON.parse(localStorage.getItem('utpark.tickets') || '[]').find(x => x.estado === 'ingresado')
      return t ? (t.placa || '') : ''
    })()`,
  )
  if (placaReal) {
    await evaluar(
      ws,
      `(() => {
        const input = Array.from(document.querySelectorAll('input')).find(i => i.offsetParent && i.placeholder === 'ABC-123')
        if (!input) return 'SIN_INPUT'
        const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
        set.call(input, ${JSON.stringify(placaReal)})
        input.dispatchEvent(new Event('input', { bubbles: true }))
        return 'OK'
      })()`,
    )
    await sleep(300)
    await clicSi(
      ws,
      `(() => {
        const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Buscar plaza/.test(x.textContent))
        if (!b) return 'SIN_BTN'
        b.click(); return 'OK'
      })()`,
      5000,
    )
    const encontrado = await esperar(ws, `document.body.innerText.includes('PLAZA ENCONTRADA')`, 5000)
    check('Búsqueda por placa encuentra su plaza', encontrado.ok, `${placaReal} (${encontrado.ms}ms)`)
    await evaluar(
      ws,
      `(() => {
        const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && x.textContent.trim() === 'Cancelar')
        if (b) b.click()
        return !!b
      })()`,
    )
    await sleep(400)
  } else {
    check('Búsqueda por placa encuentra su plaza', true, 'sin tickets ingresados previos')
  }

  // ---------- TÓTEM: RESPALDO MANUAL DE ENTRADA ----------
  await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.textContent.trim() === 'ENTRADA')
      if (b) b.click()
      return !!b
    })()`,
  )
  await sleep(600)
  const aManual = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /REGISTRO MANUAL/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    5000,
  )
  await sleep(600)
  check(
    'Tótem lista plazas libres en modo manual',
    (await evaluar(
      ws,
      `Array.from(document.querySelectorAll('button')).some(b => /LIBRE/.test(b.textContent))`,
    )) === true,
    String(aManual),
  )
  const totemClic = await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /LIBRE/.test(x.textContent) && x.className.includes('border-emerald'))
      if (!b) return 'SIN_CELDA'
      b.click(); return 'OK'
    })()`,
  )
  const elegida = await esperar(ws, `document.body.innerText.includes('ELEGIDA')`, 5000)
  check('Tótem selecciona plaza', elegida.ok, `${totemClic} (${elegida.ms}ms)`)
  // placa fresca para el registro manual (una plaza por coche)
  const placaTotem = 'TOT-' + String(Date.now()).slice(-5)
  await evaluar(
    ws,
    `(() => {
      const input = Array.from(document.querySelectorAll('input')).find(i => i.offsetParent && i.value === 'ABC-123')
      if (!input) return 'SIN_INPUT'
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      set.call(input, ${JSON.stringify(placaTotem)})
      input.dispatchEvent(new Event('input', { bubbles: true }))
      return 'OK'
    })()`,
  )
  await sleep(300)
  const confirmar = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => /Confirmar y Levantar Tranquera/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  const tranque = await esperar(ws, `document.body.innerText.includes('LEVANTANDO TRANQUERA')`, 6000)
  check('Tótem levanta tranquilera', tranque.ok, `${confirmar} (${tranque.ms}ms)`)
  const paseManual = await esperar(ws, `document.body.innerText.includes('PASE DE INGRESO DIGITAL')`, 12000)
  check('Pase digital generado (manual)', paseManual.ok, `${paseManual.ms}ms`)

  // ---------- VIGILANCIA ----------
  await enviar(ws, 'Page.navigate', { url: BASE + '/admin' })
  await sleep(4500)
  check('Panel de vigilancia renderiza', (await evaluar(ws, `document.body.innerText.includes('Panel de Vigilancia')`)) === true)
  const totalTarjetas = await evaluar(
    ws,
    `document.querySelectorAll('button').length`,
  )
  check('Tarjetas de plazas presentes', Number(totalTarjetas) > 50, `botones=${totalTarjetas}`)
  check(
    'Firestore en vivo indicado',
    (await evaluar(ws, `document.body.innerText.includes('Firestore en vivo')`)) === true,
  )

  // filtro por estado
  await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.textContent.trim() === 'Libres')
      if (b) b.click()
      return !!b
    })()`,
  )
  await sleep(600)
  check('Filtro por estado funciona', (await evaluar(ws, `document.body.innerText.includes('Mostrando')`)) === true)

  // ---------- MÓVIL ----------
  await enviar(ws, 'Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    mobile: true,
  })
  await enviar(ws, 'Page.navigate', { url: BASE + '/' })
  await sleep(4500)
  check('Móvil: barra inferior visible', (await evaluar(ws, `document.body.innerText.includes('Mapa 2D')`)) === true)
  check('Móvil: KPI compacto', (await evaluar(ws, `document.body.innerText.includes('PLAZAS LIBRES')`)) === true)
  check(
    'Móvil: selector de nivel oscuro',
    (await evaluar(
      ws,
      `/DISPONIBLE|PARCIALMENTE LLENO|LLENO/.test(document.body.innerText)`,
    )) === true,
    await evaluar(ws, `(document.body.innerText.match(/DISPONIBLE|PARCIALMENTE LLENO|LLENO/) || ['sin'])[0]`),
  )
  const tabAforo = await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('nav button')).find(x => /Aforo General/.test(x.textContent))
      if (!b) return 'SIN_TAB'
      b.click(); return 'OK'
    })()`,
  )
  await sleep(700)
  check('Móvil: pestaña Aforo General', (await evaluar(ws, `document.body.innerText.includes('Aforo general por nivel')`)) === true, String(tabAforo))
  const tabCuenta = await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('nav button')).find(x => /Mi Cuenta/.test(x.textContent))
      if (!b) return 'SIN_TAB'
      b.click(); return 'OK'
    })()`,
  )
  await sleep(700)
  check('Móvil: pestaña Mi Cuenta', (await evaluar(ws, `document.body.innerText.includes('VEHÍCULO REGISTRADO')`)) === true, String(tabCuenta))
  check(
    'Móvil: sección Mi Ticket en cuenta',
    (await evaluar(ws, `document.body.innerText.includes('Mi Ticket')`)) === true,
  )

  await enviar(ws, 'Emulation.clearDeviceMetricsOverride')

  console.log('\n===== RESULTADOS =====')
  resultados.forEach((r) => console.log(r))
  console.log('\n===== ERRORES CONSOLA =====')
  console.log(errores.length ? errores.join('\n') : '(ninguno)')

  const fallos = resultados.filter((r) => r.startsWith('FALTA'))
  console.log(`\nTOTAL: ${resultados.length - fallos.length}/${resultados.length} correctos`)
  ws.close()
  process.exit(fallos.length ? 1 : 0)
}

main().catch((e) => {
  console.error('FALLO DEL TEST:', e)
  process.exit(2)
})
