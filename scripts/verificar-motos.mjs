const PORT = 9333
const BASE = 'http://localhost:5173'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let seq = 0
const pending = new Map()
const resultados = []
const check = (n, ok, extra = '') =>
  resultados.push(`${ok ? 'OK  ' : 'FALTA'} ${n}${extra ? ' · ' + extra : ''}`)

const res = await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent('about:blank')}`, {
  method: 'PUT',
})
const t = await res.json()
const ws = new WebSocket(t.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m)
    pending.delete(m.id)
  }
})
const send = (method, params = {}) => {
  const id = ++seq
  ws.send(JSON.stringify({ id, method, params }))
  return new Promise((r) => pending.set(id, r))
}
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true })
  return r.result?.result?.value
}

await send('Page.enable')
await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
})
await send('Page.navigate', { url: BASE + '/' })
await sleep(6000)

check(
  'Nivel Zona Motos accesible',
  (await ev(
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && x.textContent.includes('Zona Motos'))
      if (!b) return false
      b.click(); return true
    })()`,
  )) === true,
)
await sleep(1500)

check('Título moto', (await ev(`document.body.innerText.includes('Encuentra tu espacio para moto')`)) === true)
check('Plano Zona Motos', (await ev(`document.body.innerText.includes('Plano 2D · Zona Motos')`)) === true)
check('Fila A-D · 32 plazas', (await ev(`document.body.innerText.includes('Filas A-D · 32 plazas para moto')`)) === true)
check('Botón Asígneme una plaza', (await ev(`document.body.innerText.includes('Asígneme una plaza')`)) === true)
check('Aisle ENTRADA/SALIDA', (await ev(`document.body.innerText.includes('ENTRADA') && document.body.innerText.includes('SALIDA')`)) === true)
check('SENTIDO ÚNICO (fila C)', (await ev(`(document.body.innerText.match(/SENTIDO ÚNICO/g) || []).length >= 1`)) === true)
check(
  'Celdas de moto (A-01..D-08)',
  (await ev(
    `['A-01','A-08','D-01','D-08'].every(c => document.body.innerText.includes(c))`,
  )) === true,
)
check(
  'Reservada con cuenta regresiva visible',
  (await ev(`document.body.innerText.includes('RESERVADO') || /\\d{2}:\\d{2}/.test(document.body.innerText)`)) === true,
)
check('Leyenda con reservado', (await ev(`document.body.innerText.includes('Reservado')`)) === true)
check(
  'Nota de indicadores de moto',
  (await ev(`document.body.innerText.includes('solo se muestran motos')`)) === true,
)

check(
  'Asígneme abre modal',
  (await ev(
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && x.textContent.includes('Asígneme una plaza'))
      if (!b) return false
      b.click(); return true
    })()`,
  )) === true,
)
await sleep(1200)
check('Modal con plaza libre', (await ev(`document.body.innerText.includes('Ocupar Inmediatamente')`)) === true)
check(
  'Cierre de modal',
  (await ev(
    `(() => {
      const b = Array.from(document.querySelectorAll('[role="dialog"] button')).find(x => x.getAttribute('aria-label') === 'Cerrar')
      if (!b) return false
      b.click(); return true
    })()`,
  )) === true,
)
await sleep(600)
check('Modal cerrado', (await ev(`!document.body.innerText.includes('Ocupar Inmediatamente')`)) === true)

// vista cenital
check(
  'Vista cenital alterna',
  (await ev(
    `(() => {
      const b = Array.from(document.querySelectorAll('button')).find(x => x.offsetParent && x.textContent.includes('Vista cenital'))
      if (!b) return false
      b.click(); return true
    })()`,
  )) === true,
)
await sleep(500)
check('Blueprint activo', (await ev(`!!document.querySelector('.blueprint')`)) === true)

console.log('===== ZONA MOTOS =====')
resultados.forEach((r) => console.log(r))
const fallos = resultados.filter((r) => r.startsWith('FALTA'))
console.log(`TOTAL: ${resultados.length - fallos.length}/${resultados.length}`)
ws.close()
process.exit(fallos.length ? 1 : 0)
