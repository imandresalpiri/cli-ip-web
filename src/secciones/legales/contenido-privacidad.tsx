import Link from 'next/link'
import type { Ajustes } from '@/entities/ajustes/tipos'
import { construirEnlaceWhatsApp } from '@/shared/whatsapp'
import { CajaAviso } from './caja-aviso'

type Props = {
  ajustes: Ajustes | null
}

const SUBTITULO = 'mt-2 text-lg font-semibold text-carbon'
const MENSAJE_DERECHOS = 'Quiero ejercer un derecho sobre mis datos personales.'

/** Alimenta el TOC de `PlantillaLegal` — mismo orden que las secciones de abajo. */
export const SECCIONES_PRIVACIDAD = [
  { id: 'quien-es-responsable-de-tus-datos', titulo: 'Quién es responsable de tus datos' },
  { id: 'que-marco-legal-rige-esta-pagina', titulo: 'Qué marco legal rige esta página' },
  { id: 'que-recogemos-y-de-donde', titulo: 'Qué recogemos, y de dónde' },
  { id: 'para-que-se-usa', titulo: 'Para qué se usa' },
  { id: 'con-quien-se-comparte', titulo: 'Con quién se comparte' },
  { id: 'cuanto-se-conserva', titulo: 'Cuánto se conserva' },
  { id: 'como-ejercer-tus-derechos', titulo: 'Cómo ejercer tus derechos' },
  {
    id: 'datos-de-otras-personas-que-publica-el-sitio',
    titulo: 'Datos de otras personas que publica el sitio',
  },
  { id: 'analitica-de-terceros', titulo: 'Analítica de terceros' },
]

/**
 * `direccion` a veces ya trae la ciudad adentro (así está cargada hoy en la
 * base local): sumar `ciudad` sin más duplicaría «…, Santa Cruz de la Sierra,
 * Santa Cruz de la Sierra». Se suma aparte solo cuando de verdad falta.
 */
function construirDomicilio(ajustes: Ajustes | null): string | null {
  if (ajustes == null) return null
  const { direccion, ciudad } = ajustes
  if (direccion != null && ciudad != null) {
    return direccion.toLowerCase().includes(ciudad.toLowerCase())
      ? direccion
      : `${direccion}, ${ciudad}`
  }
  return direccion ?? ciudad ?? null
}

function SeccionResponsable({ domicilio }: { domicilio: string | null }) {
  return (
    <section id="quien-es-responsable-de-tus-datos">
      <h2 className={SUBTITULO}>Quién es responsable de tus datos</h2>
      <p className="mt-2">
        La razón social y el NIT están arriba, en esta misma página.
        {domicilio ? ` El domicilio es ${domicilio}.` : ''} No hay correo electrónico: el único
        canal de contacto de la empresa es WhatsApp.
      </p>
    </section>
  )
}

function SeccionMarco() {
  return (
    <section id="que-marco-legal-rige-esta-pagina">
      <h2 className={SUBTITULO}>Qué marco legal rige esta página</h2>
      <p className="mt-2">
        Bolivia no tiene, hoy, una ley de protección de datos personales en vigor, ni una autoridad
        de control especializada. Lo que sí existe, y es lo que rige esta página: la Constitución
        reconoce el derecho a la privacidad, la intimidad y la propia imagen (art. 21 inc. 2), y la
        Acción de Protección de Privacidad (art. 130) permite pedir conocer, rectificar o eliminar
        los datos que un archivo, público o privado, tenga registrados sobre vos. La Ley 453 de
        Derechos de las Usuarias y Consumidores, en su art. 40 inc. f, exige a todo proveedor
        adoptar mecanismos que protejan el secreto y la confidencialidad de la información, y esta
        empresa es proveedora en el sentido de esa ley.
      </p>
    </section>
  )
}

function SeccionRecopilacion() {
  return (
    <section id="que-recogemos-y-de-donde">
      <h2 className={SUBTITULO}>Qué recogemos, y de dónde</h2>
      <p className="mt-2">
        Desde el sitio, lo único que se registra es un identificador aleatorio en una cookie
        técnica, sin nombre, sin teléfono y sin correo: no hay un solo formulario en el sitio. El
        detalle completo de esa cookie está en la{' '}
        <Link href="/legales/cookies" className="underline">
          política de cookies
        </Link>
        .
      </p>
      <p className="mt-2">
        Por fuera del sitio: si escribís por WhatsApp, ahí sí entregás lo que quieras escribir,
        incluido tu número, y eso lo ve Meta, no este sitio. El sitio no recibe ni guarda ese
        mensaje: solo registra que el botón se tocó, con qué código de referencia y con qué
        vehículo, si corresponde.
      </p>
    </section>
  )
}

function SeccionFinalidad() {
  return (
    <section id="para-que-se-usa">
      <h2 className={SUBTITULO}>Para qué se usa</h2>
      <p className="mt-2">
        Dos finalidades, y ninguna otra: que te siga atendiendo el mismo asesor si volvés, por un
        tiempo determinado por configuración, y una medición agregada propia —cuántas visitas hay,
        qué vehículos se miran— que no identifica a nadie.
      </p>
    </section>
  )
}

