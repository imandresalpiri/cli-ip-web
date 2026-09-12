export type Pregunta = {
  pregunta: string
  respuesta: string
  /** Agrupa el TOC de `/preguntas` — ver `entities/pregunta/categoria.ts`. */
  categoria: string
}
