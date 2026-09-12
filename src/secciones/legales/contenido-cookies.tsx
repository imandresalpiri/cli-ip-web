import { TablaCookies } from './tabla-cookies'

const SUBTITULO = 'mt-2 text-lg font-semibold text-carbon'

/** Alimenta el TOC de `PlantillaLegal` — mismo orden que las secciones de abajo. */
export const SECCIONES_COOKIES = [
  { id: 'que-es-una-cookie', titulo: 'Qué es una cookie' },
  { id: 'la-cookie-que-usa-este-sitio', titulo: 'La cookie que usa este sitio' },
  { id: 'por-que-no-esta-marcada-httponly', titulo: 'Por qué no está marcada HttpOnly' },
  { id: 'para-que-sirve', titulo: 'Para qué sirve' },
  { id: 'cookies-de-terceros', titulo: 'Cookies de terceros' },
  { id: 'como-borrarla', titulo: 'Cómo borrarla' },
  { id: 'por-que-no-hay-un-aviso-de-cookies', titulo: 'Por qué no hay un aviso de cookies' },
]

/**
 * Contenido exclusivo de la política de cookies. Sale solo de la sección 3 del
 * brief legal y de la tabla que ya publica `.claude/rules/legales.md`: una
 * cookie, `visitante`, nada más. Se revisa en el mismo commit que cualquier
 * cambio que ponga, quite o cambie una cookie — `docs/LEGALES-BRIEF.md` §12.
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

      <section id="la-cookie-que-usa-este-sitio">
        <h2 className={SUBTITULO}>La cookie que usa este sitio</h2>
        <p className="mt-2">Hoy el sitio pone una sola cookie, propia, y ninguna de terceros.</p>
        <TablaCookies />
      </section>

      <section id="por-que-no-esta-marcada-httponly">
        <h2 className={SUBTITULO}>Por qué no está marcada HttpOnly</h2>
        <p className="mt-2">
          La lee el propio navegador para registrar la medición del sitio, así que no puede llevar
          la marca HttpOnly: esa marca la ocultaría incluso de nuestro propio código.
        </p>
      </section>

      <section id="para-que-sirve">
        <h2 className={SUBTITULO}>Para qué sirve</h2>
        <p className="mt-2">
          Dos cosas, y nada más. Primero, que te siga atendiendo el mismo asesor si volvés a entrar
          al sitio, por un tiempo determinado por configuración. Segundo, una medición agregada
          propia —cuántas visitas hay, qué vehículos se miran— que no identifica a nadie: es de
          primera parte y no se comparte con terceros.
        </p>
      </section>

      <section id="cookies-de-terceros">
        <h2 className={SUBTITULO}>Cookies de terceros</h2>
        <p className="mt-2">
          Hoy no hay ninguna. Sin Google Analytics, sin Meta Pixel, sin TikTok: el navegador no le
          pide nada a esas empresas al entrar al sitio.
        </p>
      </section>

      <section id="como-borrarla">
        <h2 className={SUBTITULO}>Cómo borrarla</h2>
        <p className="mt-2">
          Se borra desde la configuración de cookies de tu navegador, en cualquier momento. Al
          hacerlo dejás de estar identificado con el mismo asesor y la próxima visita cuenta como un
          visitante nuevo. Sin la cookie, el sitio sigue funcionando igual.
        </p>
      </section>

      <section id="por-que-no-hay-un-aviso-de-cookies">
        <h2 className={SUBTITULO}>Por qué no hay un aviso de cookies</h2>
        <p className="mt-2">
          No hay nada de terceros que aceptar: la única cookie es técnica y de primera parte. Cuando
          se sume una herramienta que sí lo necesite, este aviso cambia en el mismo commit que la
          incorpore.
        </p>
      </section>
    </article>
  )
}
