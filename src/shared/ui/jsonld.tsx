export function JsonLd<T extends object>({ data }: { data: T }) {
  return (
    <script
      type="application/ld+json"
      // Texto libre del CRM (la bio de un asesor, por ejemplo) podría contener
      // literalmente "</script>" y cerrar la etiqueta antes de tiempo. Escapar
      // "<" a < es válido dentro de un string JSON y neutraliza el corte.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
