// La base publica la transmisión tal como la escribe el CRM, en inglés y a
// veces con otra capitalización («automatic», «Automatic»). Es el único
// lugar donde se traduce: Lista, Tabla, ficha y comparador lo leen de acá
// (`design/arquitectura-informacion-catalogo.md`, C.1).
//
// El documento nombra tres valores; el enum `transmission_type` del CRM tiene
// seis (`automatic | manual | cvt | other | robotizada | secuencial`) y la
// base ya publica `other`. Los tres restantes llevan el mismo rótulo que usa
// el CRM en `transmission_type_label()`, para no mostrar «other» en una
// interfaz en español.
const TRANSMISIONES: Record<string, string> = {
  automatic: 'Automática',
  manual: 'Manual',
  cvt: 'CVT',
  robotizada: 'Robotizada',
  secuencial: 'Secuencial',
  other: 'Otra',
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
