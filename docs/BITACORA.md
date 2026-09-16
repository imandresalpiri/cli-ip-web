# Bitácora

Append-only. Una línea por sesión. Lo más reciente al final.

Formato: `AAAA-MM-DD — qué se hizo — qué sigue`

---

2026-09-01 — semilla del proyecto generada: dirección de arte cerrada («Hoja técnica»), superficie pública auditada contra el CRM, cuatro migraciones complementarias escritas, sin código de aplicación todavía — correr setup.sh y ejecutar la fase 0
2026-09-01 — fase 0 y fase 1 completas: setup.sh corrido y sano, home/catálogo/ficha con la dirección «Hoja técnica» aplicada, botón de contacto contra web.solicitar_asesor, /api/revalidar, auditoría de superficie sin hallazgos graves — falta gen:types y test:e2e (backend no expuesto, .env.local sin completar) y empezar la fase 2
2026-09-11 — catálogo (/vehiculos) segunda mitad: tres vistas (tabla/rejilla/lista), bandeja de comparación y vacío filtrado, en «Casa de remate», cero JS de cliente nuevo (67 KB, sin cambio) — falta /comparar (fase 7) y migrar la ficha; reportado un desborde a 390px preexistente en filtros-catalogo.tsx (5a) sin tocar
2026-09-16 — panel de filtros a ancho fijo (270px) y presupuesto explícito de columnas en la Tabla: /vehiculos y /a/[handle] dejan de desbordar a 1440/1280px, orden pasa a <details>/<summary>, barra de controles en una fila, cero JS de cliente nuevo — falta medir 1024/390 con dispositivos reales fuera de Playwright antes de dar la fase por cerrada del todo