function SeccionComparticion() {
  return (
    <section id="con-quien-se-comparte">
      <h2 className={SUBTITULO}>Con quién se comparte</h2>
      <p className="mt-2">
        Dos proveedores hacen posible el sitio: Supabase guarda la información como encargado del
        tratamiento, y Vercel lo aloja. Ninguno de los dos usa tus datos para nada propio. Si abrís
        WhatsApp desde el botón de contacto, a partir de ahí interviene Meta, que ve tu número y
        rige con su propia política.
      </p>
      <p className="mt-2">
        Los dos proveedores operan fuera de Bolivia. [sin verificar] en qué país o región exactos:
        esta página no lo va a afirmar hasta confirmarlo, porque un país equivocado en una política
        de privacidad es peor que no decirlo.
      </p>
    </section>
  )
}

function SeccionConservacion() {
  return (
    <section id="cuanto-se-conserva">
      <h2 className={SUBTITULO}>Cuánto se conserva</h2>
      <p className="mt-2">
        Los eventos de medición se conservan 12 meses desde que se generan, y después se eliminan.
        Las solicitudes de contacto no se eliminan nunca —es un registro comercial, no solo una
        medición—, pero a los 12 meses se anonimiza el identificador de visitante en las que nunca
        llegaron a vincularse con un contacto real.
      </p>
      <p className="mt-2">
        Estos son los plazos que rigen, y ya corren solos: dos tareas programadas los ejecutan, una
        que borra los eventos de medición y otra que anonimiza el identificador de las solicitudes
        que nunca se vincularon a un contacto real. [sin verificar] si el Código de Comercio
        boliviano exige conservar las solicitudes de contacto, que son un registro comercial, por
        más tiempo del que describe esta página.
      </p>
    </section>
  )
}

function CanalDerechos({ whatsapp }: { whatsapp: string | null }) {
  if (whatsapp == null) {
    return (
      <div className="mt-2">
        <CajaAviso>
          Falta cargar el WhatsApp de contacto en la configuración. Esta sección se completa cuando
          ese dato exista.
        </CajaAviso>
      </div>
    )
  }

  return (
    <p className="mt-2">
      El canal es uno solo:{' '}
      <a
        href={construirEnlaceWhatsApp(whatsapp, MENSAJE_DERECHOS)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        escribir por WhatsApp
      </a>
      . Responde el área de atención al cliente, en un máximo de 15 días hábiles para responder tu
      pedido —no necesariamente para resolverlo del todo.
    </p>
  )
}

function SeccionDerechos({ whatsapp }: { whatsapp: string | null }) {
  return (
    <section id="como-ejercer-tus-derechos">
      <h2 className={SUBTITULO}>Cómo ejercer tus derechos</h2>
      <p className="mt-2">
        Podés pedir conocer, rectificar o eliminar los datos que tenemos sobre vos, en los términos
        del art. 130 de la Constitución.
      </p>
      <CanalDerechos whatsapp={whatsapp} />
      <p className="mt-2">
        Hoy ese pedido se atiende de forma manual, sin un botón dentro del sitio que borre datos por
        sí solo: la cookie que te identifica no está firmada, y una ruta automática que borrara por
        ese identificador dejaría borrar datos ajenos con solo copiarlo.
      </p>
      <p className="mt-2">
        Sin pedir nada, también podés actuar vos mismo: la cookie vence sola al año de la última
        visita, y si borrás las cookies de tu navegador el identificador desaparece en el acto —lo
        que no borra son las filas ya escritas con ese identificador antes de borrarlo, que siguen
        el procedimiento manual de arriba.
      </p>
    </section>
  )
}

function SeccionTerceros() {
  return (
    <section id="datos-de-otras-personas-que-publica-el-sitio">
      <h2 className={SUBTITULO}>Datos de otras personas que publica el sitio</h2>
      <p className="mt-2">
        El sitio publica el perfil de los asesores que atienden: nombre, foto, cargo,
        especialidades, antigüedad y sus redes, cuando los cargan. Es información laboral que cada
        asesor elige mostrar; su WhatsApp no se publica en ninguna página, solo llega en la
        respuesta al tocar el botón de contacto.
      </p>
    </section>
  )
}

function SeccionAnalitica() {
  return (
    <section id="analitica-de-terceros">
      <h2 className={SUBTITULO}>Analítica de terceros</h2>
      <p className="mt-2">
        Hoy no hay ninguna. Sin Google Analytics, sin Meta Pixel, sin TikTok: ni la dependencia ni
        el script están en el sitio. Si se suman en el futuro, va a ser recién después de que
        aceptes un aviso, y esta página se actualiza en el mismo cambio que los incorpore.
      </p>
    </section>
  )
}

/**
 * Contenido exclusivo de la política de privacidad. Sale de la sección 6.2 del
 * brief legal y de nada más: sin testimonios (P-18 sigue sin registro de
 * consentimiento en el CRM), sin país de alojamiento (P-20 sigue sin
 * verificarse).
 */
export function ContenidoPrivacidad({ ajustes }: Props) {
  const domicilio = construirDomicilio(ajustes)
  const whatsapp = ajustes?.whatsapp ?? null

  return (
    <article className="flex flex-col gap-8">
      <SeccionResponsable domicilio={domicilio} />
      <SeccionMarco />
      <SeccionRecopilacion />
      <SeccionFinalidad />
      <SeccionComparticion />
      <SeccionConservacion />
      <SeccionDerechos whatsapp={whatsapp} />
      <SeccionTerceros />
      <SeccionAnalitica />
    </article>
  )
}
