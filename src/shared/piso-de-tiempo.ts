/**
 * El reloj se inyecta para poder testear el piso sin esperarlo de verdad.
 * En producción siempre es `RELOJ_REAL`.
 */
export type Reloj = {
  ahora: () => number
  esperar: (ms: number) => Promise<void>
}

export const RELOJ_REAL: Reloj = {
  ahora: () => Date.now(),
  esperar: (ms) => new Promise((listo) => setTimeout(listo, ms)),
}

/**
 * Hace que `tarea` tarde siempre al menos `ms`, pase lo que pase adentro.
 *
 * Sin esto, el acceso de cliente filtra por tiempo lo que se cuidó de no filtrar
 * por mensaje: un código mal formado vuelve en microsegundos porque ni siquiera
 * llega a la base, una clave incorrecta paga el bcrypt, y un acceso bloqueado
 * corta antes de compararla. Tres tiempos distintos son tres respuestas
 * distintas — ver `.claude/rules/portal.md`, «Respuestas indistinguibles».
 *
 * El piso va en `finally` y no después del `await`: si la tarea lanza, el error
 * también tiene que tardar lo mismo, o la excepción vuelve a ser el canal.
 */
export async function conPisoDeTiempo<T>(
  ms: number,
  tarea: () => Promise<T>,
  reloj: Reloj = RELOJ_REAL,
): Promise<T> {
  const inicio = reloj.ahora()
  try {
    return await tarea()
  } finally {
    const restante = ms - (reloj.ahora() - inicio)
    if (restante > 0) await reloj.esperar(restante)
  }
}
