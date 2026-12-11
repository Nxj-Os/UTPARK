import {
  Bell,
  Bike,
  CircleHelp,
  Clock,
  DoorOpen,
  LayoutGrid,
  Lightbulb,
  LogIn,
  Map,
  QrCode,
  ShieldCheck,
  SquareParking,
  Ticket,
  TriangleAlert,
} from 'lucide-react'

const ESTADOS = [
  {
    color: 'bg-emerald-500',
    borde: 'border-emerald-200',
    fondo: 'bg-emerald-50',
    texto: 'text-emerald-700',
    titulo: 'Libre',
    desc: 'Disponible. Puedes reservarla u ocuparla al llegar.',
  },
  {
    color: 'bg-red-500',
    borde: 'border-red-200',
    fondo: 'bg-red-50',
    texto: 'text-red-600',
    titulo: 'Ocupada',
    desc: 'Ya hay un vehículo estacionado. No puedes tomarla.',
  },
  {
    color: 'bg-amber-500',
    borde: 'border-amber-200',
    fondo: 'bg-amber-50',
    texto: 'text-amber-700',
    titulo: 'Reservada',
    desc: 'Apartada por otro usuario con cuenta regresiva de 10 minutos.',
  },
]

function Seccion({ id, num, titulo, Icono, children }) {
  return (
    <section id={id} className="scroll-mt-6">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy text-sm font-extrabold text-white">
          {num}
        </span>
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-[17px] font-extrabold tracking-tight text-navy">
            <Icono size={17} className="text-utp" />
            {titulo}
          </h2>
          <div className="mt-2 space-y-2.5 text-[13px] leading-relaxed text-slate-600">
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

function Paso({ children }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-utp" />
      <span>{children}</span>
    </li>
  )
}

function Nota({ icono: Icono = TriangleAlert, children, tono = 'amber' }) {
  const estilos =
    tono === 'sky'
      ? 'border-sky-200 bg-sky-50 text-sky-800'
      : 'border-amber-200 bg-amber-50 text-amber-800'
  return (
    <div className={`flex gap-2.5 rounded-xl border px-3.5 py-3 text-[12.5px] font-medium ${estilos}`}>
      <Icono size={15} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  )
}

const INDICE = [
  { id: 'sesion', texto: 'Iniciar sesión' },
  { id: 'panel', texto: 'Tu panel' },
  { id: 'niveles', texto: 'Niveles y sectores' },
  { id: 'plano', texto: 'Plano 2D y cenital' },
  { id: 'estados', texto: 'Estados de las plazas' },
  { id: 'acciones', texto: 'Reservar, ocupar, liberar' },
  { id: 'motos', texto: 'Zona de motos' },
  { id: 'aforo', texto: 'Aforo y notificaciones' },
  { id: 'totem', texto: 'Tótem de garita' },
  { id: 'consejos', texto: 'Consejos y preguntas' },
]

export default function AyudaPanel() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-6 py-6 xl:px-8">
      <div className="rounded-2xl border border-line bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-utp/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-utp">
          <CircleHelp size={12} /> CENTRO DE AYUDA
        </span>
        <h1 className="mt-2.5 text-[26px] font-extrabold tracking-tight text-navy">
          Cómo usar UTPARK
        </h1>
        <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-slate-600">
          Guía completa para estudiantes y docentes: desde iniciar sesión hasta reservar tu plaza
          y entrar al estacionamiento con el pase digital del tótem. Lee las secciones en orden
          la primera vez; después usa el índice para ir directo a lo que necesitas.
        </p>

        <nav className="mt-5 flex flex-wrap gap-2">
          {INDICE.map((i, idx) => (
            <a
              key={i.id}
              href={`#${i.id}`}
              className="rounded-full border border-line bg-slate-50 px-3 py-1.5 text-[11px] font-bold text-slate-600 transition hover:border-navy hover:bg-navy hover:text-white"
            >
              {idx + 1}. {i.texto}
            </a>
          ))}
        </nav>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-7 rounded-2xl border border-line bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <Seccion id="sesion" num="1" titulo="Iniciar sesión" Icono={LogIn}>
            <ol className="space-y-2">
              <Paso>
                Abre UTPARK. Verás la pantalla de acceso con dos campos: <b>código UTP</b> y{' '}
                <b>contraseña</b>.
              </Paso>
              <Paso>
                Escribe tu código con el formato <b>U + 8 dígitos</b> (por ejemplo{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-navy">
                  U23324005
                </code>
                ). El sistema valida el formato antes de entrar.
              </Paso>
              <Paso>
                Presiona <b>Ingresar</b>. Tu sesión queda guardada en el navegador, así que la
                próxima vez no tendrás que volver a escribir la contraseña.
              </Paso>
              <Paso>
                Para salir, usa <b>Cerrar sesión</b> en la barra lateral (o en <b>Mi Cuenta</b> en
                el celular).
              </Paso>
            </ol>
            <Nota>
              Si el código o la contraseña no coinciden, aparece un mensaje de error. Verifica que
              el código empiece con <b>U</b> y tenga 8 números.
            </Nota>
          </Seccion>

          <Seccion id="panel" num="2" titulo="Qué hay en tu panel" Icono={LayoutGrid}>
            <p>Al entrar al portal del estudiante ves, de arriba hacia abajo:</p>
            <ol className="space-y-2">
              <Paso>
                <b>Indicador “En vivo”</b> y el botón <b>Actualizar</b>: los datos se sincronizan
                en tiempo real con la base de datos. Si ves “Modo local”, la conexión no está
                disponible y se usan datos de respaldo.
              </Paso>
              <Paso>
                <b>Tarjetas de resumen (KPI)</b>: total de plazas, libres, ocupadas y reservadas
                del nivel seleccionado.
              </Paso>
              <Paso>
                <b>Panel de niveles</b> a la izquierda: cambia entre Exterior, Sótano 1, Sótano 2
                y Zona Motos. Cada nivel muestra sus libres y su porcentaje de ocupación.
              </Paso>
              <Paso>
                <b>Plano 2D</b> a la derecha: el mapa real del estacionamiento con el estado de
                cada plaza en vivo.
              </Paso>
            </ol>
            <Nota icono={ShieldCheck} tono="sky">
              El botón <b>Inicializar plazas</b> solo aparece cuando la colección de plazas está
              vacía. Úsalo una vez para restaurar todas las plazas del campus.
            </Nota>
          </Seccion>

          <Seccion id="niveles" num="3" titulo="Elegir nivel y sector" Icono={Map}>
            <ul className="space-y-2">
              <Paso>
                <b>Exterior</b> · zonas A, B y C al aire libre, junto al Pabellón UTP y las losas
                deportivas. Se muestra completo, sin dividir en sectores.
              </Paso>
              <Paso>
                <b>Sótano 1</b> y <b>Sótano 2</b> · estacionamiento techado, dividido en sectores
                AB, CD y EF. Cambia de sector con las pestañas superiores del plano.
              </Paso>
              <Paso>
                <b>Zona Motos</b> · solo plazas para moto, filas A a D, con el botón “Asígneme una
                plaza”.
              </Paso>
            </ul>
            <p>
              En pantallas pequeñas el selector de niveles aparece como una barra horizontal
              encima del plano.
            </p>
          </Seccion>

          <Seccion id="plano" num="4" titulo="Leer el plano 2D y la vista cenital" Icono={SquareParking}>
            <ol className="space-y-2">
              <Paso>
                <b>Vista de filas</b> (por defecto): las plazas aparecen organizadas por fila
                (A, B, C…) separadas por pasillos con flecha de <b>sentido único</b>.
              </Paso>
              <Paso>
                <b>Vista cenital</b>: presiona el botón <b>“Vista cenital”</b> para ver el mapa
                real del campus: Pabellón UTP, losa de vóley, losa deportiva, calles, entrada
                vehicular con su barrera y las zonas A, B y C. Ideal para ubicarte antes de
                conducir.
              </Paso>
              <Paso>
                Las <b>flechas blancas</b> indican el sentido de circulación: siempre circula
                por el pasillo central, entre los estacionamientos, nunca por los costados.
              </Paso>
              <Paso>
                En el exterior, la <b>entrada vehicular</b> está sobre C. Cortez del Reyno y la
                salida sobre Av. Simón Bolívar.
              </Paso>
            </ol>
            <Nota icono={Lightbulb} tono="sky">
              Toca cualquier plaza del plano para ver su ficha. En el tótem, tocar la plaza la
              selecciona directamente como tu lugar de estacionamiento.
            </Nota>
          </Seccion>

          <Seccion id="estados" num="5" titulo="Estados de las plazas" Icono={Clock}>
            <p>Cada plaza tiene un color y una etiqueta que cambian en tiempo real:</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {ESTADOS.map((e) => (
                <div key={e.titulo} className={`rounded-xl border p-3.5 ${e.borde} ${e.fondo}`}>
                  <span className="flex items-center gap-2 text-[13px] font-extrabold ${e.texto}">
                    <span className={`h-2.5 w-2.5 rounded-full ${e.color}`} />
                    {e.titulo}
                  </span>
                  <p className="mt-1.5 text-[12px] leading-snug text-slate-600">{e.desc}</p>
                </div>
              ))}
            </div>
            <p>
              Las plazas <b>reservadas</b> muestran una cuenta regresiva en vivo (mm:ss). Cuando
              llega a cero, la plaza se libera automáticamente y vuelve a estar disponible.
            </p>
          </Seccion>

          <Seccion id="acciones" num="6" titulo="Reservar, ocupar y liberar" Icono={Ticket}>
            <ol className="space-y-2">
              <Paso>
                Toca una <b>plaza libre</b> en el plano o en la cuadrícula. Se abre la ficha de la
                plaza con su código, nivel, fila y estado.
              </Paso>
              <Paso>
                Elige una acción:
                <ul className="mt-1.5 space-y-1.5 pl-5">
                  <li className="flex gap-2">
                    <span className="text-amber-600">•</span>
                    <span>
                      <b>Reservar 10 min</b>: aparta la plaza y genera un ticket con QR. Si no
                      llegas en 10 minutos, se libera sola.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-red-500">•</span>
                    <span>
                      <b>Check-in</b>: al apartar recibes un QR; escanéalo en el tótem para marcar
                      la plaza como ocupada con tu placa.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-emerald-600">•</span>
                    <span>
                      <b>Liberar</b>: deja la plaza disponible. Solo puedes liberarla si es de{' '}
                      <b>tu vehículo</b> (una plaza activa por coche); en el tótem liberas con tu
                      QR de salida o con el código de tu placa.
                    </span>
                  </li>
                </ul>
              </Paso>
              <Paso>
                Desde <b>Mi Cuenta</b> (celular) puedes ver tu ticket activo, el código de la
                plaza, la placa y la cuenta regresiva de la reserva.
              </Paso>
            </ol>
            <Nota>
              Reservar no estaciona tu auto: es un tiempo límite para llegar. Si sabes que vas a
              tardar, libera la reserva para no bloquear la plaza.
            </Nota>
          </Seccion>

          <Seccion id="motos" num="7" titulo="Zona de motos" Icono={Bike}>
            <ol className="space-y-2">
              <Paso>En el panel de niveles, selecciona <b>Zona Motos</b>.</Paso>
              <Paso>
                Presiona <b>“Asígneme una plaza”</b> y el sistema te asigna la primera plaza
                libre de la zona.
              </Paso>
              <Paso>
                También puedes tocar una plaza libre específica. Solo se muestran plazas para
                moto y sus indicadores corresponden únicamente a esta zona.
              </Paso>
            </ol>
          </Seccion>

          <Seccion id="aforo" num="8" titulo="Aforo general y notificaciones" Icono={Bell}>
            <ol className="space-y-2">
              <Paso>
                <b>Aforo general</b>: en el celular está en la pestaña inferior “Aforo General”.
                Muestra una barra por cada nivel con libres/total y porcentaje de ocupación.
              </Paso>
              <Paso>
                El color de la barra avisa la saturación: <b className="text-emerald-600">verde</b>{' '}
                despejado, <b className="text-amber-600">ámbar</b> medio,{' '}
                <b className="text-red-500">rojo</b> casi lleno.
              </Paso>
              <Paso>
                <b>Campana de notificaciones</b> (arriba a la derecha): avisos de plazas liberadas,
                reservas por vencer, cambios de aforo y accesos habilitados.
              </Paso>
            </ol>
          </Seccion>

          <Seccion id="totem" num="9" titulo="Ingresar por el tótem de garita" Icono={QrCode}>
            <ol className="space-y-2">
              <Paso>
                Al llegar a la garita, en el tótem elige tu <b>nivel</b> y toca una{' '}
                <b>plaza libre</b> en el mapa 2D para ubicarte.
              </Paso>
              <Paso>
                Escribe la <b>placa</b> de tu vehículo y presiona{' '}
                <b>“Confirmar y Levantar Tranquera”</b>.
              </Paso>
              <Paso>
                Verás la animación de la tranquera subiendo y luego tu <b>pase digital</b> con QR,
                código de plaza, nivel, placa y hora. Muestra el QR al vigilante si te lo piden.
              </Paso>
              <Paso>
                El pase es <b>válido solo para hoy</b>. Cuando termines, presiona “Nuevo ingreso”
                para que el tótem quede listo para la siguiente persona.
              </Paso>
            </ol>
            <Nota icono={DoorOpen} tono="sky">
              El tótem usa el mismo mapa 2D que el portal del estudiante, así que la plaza que
              ves en tu celular es exactamente la misma que verás en la garita.
            </Nota>
          </Seccion>

          <Seccion id="consejos" num="10" titulo="Consejos y preguntas frecuentes" Icono={Lightbulb}>
            <div className="space-y-3">
              <div className="rounded-xl border border-line bg-slate-50 p-4">
                <p className="text-[13px] font-extrabold text-navy">
                  ¿El plano no se ve actualizado?
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  Pulsa <b>Actualizar</b> o <b>Sincronizar</b>. Si el indicador dice “Modo local”,
                  la conexión a la base de datos no está disponible: los cambios se guardan en este
                  dispositivo hasta recuperar la conexión.
                </p>
              </div>

              <div className="rounded-xl border border-line bg-slate-50 p-4">
                <p className="text-[13px] font-extrabold text-navy">
                  ¿Puedo reservar una plaza que no está libre?
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  No. Solo se pueden reservar u ocupar plazas en estado <b>Libre</b>. Si la plaza
                  está ocupada o reservada, el sistema te avisará.
                </p>
              </div>

              <div className="rounded-xl border border-line bg-slate-50 p-4">
                <p className="text-[13px] font-extrabold text-navy">
                  ¿Cuánto tiempo dura mi reserva?
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  <b>10 minutos</b>. Si no confirmas tu llegada, la plaza se libera
                  automáticamente y vuelve a aparecer en verde para los demás.
                </p>
              </div>

              <div className="rounded-xl border border-line bg-slate-50 p-4">
                <p className="text-[13px] font-extrabold text-navy">
                  ¿Cómo me estaciono en el exterior?
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  Entra por C. Cortez del Reyno, levanta la tranquera en el tótem y circula por el
                  pasillo central: las plazas de la <b>Zona A</b> quedan pegadas a la pista, las de
                  la <b>Zona B</b> junto a la losa de vóley y las de la <b>Zona C</b> entre la losa
                  y el borde derecho. La salida es por Av. Simón Bolívar.
                </p>
              </div>

              <div className="rounded-xl border border-line bg-slate-50 p-4">
                <p className="text-[13px] font-extrabold text-navy">
                  ¿Necesito el celular para entrar?
                </p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
                  No. Puedes hacer todo el proceso en el tótem de la garita: elegir nivel, tocar la
                  plaza en el mapa, escribir la placa y levantar la tranquera.
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-3 rounded-xl border border-utp/30 bg-utp/5 p-4">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-utp" />
              <p className="text-[12.5px] leading-relaxed text-slate-700">
                <b>Recuerda:</b> circula a velocidad baja, respeta las flechas de sentido único y
                libera tu plaza cuando termines de usarla. Así todos encontramos lugar.
              </p>
            </div>
          </Seccion>
        </div>

        <aside className="h-max rounded-2xl border border-line bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:sticky lg:top-6">
          <p className="text-[10px] font-extrabold tracking-[0.14em] text-slate-400">
            EN ESTA GUÍA
          </p>
          <ol className="mt-3 space-y-1.5">
            {INDICE.map((i, idx) => (
              <li key={i.id}>
                <a
                  href={`#${i.id}`}
                  className="flex gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-navy"
                >
                  <span className="font-extrabold text-utp">{idx + 1}</span>
                  {i.texto}
                </a>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-xl bg-navy p-3.5">
            <p className="text-[11px] font-extrabold text-white">¿No resolviste tu duda?</p>
            <p className="mt-1 text-[11.5px] leading-snug text-slate-400">
              Acércate a Vigilancia de Campus o escribe a soporte@utp.edu.pe con tu código UTP.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
