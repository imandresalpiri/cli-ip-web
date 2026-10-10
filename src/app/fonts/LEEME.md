# Archivo variable (peso y ancho)

`archivo-wdth-wght-es.woff2` es Archivo con los ejes `wght 400..900` y `wdth 62..125`, recortado a
los glifos del español: ASCII, Latin-1, comillas y rayas, viñeta, elipsis, euro, ™, flechas y menos.
Pesa 78 468 B. La licencia es la SIL OFL 1.1 (`OFL.txt`); el autor es el Archivo Project
(Omnibus-Type) y no declara nombre reservado.

**Por qué no `next/font/google`.** Soporta `axes: ['wdth']`, pero Google ignora el recorte de
rangos de ejes y sirve siempre el archivo `latin` completo de dos ejes: 90 104 B. Con JetBrains Mono
(31 340 B) el total es 121,4 KB, sobre el tope de 110 KB de `design/ficha-hoja-de-remate.md`.

**Qué se pierde.** Los glifos fuera de Latin-1 (`Š`, `Ł`, `ő`…) caen a la fuente de respaldo
glifo por glifo; antes llegaban con el archivo `latin-ext` bajo demanda.

**Cómo se regenera** (herramienta temporal, no es dependencia del proyecto):

```bash
# 1. Archivo latin de dos ejes, tal como lo sirve Google
curl -sA 'Mozilla/5.0 Chrome/130' \
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=swap'
#    → descargar el woff2 del bloque «/* latin */»
# 2. Recortar glifos y ejes (subset-font 2.9.0, harfbuzz)
#    subsetFont(buffer, texto, { targetFormat: 'woff2',
#      variationAxes: { wght: { min: 400, max: 900 }, wdth: { min: 62, max: 125 } } })
#    texto = U+0020-007E, U+00A0-00FF, U+2013-2014, U+2018-201E, U+2022, U+2026,
#            U+20AC, U+2122, U+2190-2193, U+2212, U+FEFF
```
