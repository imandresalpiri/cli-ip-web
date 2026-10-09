// La base publica la transmisión tal como la escribe el CRM, en inglés y a
// veces con otra capitalización («automatic», «Automatic»). Es el único
// lugar donde se traduce: Lista, Tabla, ficha y comparador lo leen de acá
// (`design/arquitectura-informacion-catalogo.md`, C.1).
const TRANSMISIONES: Record<string, string> = {
  automatic: 'Automática',
  manual: 'Manual',
  cvt: 'CVT',
}

/**
 * La transmisión en español. Un valor que no conocemos se devuelve tal cual:
 * mostrar el dato del CRM es mejor que ocultarlo o inventarle una
 * traducción. `null` (o un texto en blanco) devuelve `null`: sin dato, el
 * llamador omite el renglón — nunca una etiqueta vacía.
 */
export function etiquetaTransmision(valor: string | null): string | null {
  if (valor == null) return null
  const normalizado = valor.trim().toLowerCase()
  if (normalizado === '') return null
  return TRANSMISIONES[normalizado] ?? valor
}
