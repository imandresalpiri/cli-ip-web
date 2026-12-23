// La forma y los topes de los docs, leídos por líneas: sin dependencias para parsear markdown. Cada función devuelve la lista de
// fallos en palabras (`archivo:línea · qué · la regla de docs/FLUJO.md › «Docs: qué se toca»`); vacía es que cumple. Los prueba
// `docs.test.ts`, con fixtures propios, y de paso corre sobre los docs reales: lo que `docs/FLUJO.md` pide, no lo cierra la tanda.

// Los topes en KB (1 KB = 1024 bytes). Viven sólo aquí; `docs/FLUJO.md` los cita. `null` es «sin tope».
export const TOPE_POR_DEFECTO_KB = 20
export const TOPES_KB: Readonly<Record<string, number | null>> = {
  'CLAUDE.md': 8,
  'DECISIONES.md': 80,
  'ESTADO.md': 15,
  'PENDIENTES.md': 25,
  'LECCIONES.md': 40,
  // Se queda entero hasta que existan las cinco páginas legales.
  'LEGALES-BRIEF.md': null,
}

// Generado por `bash scripts/mapa.sh` y fuera de git: no es un doc que se escriba.
export const SIN_REVISAR = ['MAPA.md']

const FECHA = String.raw`\d{4}-\d{2}-\d{2}`
const ENCABEZADO_CON_FECHA = new RegExp(String.raw`^##\s.*${FECHA}`)
const VINETA_DE_DECISION = new RegExp(
  String.raw`^- \*\*${FECHA}(, ${FECHA})* · `,
)
const FECHA_ENTRE_PARENTESIS = new RegExp(String.raw`\(\s*${FECHA}[^)]*\)`)
const EN_NEGRITA = /\*\*[^*]+\*\*/
const SEPARADOR = /^\|[\s:|-]*-[\s:|-]*\|$/

const REGLAS = {
  tope: 'Topes en KB: al pasarse, se poda; no se parte en dos',
  decisionesTitulo:
    'DECISIONES: viñetas `- **AAAA-MM-DD · Título.** …` bajo secciones por tema, nunca un `## ` con fecha',
  decisionesVineta:
    'DECISIONES: cada viñeta empieza `- **AAAA-MM-DD[, AAAA-MM-DD…] · `',
  titular:
    'Un doc dice lo que es y qué no hacer, nunca cómo se llegó: sin titulares de noticia con fecha',
  pendientesIntro:
    'PENDIENTES: toda viñeta va bajo un `## ` (antes sólo la introducción)',
  leccionesSuelta:
    'LECCIONES: una viñeta por línea lógica; lo demás es continuación con sangría',
  leccionesRepetida: 'LECCIONES: una trampa, una viñeta; sin repetidas',
  tabla:
    'Una fila `|…|` sólo dentro de una tabla (precedida de otra fila o de su separador `| --- |`)',
} as const

export interface Doc {
  /** Ruta relativa a la raíz, para el mensaje: `docs/ESTADO.md`. */
  ruta: string
  texto: string
}

const nombreDe = (ruta: string) => ruta.split('/').pop() ?? ruta
const esFila = (l: string) =>
  l.trim().startsWith('|') && l.trim().endsWith('|') && l.trim().length > 1
const fallo = (ruta: string, n: number, que: string, regla: string) =>
  `${ruta}:${n} · ${que} · rompe docs/FLUJO.md › «Docs: qué se toca»: ${regla}`

interface Linea {
  n: number
  texto: string
}

