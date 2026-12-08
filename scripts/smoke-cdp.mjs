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

async function main() {
  const target = await crearTarget(BASE + '/')
  const { ws } = await conectar(target.webSocketDebuggerUrl)
  await enviar(ws, 'Page.enable')
  await enviar(ws, 'Runtime.enable')
  await enviar(ws, 'Log.enable')

  // ---------- ESCRITORIO: ESTUDIANTE ----------
  await enviar(ws, 'Page.navigate', { url: BASE + '/' })
  await sleep(5000)

  check(
    'Vista estudiante renderiza',
    (await evaluar(ws, `document.body.innerText.includes('Encuentra tu espacio')`)) === true,
  )
  check(
    'KPI 75% / 18 de 24',
    (await evaluar(ws, `document.body.innerText.includes('18 de 24 plazas')`)) === true,
  )
  check(
    'Banner estado dinámico',
    (await evaluar(ws, `document.body.innerText.includes('PARCIALMENTE LLENO')`)) === true,
  )
  check(
    'Plano con celdas LIBRE',
    (await evaluar(
      ws,
      `Array.from(document.querySelectorAll('button')).some(b => b.offsetParent && /LIBRE/.test(b.textContent))`,
    )) === true,
  )

  // clic en plaza libre
  const clic = await evaluar(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /LIBRE/.test(x.textContent) && /A-|B-|C-|D-|E-|F-/.test(x.textContent))
      if (!b) return 'SIN_CELDA'
      b.click()
      return 'OK:' + b.textContent.trim().slice(0, 12)
    })()`,
  )
  const modalAbierto = await esperar(ws, `document.body.innerText.includes('Ocupar Inmediatamente')`, 6000)
  check('Modal de plaza abre', modalAbierto.ok, `${clic} (${modalAbierto.ms}ms)`)

  // micro-reserva
  const reservar = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Micro-Reserva/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  const ticketAbierto = await esperar(ws, `document.body.innerText.includes('TICKET DE RESERVA')`, 10000)
  check('Ticket digital abre con QR', ticketAbierto.ok, `${reservar} (${ticketAbierto.ms}ms)`)
  check(
    'Cuenta regresiva visible',
    (await evaluar(ws, `/\\d{2}:\\d{2}/.test(document.body.innerText)`)) === true,
    await evaluar(ws, `(document.body.innerText.match(/\\d{2}:\\d{2}/) || ['sin'])[0]`),
  )
  check(
    'QR simulado renderizado',
    (await evaluar(ws, `!!document.querySelector('svg[role="img"]')`)) === true,
  )

  // check-in
  const checkin = await clicSi(
    ws,
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && /Confirmar Llegada/.test(x.textContent))
      if (!b) return 'SIN_BTN'
      b.click(); return 'OK'
    })()`,
    6000,
  )
  const ticketCerrado = await esperar(ws, `!document.body.innerText.includes('TICKET DE RESERVA')`, 8000)
  check('Check-in cierra ticket y ocupa plaza', ticketCerrado.ok, `${checkin} (${ticketCerrado.ms}ms)`)
  check(
    'Toast de check-in visible',
    (await evaluar(ws, `document.body.innerText.includes('Check-in confirmado')`)) === true,
  )

  // ---------- TÓTEM ----------
  await enviar(ws, 'Page.navigate', { url: BASE + '/totem' })
  await sleep(4500)
  check('Tótem renderiza', (await evaluar(ws, `document.body.innerText.includes('Bienvenido al campus UTP')`)) === true)
  check(
    'Tótem lista plazas libres',
    (await evaluar(
      ws,
      `Array.from(document.querySelectorAll('button')).some(b => /LIBRE/.test(b.textContent))`,
    )) === true,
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
  const pase = await esperar(ws, `document.body.innerText.includes('PASE DE INGRESO DIGITAL')`, 12000)
  check('Pase digital generado', pase.ok, `${pase.ms}ms`)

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
  check('Móvil: selector de nivel oscuro', (await evaluar(ws, `document.body.innerText.includes('PARCIALMENTE LLENO')`)) === true)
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
