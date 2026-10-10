import type { CSSProperties } from 'react'
import { type RotuloPlano, rotulosPlano } from '@/entities/vehiculo/rotulos-plano'
import type { Vehiculo } from '@/entities/vehiculo/tipos'
import { type PosicionPunto, posicionesPorCarroceria } from './posiciones-plano'

/** Medidas declaradas de la foto en cada modo: el contenedor fija la
 * proporción y la foto la cubre (`object-cover`); el `<img>` lleva `width` y
 * `height` para que el navegador reserve el lugar antes de que llegue. */
const MEDIDAS = {
  puntos: { ancho: 1604, alto: 662 }, // perfil lateral, 802:331 como la maqueta
  respaldo: { ancho: 1280, alto: 720 }, // foto principal, 16:9
} as const

/** El origen en minúscula de oración, para el pie de foto. */
const ORIGEN_PIE: Record<Vehiculo['origen'], string> = {
  usa: 'subasta EE. UU.',
  china: 'catálogo China',
  oficina: 'en oficina',
}

type Props = {
  vehiculo: Vehiculo
  /** `fotoPerfil(vehiculo)`, resuelto en `app/`. Con URL, modo con puntos. */
  fotoPerfil: string | null
}

function numero(indice: number): string {
  return (indice + 1).toString().padStart(2, '0')
}

function estiloRotulo({ lado, ancla }: PosicionPunto): CSSProperties {
  return {
    ...(lado === 'arriba' ? { bottom: '100%' } : { top: '100%' }),
    ...('izquierda' in ancla ? { left: `${ancla.izquierda}%` } : { right: `${ancla.derecha}%` }),
  }
}

/** Maquetación de cada modo. El de respaldo es una ficha compacta bajo `lg:`
 * (foto a la izquierda, rótulos a la derecha, pie bajo la foto) y, desde
 * `lg:`, foto arriba con los rótulos en dos columnas. El de puntos no cambia. */
const CLASES = {
  puntos: {
    figura: 'min-[900px]:pt-[84px]',
    foto: 'aspect-[802/331] min-[900px]:mb-[84px]',
    lista: 'mt-4 gap-2 min-[900px]:hidden',
    pie: 'mt-3 flex-wrap justify-between gap-x-4.5 gap-y-1.5',
  },
  respaldo: {
    figura:
      'grid grid-cols-[42%_minmax(0,1fr)] grid-rows-[auto_1fr] items-start gap-x-3.5 lg:block',
    // El tope de alto es lo que queda de la ventana: 100svh menos la cabecera,
    // la franja del reloj (su reloj mide 9.75vw de alto, más 52 px de aire) y lo
    // que el hero pone alrededor de la foto (su propio aire, rótulos y pie:
    // 188 px). Con `w-full` la foto se recorta en vez de angostarse.
    foto: 'aspect-4/3 lg:aspect-video lg:max-h-[calc(100svh-var(--alto-cabecera)-9.75vw-240px)] lg:min-h-45 lg:w-full',
    lista:
      'row-span-2 gap-1 text-xs sm:gap-2 sm:text-[0.8125rem] lg:mt-4 lg:grid-cols-2 lg:gap-x-6',
    pie: 'mt-2 flex-col items-start gap-y-1 text-xs sm:text-[0.8125rem] lg:mt-3 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-4.5 lg:gap-y-1.5',
  },
} as const