/** Las líneas fuera de un bloque de código (los ``` y ~~~ abren y cierran), con su número de línea. */
function lineasDeTexto(texto: string): Linea[] {
  const salida: Linea[] = []
  let cerco: string | null = null
  texto.split('\n').forEach((crudo, i) => {
    const marca = /^\s*(```|~~~)/.exec(crudo)?.[1]
    if (marca) {
      cerco = cerco === null ? marca : cerco === marca ? null : cerco
      return
    }
    if (cerco === null) salida.push({ n: i + 1, texto: crudo })
  })
  return salida
}

export function revisarTope(ruta: string, bytes: number): string[] {
  const nombre = nombreDe(ruta)
  const tope = nombre in TOPES_KB ? TOPES_KB[nombre] : TOPE_POR_DEFECTO_KB
  if (tope === null || tope === undefined || bytes <= tope * 1024) return []
  const kb = (bytes / 1024).toFixed(1)
  return [fallo(ruta, 1, `pesa ${kb} KB y el tope es ${tope} KB`, REGLAS.tope)]
}

function revisarDecisiones({ ruta, texto }: Doc): string[] {
  const fallos: string[] = []
  for (const { n, texto: l } of lineasDeTexto(texto)) {
    if (ENCABEZADO_CON_FECHA.test(l))
      fallos.push(
        fallo(
          ruta,
          n,
          `sección con fecha «${l.trim()}»`,
          REGLAS.decisionesTitulo,
        ),
      )
    else if (/^- /.test(l) && !VINETA_DE_DECISION.test(l)) {
      fallos.push(
        fallo(
          ruta,
          n,
          'viñeta sin fecha al principio',
          REGLAS.decisionesVineta,
        ),
      )
    }
  }
  return fallos
}

function revisarTitulares({ ruta, texto }: Doc): string[] {
  return lineasDeTexto(texto)
    .filter(
      ({ texto: l }) => EN_NEGRITA.test(l) && FECHA_ENTRE_PARENTESIS.test(l),
    )
    .map(({ n, texto: l }) =>
      fallo(
        ruta,
        n,
        `titular en negrita con fecha «${l.trim().slice(0, 60)}»`,
        REGLAS.titular,
      ),
    )
}

function revisarPendientes({ ruta, texto }: Doc): string[] {
  const fallos: string[] = []
  for (const { n, texto: l } of lineasDeTexto(texto)) {
    if (/^## /.test(l)) break
    if (/^\s*[-*] /.test(l))
      fallos.push(
        fallo(ruta, n, 'viñeta antes del primer `## `', REGLAS.pendientesIntro),
      )
  }
  return fallos
}

function revisarLecciones({ ruta, texto }: Doc): string[] {
  const fallos: string[] = []
  const vistas = new Map<string, number>()
  let actual: { n: number; texto: string } | null = null
  const cerrar = () => {
    if (!actual) return
    const clave = actual.texto.replace(/\s+/g, ' ').trim().toLowerCase()
    const antes = vistas.get(clave)
    if (antes !== undefined)
      fallos.push(
        fallo(
          ruta,
          actual.n,
          `viñeta repetida (ya está en la línea ${antes})`,
          REGLAS.leccionesRepetida,
        ),
      )
    else vistas.set(clave, actual.n)
    actual = null
  }
  let hayVinetas = false
  for (const { n, texto: l } of lineasDeTexto(texto)) {
    if (/^- /.test(l)) {
      cerrar()
      actual = { n, texto: l }
      hayVinetas = true
    } else if (/^\s+\S/.test(l) && actual) actual.texto += ` ${l}`
    else if (l.trim() === '') cerrar()
    else if (hayVinetas && !l.startsWith('#')) {
      cerrar()
      fallos.push(
        fallo(
          ruta,
          n,
          `línea suelta entre viñetas «${l.trim().slice(0, 50)}»`,
          REGLAS.leccionesSuelta,
        ),
      )
    }
  }
  cerrar()
  return fallos
}

function revisarTablas({ ruta, texto }: Doc): string[] {
  const lineas = lineasDeTexto(texto)
  const fallos: string[] = []
  lineas.forEach(({ n, texto: l }, i) => {
    if (!esFila(l)) return
    const anterior = lineas[i - 1]
    const siguiente = lineas[i + 1]
    const sigueDeFila =
      anterior !== undefined && anterior.n === n - 1 && esFila(anterior.texto)
    const abreTabla =
      siguiente !== undefined &&
      siguiente.n === n + 1 &&
      SEPARADOR.test(siguiente.texto.trim())
    if (!sigueDeFila && !abreTabla)
      fallos.push(fallo(ruta, n, 'fila de tabla suelta', REGLAS.tabla))
  })
  return fallos
}

/** Todas las reglas que aplican a un doc, según cuál sea. */
export function revisarDoc(doc: Doc): string[] {
  const nombre = nombreDe(doc.ruta)
  const fallos = [
    ...revisarTope(doc.ruta, Buffer.byteLength(doc.texto)),
    ...revisarTablas(doc),
  ]
  if (nombre === 'DECISIONES.md') fallos.push(...revisarDecisiones(doc))
  if (nombre === 'ESTADO.md' || nombre === 'PENDIENTES.md')
    fallos.push(...revisarTitulares(doc))
  if (nombre === 'PENDIENTES.md') fallos.push(...revisarPendientes(doc))
  if (nombre === 'LECCIONES.md') fallos.push(...revisarLecciones(doc))
  return fallos
}
