import { construirEnlaceWhatsApp } from '@/shared/whatsapp'
import { formatearFechaLegal } from '@/shared/fecha'
import { CajaAviso } from './caja-aviso'

type Props = {
  whatsapp: string | null
  /** Fecha fija de la última revisión — sale de `FECHA_ACTUALIZACION` en la
   * página, la misma que ya se usa para el sello «Actualizado el» y para el
   * `Article` JSON-LD. Nunca se escribe a mano acá adentro: es el único lugar
   * del código donde vive esa fecha. */
  fechaRevision: string
}

const SUBTITULO = 'mt-2 text-lg font-semibold text-carbon'
const MENSAJE_BARRERA = 'Quiero reportar una barrera de accesibilidad en el sitio.'

/** Alimenta el TOC de `PlantillaLegal` — mismo orden que las secciones de abajo. */
export const SECCIONES_ACCESIBILIDAD = [
  { id: 'el-objetivo', titulo: 'El objetivo' },
  {
    id: 'por-que-esta-pagina-no-declara-conformidad',
    titulo: 'Por qué esta página no declara conformidad',
  },
  { id: 'si-te-encontras-con-una-barrera', titulo: 'Si te encontrás con una barrera' },
  { id: 'la-ultima-revision', titulo: 'La última revisión' },
  { id: 'que-se-corrigio-en-esa-revision', titulo: 'Qué se corrigió en esa revisión' },
  {
    id: 'que-sigue-sin-poder-evaluarse-de-forma-automatica',
    titulo: 'Qué sigue sin poder evaluarse de forma automática',
  },
]

function SeccionObjetivo() {
  return (
    <section id="el-objetivo">
      <h2 className={SUBTITULO}>El objetivo</h2>
      <p className="mt-2">
        El objetivo de este sitio es cumplir el nivel AA de las Pautas de Accesibilidad para el
        Contenido Web 2.2 (WCAG 2.2 AA): contraste suficiente, foco visible, navegación por teclado,
        y contenido que un lector de pantalla pueda interpretar.
      </p>
    </section>
  )
}

function SeccionConformidad() {
  return (
    <section id="por-que-esta-pagina-no-declara-conformidad">
      <h2 className={SUBTITULO}>Por qué esta página no declara conformidad</h2>
      <p className="mt-2">
        Esta página dice el objetivo, no un logro alcanzado. No declaramos conformidad con WCAG 2.2
        AA, por dos razones que no van a cambiar solo porque se corrija otro detalle: la herramienta
        con la que revisamos el sitio detecta una fracción de los problemas de accesibilidad, no
        todos, y la revisión la hizo el mismo equipo que construyó el sitio, no un auditor
        independiente sin ese sesgo.
      </p>
    </section>
  )
}

function CanalReporte({ whatsapp }: { whatsapp: string | null }) {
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
        href={construirEnlaceWhatsApp(whatsapp, MENSAJE_BARRERA)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline"
      >
        escribir por WhatsApp
      </a>
      . Responde el área de atención al cliente, en un máximo de 15 días hábiles para responder el
      reporte —no necesariamente para resolver la barrera reportada.
    </p>
  )
}

function SeccionReportar({ whatsapp }: { whatsapp: string | null }) {
  return (
    <section id="si-te-encontras-con-una-barrera">
      <h2 className={SUBTITULO}>Si te encontrás con una barrera</h2>
      <CanalReporte whatsapp={whatsapp} />
    </section>
  )
}

function SeccionRevision({ fechaRevision }: { fechaRevision: string }) {
  return (
    <section id="la-ultima-revision">
      <h2 className={SUBTITULO}>La última revisión</h2>
      <p className="mt-2">
        La última revisión fue el {formatearFechaLegal(fechaRevision)}, con tres métodos combinados:
        una herramienta de revisión automática (axe-core) sobre las páginas principales del sitio
        con datos reales, una lectura manual del código de cada sección, y una medición del
        contraste de color sobre lo que el navegador termina pintando en pantalla, no sobre el valor
        que el código declara.
      </p>
    </section>
  )
}

function SeccionCorregido() {
  return (
    <section id="que-se-corrigio-en-esa-revision">
      <h2 className={SUBTITULO}>Qué se corrigió en esa revisión</h2>
      <p className="mt-2">
        Se corrigieron cuatro problemas de marcado y de estilos: faltaba un enlace para saltar
        directo al contenido sin pasar por la cabecera en cada página, el orden de los encabezados
        de la portada saltaba un nivel, el botón de contacto no mostraba el contraste de color que
        el código pedía por un conflicto de las hojas de estilo, y varios enlaces de navegación
        tenían un área de toque menor a la mínima recomendada. Ninguna corrección cambió el diseño
        del sitio: son ajustes de accesibilidad, no de estética.
      </p>
    </section>
  )
}

function SeccionSinEvaluar() {
  return (
    <section id="que-sigue-sin-poder-evaluarse-de-forma-automatica">
      <h2 className={SUBTITULO}>Qué sigue sin poder evaluarse de forma automática</h2>
      <p className="mt-2">
        Ninguna herramienta automática reemplaza usar el sitio de verdad con la tecnología de
        asistencia que cada persona usa. Todavía no se probó el sitio con un lector de pantalla
        real, ni con el zoom de texto al 200 % o 400 %, ni con la preferencia de movimiento reducido
        activada en un sistema operativo real. Tampoco se recorrió por teclado, de principio a fin,
        la navegación de los filtros del catálogo ni la galería de fotos de una ficha de vehículo.
        Las redes sociales del perfil de un asesor se muestran como texto, no como enlace, cuando
        ese dato existe.
      </p>
    </section>
  )
}

/**
 * Contenido exclusivo de la página de accesibilidad. Redactado para quien
 * visita el sitio, a partir de `docs/ACCESIBILIDAD.md` — ese documento es el
 * insumo interno, con el detalle técnico completo, y no se enlaza desde acá
 * (`.claude/rules/legales.md`).
 */
export function ContenidoAccesibilidad({ whatsapp, fechaRevision }: Props) {
  return (
    <article className="flex flex-col gap-8">
      <SeccionObjetivo />
      <SeccionConformidad />
      <SeccionReportar whatsapp={whatsapp} />
      <SeccionRevision fechaRevision={fechaRevision} />
      <SeccionCorregido />
      <SeccionSinEvaluar />
    </article>
  )
}
