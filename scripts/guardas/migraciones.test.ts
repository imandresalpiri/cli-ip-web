import { lstatSync, readFileSync, readdirSync, readlinkSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// La web no escribe migraciones: el esquema es del CRM (.claude/rules/migraciones.md). La base de un carril y del CI es la foto que
// publica el CRM, fijada en .proyecto/contratos/, y entra por la única «migración»: un enlace a esa foto. Así `supabase start` la carga
// antes de esperar a PostgREST, y sentencia por sentencia (el seed de la CLI va en un lote que prepara cada INSERT antes de crear su
// tabla). Los datos de la web van en supabase/seed.sql, que sólo siembra filas. Detalle en supabase/config.toml.
const RAIZ = resolve(import.meta.dirname, '../..')
const MIGRACIONES = join(RAIZ, 'supabase/migrations')
const ENLACE = '00000000000000_foto-del-crm.sql'
const FOTO = '../../.proyecto/contratos/web-base.sql'
const leer = (f: string) => readFileSync(join(RAIZ, f), 'utf8')
const sinComentarios = (texto: string) =>
  texto
    .split('\n')
    .filter((l) => !/^\s*(--|#)/.test(l))
    .join('\n')

describe('la base de un carril es la foto del CRM, sin migraciones de la web', () => {
  it('supabase/migrations/ tiene sólo el enlace a la foto fijada', () => {
    expect(readdirSync(MIGRACIONES)).toEqual([ENLACE])
    const enlace = join(MIGRACIONES, ENLACE)
    expect(lstatSync(enlace).isSymbolicLink()).toBe(true)
    expect(readlinkSync(enlace)).toBe(FOTO)
    // El enlace llega a la foto de verdad, no a un archivo que falta.
    expect(readFileSync(enlace, 'utf8')).toBe(
      leer('.proyecto/contratos/web-base.sql'),
    )
  })

  it('config.toml aplica las migraciones y siembra sólo supabase/seed.sql', () => {
    const config = sinComentarios(leer('supabase/config.toml'))
    expect(config).toMatch(/\[db\.migrations\]\nenabled = true\n/)
    expect(config).toMatch(
      /\[db\.seed\]\nenabled = true\nsql_paths = \["\.\/seed\.sql"\]\n/,
    )
  })

  it('el seed sólo siembra filas: no crea, cambia ni borra esquema, permisos ni políticas', () => {
    const seed = sinComentarios(leer('supabase/seed.sql'))
    expect(seed).not.toMatch(
      /\b(create|alter|drop|grant|revoke|truncate|comment\s+on)\b/i,
    )
  })
})