function ListaRotulos({ rotulos, clases }: { rotulos: RotuloPlano[]; clases: string }) {
  return (
    <ol className={`remate-bloque remate-dato grid text-(--sobre-tinta) ${clases}`}>
      {rotulos.map((rotulo, indice) => (
        <li key={rotulo.clave} className="grid grid-cols-[26px_1fr] items-start gap-2.5">
          <span
            aria-hidden="true"
            className="bg-papel text-noche grid size-5.5 place-items-center rounded-full text-xs font-bold"
          >
            {indice + 1}
          </span>
          <span>
            <b className="font-bold text-papel">{rotulo.nombre}:</b> {rotulo.texto}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Puntos({
  rotulos,
  posiciones,
}: {
  rotulos: RotuloPlano[]
  posiciones: Record<RotuloPlano['clave'], PosicionPunto>
}) {
  return (
    <>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="absolute inset-0 z-2 hidden size-full overflow-visible min-[900px]:block"
      >
        {rotulos.map(({ clave }) => {
          const { x, y, lado } = posiciones[clave]
          return (
            <line
              key={clave}
              className="remate-guia"
              x1={x}
              y1={y}
              x2={x}
              y2={lado === 'arriba' ? 0 : 100}
            />
          )
        })}
      </svg>
      {rotulos.map(({ clave }) => (
        <span
          key={clave}
          data-punto={clave}
          aria-hidden="true"
          className="bg-papel border-noche-media absolute z-3 -mt-2.5 -ml-2.5 size-5 rounded-full border-3"
          style={{ left: `${posiciones[clave].x}%`, top: `${posiciones[clave].y}%` }}
        />
      ))}
      {rotulos.map((rotulo, indice) => (
        <span
          key={rotulo.clave}
          className="bg-noche-media remate-dato absolute z-3 hidden w-max max-w-[23ch] border border-[rgba(251,252,253,.55)] px-2.5 py-1.75 text-(--sobre-tinta) min-[900px]:block"
          style={estiloRotulo(posiciones[rotulo.clave])}
        >
          <b className="block font-bold text-papel">
            {numero(indice)} · {rotulo.nombre}
          </b>
          {rotulo.texto}
        </span>
      ))}
    </>
  )
}

/**
 * El plano del lote destacado, a la derecha del hero (debajo en móvil): la
 * foto en duotono sobre tinta oscura, con marcas de esquina.
 *
 * - **Con puntos** (hay `fotoPerfil`): cuatro puntos de papel en posiciones
 *   fijas por carrocería, guías que se dibujan una vez y rótulos con el dato
 *   real. Bajo 900 px los rótulos pasan a una lista numerada debajo.
 * - **De respaldo** (sin foto de perfil, hoy siempre): la foto principal sin
 *   puntos ni guías, y los rótulos como lista a cualquier ancho. Bajo `lg:`
 *   es una ficha compacta, con la foto a la izquierda; desde `lg:` la foto va
 *   arriba y su alto cede con el de la ventana, para que la franja del reloj
 *   entre en la primera pantalla (`docs/DECISIONES.md`, 2026-10-09).
 *
 * Bajo 600 px el pie («Así se publica cada lote · Foto: …») no se dibuja: es
 * lo que deja al reloj entero en la primera pantalla del teléfono.
 *
 * Un dato que falta no se dibuja (`rotulosPlano` ya no lo devuelve). La foto
 * es el elemento LCP de la home: `eager`, `fetchpriority="high"`, nunca
 * `lazy`, y nace visible; las guías son lo único que se anima.
 */
export function Plano({ vehiculo, fotoPerfil }: Props) {
  const rotulos = rotulosPlano(vehiculo)
  const posiciones = fotoPerfil ? posicionesPorCarroceria(vehiculo.carroceria) : null
  const modo = fotoPerfil && posiciones ? 'puntos' : 'respaldo'
  const foto = modo === 'puntos' ? fotoPerfil : vehiculo.imagen
  const { ancho, alto } = MEDIDAS[modo]
  const esSubasta = vehiculo.origen === 'usa'
  const clases = CLASES[modo]

  return (
    <figure
      data-modo={modo}
      className={`m-0 min-w-0 shrink grow-[1.25] basis-[520px] ${clases.figura}`}
    >
      <div
        className={`remate-esquinas bg-tinta-oscura isolate border border-[rgba(251,252,253,.45)] ${clases.foto}`}
      >
        {foto ? (
          <img
            src={foto}
            alt={vehiculo.titulo}
            width={ancho}
            height={alto}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="remate-duotono absolute inset-0 size-full object-cover"
          />
        ) : null}
        {modo === 'puntos' && posiciones ? (
          <Puntos rotulos={rotulos} posiciones={posiciones} />
        ) : null}
      </div>
      <ListaRotulos rotulos={rotulos} clases={clases.lista} />
      <figcaption
        className={`remate-dato flex text-(--sobre-tinta) max-[599px]:hidden ${clases.pie}`}
      >
        <span className="remate-bloque">
          {modo === 'puntos' && esSubasta
            ? 'Así se marca cada lote de subasta'
            : 'Así se publica cada lote'}
        </span>
        <span className="remate-bloque">
          Foto: {vehiculo.titulo}, {ORIGEN_PIE[vehiculo.origen]}
        </span>
      </figcaption>
    </figure>
  )
}
