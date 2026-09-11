const ETAPAS = [
  {
    numero: '01',
    titulo: 'Elegís el vehículo',
    texto:
      'Subasta en EE. UU., catálogo de China o unidades en oficina. Con el daño, el título y el rango de precio ya publicados.',
  },
  {
    numero: '02',
    titulo: 'Un asesor te acompaña',
    texto:
      'Te contacta la misma persona de punta a punta, con su nombre y su WhatsApp, no un formulario.',
  },
  {
    numero: '03',
    titulo: 'Importamos y trasladamos',
    texto:
      'Entre 45 y 70 días desde el remate hasta tu garaje. Si no se gana la subasta, no pagás nada.',
  },
  {
    numero: '04',
    titulo: 'Seguís el proceso',
    texto:
      'Acceso de solo lectura al estado de tu vehículo, sin tener que llamar para preguntar dónde está.',
  },
] as const

export function ComoFunciona() {
  return (
    <section className="border-(--regla) py-seccion border-t">
      <div className="px-margen mx-auto max-w-(--ancho-max)">
        <h2 className="etiqueta">Cómo funciona</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPAS.map((etapa) => (
            <li key={etapa.numero} className="border-(--regla) border-t pt-4">
              <p className="dato text-tinta">{etapa.numero}</p>
              <h3 className="mt-2 text-lg font-semibold text-carbon">{etapa.titulo}</h3>
              <p className="mt-2 text-(--tenue)">{etapa.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
