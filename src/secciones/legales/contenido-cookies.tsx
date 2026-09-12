import { TablaCookies } from './tabla-cookies'

const SUBTITULO = 'mt-2 text-lg font-semibold text-carbon'

/** Alimenta el TOC de `PlantillaLegal` — mismo orden que las secciones de abajo. */
export const SECCIONES_COOKIES = [
  { id: 'que-es-una-cookie', titulo: 'Qué es una cookie' },
  { id: 'las-cookies-que-usa-este-sitio', titulo: 'Las cookies que usa este sitio' },
  { id: 'para-que-sirve-cada-una', titulo: 'Para qué sirve cada una' },
  { id: 'httponly', titulo: 'Por qué una está marcada HttpOnly y la otra no' },
  { id: 'cookies-de-terceros', titulo: 'Cookies de terceros' },
  { id: 'como-borrarlas', titulo: 'Cómo borrarlas' },
  { id: 'por-que-no-hay-un-aviso-de-cookies', titulo: 'Por qué no hay un aviso de cookies' },
]

/**
 * Contenido exclusivo de la política de cookies. Sale solo de la sección 3 del
 * brief legal y de lo que el código pone de verdad: `visitante` desde la fase 2,
 * y `ipv_sesion_cliente` desde el acceso de cliente de la fase 4. Se revisa en el
 * mismo commit que cualquier cambio que ponga, quite o cambie una cookie —
 * `docs/LEGALES-BRIEF.md` §12 y `.claude/rules/legales.md`.
 */
export function ContenidoCookies() {
  return (
    <article className="flex flex-col gap-8">
      <section id="que-es-una-cookie">
        <h2 className={SUBTITULO}>Qué es una cookie</h2>
        <p className="mt-2">
          Un archivo pequeño que tu navegador guarda cuando visitás una página, y que esa misma
          página puede volver a leer en una visita posterior.
        </p>
      </section>

      <section id="las-cookies-que-usa-este-sitio">
        <h2 className={SUBTITULO}>Las cookies que usa este sitio</h2>
        <p className="mt-2">
          Dos, las dos propias, y ninguna de terceros. La segunda aparece solamente si entrás al
          acceso de cliente: si nunca usaste esa parte del sitio, tu navegador guarda una sola.
        </p>
        <TablaCookies />
      </section>

      <section id="para-que-sirve-cada-una">
        <h2 className={SUBTITULO}>Para qué sirve cada una</h2>
        <p className="mt-2">
          <strong>visitante</strong> hace dos cosas, y nada más. Primero, que te siga atendiendo el
          mismo asesor si volvés a entrar al sitio, por un tiempo determinado por configuración.
          Segundo, una medición agregada propia —cuántas visitas hay, qué vehículos se miran— que no
          identifica a nadie: es de primera parte y no se comparte con terceros.
        </p>
        <p className="mt-2">
          <strong>ipv_sesion_cliente</strong> es lo que mantiene abierta tu sesión en el acceso de
          cliente después de que entrás con tu código y tu clave. Sin ella habría que escribir los
          dos en cada pantalla. No lleva ningún dato de tu vehículo: lleva a quién corresponde la
          sesión, firmado por el servidor para que nadie pueda cambiarlo por otro.
        </p>
      </section>

      <section id="httponly">
        <h2 className={SUBTITULO}>Por qué una está marcada HttpOnly y la otra no</h2>
        <p className="mt-2">
          A <strong>visitante</strong> la lee el propio navegador para registrar la medición del
          sitio, así que no puede llevar la marca HttpOnly: esa marca la ocultaría incluso de
          nuestro propio código.
        </p>
        <p className="mt-2">
          A <strong>ipv_sesion_cliente</strong> la lee solo el servidor, así que sí la lleva —
          ningún script de la página puede verla— y además viaja únicamente en las direcciones que
          empiezan con <span className="dato">/mi-vehiculo</span>. En el resto del sitio no sale de
          tu navegador.
        </p>
      </section>

      <section id="cookies-de-terceros">
        <h2 className={SUBTITULO}>Cookies de terceros</h2>
        <p className="mt-2">
          Hoy no hay ninguna. Sin Google Analytics, sin Meta Pixel, sin TikTok: el navegador no le
          pide nada a esas empresas al entrar al sitio.
        </p>
      </section>

      <section id="como-borrarlas">
        <h2 className={SUBTITULO}>Cómo borrarlas</h2>
        <p className="mt-2">
          Las dos se borran desde la configuración de cookies de tu navegador, en cualquier momento.
          Al borrar <strong>visitante</strong> dejás de estar asociado al mismo asesor y la próxima
          visita cuenta como un visitante nuevo; el sitio sigue funcionando igual.
        </p>
        <p className="mt-2">
          Borrar <strong>ipv_sesion_cliente</strong> cierra tu sesión del acceso de cliente: para
          volver a ver tu vehículo hay que entrar de nuevo con el código y la clave. Es lo mismo que
          hace el botón de cerrar sesión.
        </p>
      </section>

      <section id="por-que-no-hay-un-aviso-de-cookies">
        <h2 className={SUBTITULO}>Por qué no hay un aviso de cookies</h2>
        <p className="mt-2">
          No hay nada de terceros que aceptar: las dos cookies son técnicas y de primera parte, y la
          del acceso de cliente es además estrictamente necesaria para que ese acceso funcione.
          Cuando se sume una herramienta que sí lo necesite, este aviso cambia en el mismo commit
          que la incorpore.
        </p>
      </section>
    </article>
  )
}
