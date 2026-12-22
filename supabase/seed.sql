-- =============================================================================
-- seed.sql: los datos de la base de un carril y del CI de la web
-- -----------------------------------------------------------------------------
-- Todo lo de acá es inventado: nombres, teléfonos, correos, lotes y textos.
-- Ningún dato de una persona real ni de producción, y ningún VIN.
--
-- Se carga después de la foto del esquema que publica el CRM
-- (.proyecto/contratos/web-base.sql, que entra como la única migración),
-- con el rol postgres (supabase/config.toml › [db.seed]). Sólo siembra filas,
-- con los triggers del CRM prendidos: lo que ellos completan (roles, embudos,
-- la rueda de contacto, el asesor dueño de un cliente, los slugs) no se siembra.
--
-- Cada bloque dice qué spec de e2e/ lo necesita.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. AJUSTES. Sin la fila 1 de app_settings y la de web_settings, web.vehiculos
--    sale vacía. Con show_price_ranges prendido, el precio de un lote es el piso
--    y el techo que publicó el CRM, siempre que su sello (dólar paralelo y
--    oficial) sea el de app_settings: así hay precio único (piso = techo), rango
--    y «Consultar precio» (sin piso). whatsapp_fallback: el contacto nunca
--    queda sin número aunque la rueda no encuentre asesor. Las redes van vacías:
--    las que trae la foto por defecto son las del negocio.
-- -----------------------------------------------------------------------------
INSERT INTO public.app_settings (id, quote_blue_dollar, quote_official_dollar)
VALUES (1, 10.00, 6.96);

INSERT INTO public.web_settings (
  id, site_tagline, whatsapp_fallback, office_address, office_city, office_hours,
  facebook_url, tiktok_url, legal_business_name, tax_id, show_price_ranges
) VALUES (
  1, 'Autos de subasta, con la hoja a la vista', '+59170000100',
  'Av. Ejemplo 123', 'Santa Cruz de la Sierra', 'Lunes a viernes, de 9:00 a 18:00',
  NULL, NULL, 'Importadora de Prueba S.R.L.', '1000000019', true
);

-- Las reglas del flujo de USA: sin ellas, ninguna fase puede ser vitrina ni
-- verse en el portal.
INSERT INTO public.flow_settings (flow_key, logistics, stale_alert, public_showcase, client_portal)
VALUES ('usa', true, true, true, true);

-- -----------------------------------------------------------------------------
-- 2. EQUIPO. La foto no trae los triggers de auth.users: quien siembra un
--    usuario siembra también su perfil. Al entrar el perfil, el CRM le da su
--    rol, su embudo y su lugar en la rueda de contacto.
--      · valentina-arce y tomas-guzman: publicados, con WhatsApp distinto
--        (recorrido-asesor: dos asesores, dos enlaces).
--      · ines-calderon: publicada sin WhatsApp: su página da 404.
--      · jorge-rivero: existe y no está publicado: su página da 404.
--      · elena-duarte: la dueña. No es asesora y no sale en el sitio.
-- -----------------------------------------------------------------------------
INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at,
  phone_change, phone_change_token, email_change_token_current,
  email_change_confirm_status, reauthentication_token, is_sso_user
)
SELECT
  '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
  u.email, '', now(), '', '', '', '',
  '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', u.nombre),
  false, now() - interval '2 years', now(), '', '', '', 0, '', false
FROM (VALUES
  ('a0000000-0000-0000-0000-000000000001'::uuid, 'duena@prueba.invalid',     'Elena Duarte'),
  ('a0000000-0000-0000-0000-000000000011'::uuid, 'valentina@prueba.invalid', 'Valentina Arce'),
  ('a0000000-0000-0000-0000-000000000012'::uuid, 'tomas@prueba.invalid',     'Tomás Guzmán'),
  ('a0000000-0000-0000-0000-000000000013'::uuid, 'ines@prueba.invalid',      'Inés Calderón'),
  ('a0000000-0000-0000-0000-000000000014'::uuid, 'jorge@prueba.invalid',     'Jorge Rivero')
) AS u(id, email, nombre);

INSERT INTO public.profiles (
  id, email, full_name, role, handle, bio, is_public_profile, public_title,
  public_whatsapp, public_specialties, public_started_at, public_sort_order
) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'duena@prueba.invalid', 'Elena Duarte', 'owner',
   'elena-duarte', NULL, false, NULL, NULL, '{}', NULL, 0),
  ('a0000000-0000-0000-0000-000000000011', 'valentina@prueba.invalid', 'Valentina Arce', 'advisor',
   'valentina-arce', 'Acompaña compras de subasta de principio a fin.', true,
   'Asesora de importación', '+59170000111', ARRAY['Subastas de EE. UU.', 'Camionetas 4x4'],
   DATE '2021-03-01', 10),
  ('a0000000-0000-0000-0000-000000000012', 'tomas@prueba.invalid', 'Tomás Guzmán', 'advisor',
   'tomas-guzman', 'Conoce el catálogo de China y los híbridos.', true,
   'Asesor de importación', '+59170000112', ARRAY['Vehículos de China', 'Híbridos'],
   DATE '2022-07-15', 20),
  ('a0000000-0000-0000-0000-000000000013', 'ines@prueba.invalid', 'Inés Calderón', 'advisor',
   'ines-calderon', NULL, true, 'Asesora comercial', NULL, ARRAY['Venta en oficina'],
   DATE '2023-01-10', 30),
  ('a0000000-0000-0000-0000-000000000014', 'jorge@prueba.invalid', 'Jorge Rivero', 'advisor',
   'jorge-rivero', NULL, false, 'Asesor comercial', '+59170000114', '{}', NULL, 40);

-- -----------------------------------------------------------------------------
-- 3. FASES DEL FLUJO DE USA. «En subasta» es la vitrina. Las que tienen
--    client_label las ve el cliente en el portal; «Reservado» no (el caso
--    IPV-HDN29: la fase de hoy no se muestra, la línea de tiempo sí). El
--    contenedor se asigna en «Preparando el envío» y la declaración de aduana
--    en «En nacionalización»: los guardas del CRM lo exigen.
-- -----------------------------------------------------------------------------
INSERT INTO public.vehicle_states (
  id, name, color, sort_order, is_initial, is_final, created_by, is_public_listing,
  is_client_visible, client_label, client_description, allows_container_assignment,
  allows_customs_declaration
)
SELECT
  f.id, f.nombre, f.color, f.orden, f.orden = 10, f.orden = 90,
  'a0000000-0000-0000-0000-000000000001', f.orden = 10,
  f.etiqueta IS NOT NULL, f.etiqueta, f.descripcion, f.orden = 34, f.orden = 70
FROM (VALUES
  ('e0000000-0000-0000-0000-000000000010'::uuid, 'En subasta', '#dc2626', 10, NULL, NULL),
  ('e0000000-0000-0000-0000-000000000020'::uuid, 'Vehículo confirmado', '#059669', 20,
   'Vehículo confirmado', 'Ganamos la subasta y el vehículo quedó a tu nombre.'),
  ('e0000000-0000-0000-0000-000000000034'::uuid, 'Preparando el envío', '#fb923c', 34,
   'Preparando el envío', 'Se completa la documentación y se coordina el embarque.'),
  ('e0000000-0000-0000-0000-000000000045'::uuid, 'En viaje', '#0ea5e9', 45,
   'En viaje', 'Tu vehículo salió de origen y va en tránsito marítimo.'),
  ('e0000000-0000-0000-0000-000000000050'::uuid, 'Llegó a puerto', '#38bdf8', 50,
   'Llegó a puerto', 'Desembarcó y empieza el tramo por tierra.'),
  ('e0000000-0000-0000-0000-000000000070'::uuid, 'En nacionalización', '#eab308', 70,
   'En nacionalización', 'Trámites de aduana en curso.'),
  ('e0000000-0000-0000-0000-000000000080'::uuid, 'Reservado', '#64748b', 80, NULL, NULL),
  ('e0000000-0000-0000-0000-000000000085'::uuid, 'Alistamiento final', '#8b5cf6', 85,
   'Alistamiento final', 'Limpieza, detalles y revisión final antes de entregártelo.'),
  ('e0000000-0000-0000-0000-000000000090'::uuid, 'Entregado', '#0d9488', 90,
   'Entregado', 'Ya es tuyo.')
) AS f(id, nombre, color, orden, etiqueta, descripcion);

-- Para el cliente, su vehículo «llegó» al entrar a «Llegó a puerto»: desde ahí
-- el portal muestra el embarque como llegado, con su fecha.
UPDATE public.flow_settings
   SET client_arrival_state_id = 'e0000000-0000-0000-0000-000000000050'
 WHERE flow_key = 'usa';

-- -----------------------------------------------------------------------------
-- 4. LOTES DE USA EN VITRINA (web.vehiculos_usa). Los cierres son relativos a
--    la hora del reset y están a horas o días: una subasta tiene que seguir
--    abierta toda la corrida, aunque la build se haya hecho un rato antes.
--      · Toyota RAV4: la primera en cerrar (el reloj y la hoja de la home), con
--        todas las celdas de la hoja llenas y sin «!» ni «¡».
--      · Toyota Hilux: precio único. Honda CR-V: sin precio. Nissan Frontier:
--        sin foto. Mazda CX-5: subasta todavía sin fecha.
--      · Subaru Outback: su subasta cerró hace horas y el CRM todavía la publica.
--        El sitio no la muestra en ningún lado y su enlace lleva a «ya no está
--        disponible» (e2e/ficha-no-disponible.spec.ts).
--    Las fotos son SVG embebidos: cargan sin red, en el carril y en el CI.
-- -----------------------------------------------------------------------------
INSERT INTO public.vehicles (
  id, lot, name, brand, model, year, color, location, transmission, fuel_type,
  engine_type, cylinders, drivetrain, body_style, vehicle_type, mileage,
  primary_damage, secondary_damage, title_code, run_and_drive, has_key,
  estimated_retail_value, platform, sale_status, auction_date, auction_end_utc,
  image_url, current_state_id, created_by, is_public, public_highlight,
  public_price_from_usd, public_price_to_usd, public_price_blue, public_price_official
)
SELECT
  l.id, l.lote, l.nombre, l.marca, l.modelo, l.anio, l.color, l.ubicacion,
  l.transmision::public.transmission_type, 'Gasolina', l.motor, l.cilindros, l.traccion,
  l.carroceria, 'Automóvil', l.km, l.dano, l.dano2, l.titulo, true, true, l.valor,
  'copart', 'FUTURE', (l.cierre AT TIME ZONE 'America/La_Paz')::date, l.cierre,
  'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%271200%27%20height=%27800%27%3E%3Crect%20width=%271200%27%20height=%27800%27%20fill=%27%23'
    || l.fondo || '%27/%3E%3Crect%20x=%27260%27%20y=%27380%27%20width=%27680%27%20height=%27170%27%20rx=%2760%27%20fill=%27%23'
    || l.carro || '%27/%3E%3Ccircle%20cx=%27420%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3Ccircle%20cx=%27780%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3C/svg%3E',
  'e0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000011',
  true, l.destacado, l.desde, l.hasta,
  CASE WHEN l.desde IS NOT NULL THEN (SELECT quote_blue_dollar FROM public.app_settings WHERE id = 1) END,
  CASE WHEN l.desde IS NOT NULL THEN (SELECT quote_official_dollar FROM public.app_settings WHERE id = 1) END
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000101'::uuid, '41000101', 'Toyota RAV4 XLE', 'Toyota', 'RAV4',
   2019, 'Gris', 'TX - Dallas', 'automatic', '2.5L 4 cil.', '4', 'Integral', 'SUV', 48210,
   'Frontal', 'Raspones menores', 'Limpio', 24500.00, true,
   date_trunc('hour', now()) + interval '8 hours', 18900.00, 21200.00, 'd5d9dd', '6b7280'),
  ('d0000000-0000-0000-0000-000000000102'::uuid, '41000102', 'Toyota Hilux SR5', 'Toyota', 'Hilux',
   2020, 'Blanco', 'FL - Miami', 'manual', '2.7L 4 cil.', '4', '4x4', 'Pickup', 61040,
   'Trasero', 'Lateral', 'Salvamento', 31800.00, false,
   date_trunc('hour', now()) + interval '1 day 3 hours', 27500.00, 27500.00, 'e7e5df', 'f8f8f6'),
  ('d0000000-0000-0000-0000-000000000103'::uuid, '41000103', 'Honda CR-V EX', 'Honda', 'CR-V',
   2018, 'Azul', 'GA - Atlanta', 'cvt', '1.5L 4 cil.', '4', 'Integral', 'SUV', 72300,
   'Granizo', 'Ninguno', 'Limpio', 21900.00, false,
   date_trunc('hour', now()) + interval '2 days 5 hours', NULL, NULL, 'd6dee8', '1e3a8a'),
  ('d0000000-0000-0000-0000-000000000104'::uuid, '41000104', 'Nissan Frontier SV', 'Nissan', 'Frontier',
   2017, 'Rojo', 'AZ - Phoenix', 'automatic', '4.0L 6 cil.', '6', '4x4', 'Pickup', 98450,
   'Lateral', 'Frontal', 'Salvamento', 18700.00, false,
   date_trunc('hour', now()) + interval '3 days 1 hour', 15800.00, 17900.00, NULL, NULL),
  ('d0000000-0000-0000-0000-000000000105'::uuid, '41000105', 'Mazda CX-5 Touring', 'Mazda', 'CX-5',
   2021, 'Negro', 'NJ - Newark', 'automatic', '2.5L 4 cil.', '4', 'Delantera', 'SUV', 35120,
   'Inundación', 'Ninguno', 'Limpio', 27300.00, false,
   NULL, 22400.00, 24800.00, 'dcdcdc', '111827'),
  ('d0000000-0000-0000-0000-000000000106'::uuid, '41000106', 'Subaru Outback Limited', 'Subaru', 'Outback',
   2020, 'Verde', 'CO - Denver', 'cvt', '2.5L 4 cil.', '4', 'Integral', 'SUV', 54300,
   'Frontal', 'Ninguno', 'Limpio', 26500.00, false,
   date_trunc('hour', now()) - interval '3 hours', 21000.00, 23500.00, 'cfe3d0', '14532d')
) AS l(id, lote, nombre, marca, modelo, anio, color, ubicacion, transmision, motor, cilindros,
       traccion, carroceria, km, dano, dano2, titulo, valor, destacado, cierre, desde, hasta,
       fondo, carro);

-- -----------------------------------------------------------------------------
-- 5. CATÁLOGO DE CHINA (web.vehiculos_china): dos unidades nuevas, una con
--    precio único y otra con rango.
-- -----------------------------------------------------------------------------
INSERT INTO public.catalog_categories (id, name, sort_order, created_by)
VALUES ('b0000000-0000-0000-0000-000000000001', 'SUV y crossover', 10,
        'a0000000-0000-0000-0000-000000000001');

INSERT INTO public.catalog_vehicles (
  id, category_id, brand, model, description, year, condition, fuel_type, transmission,
  drivetrain, body_style, displacement_cc, is_public, created_by, sort_order,
  public_price_from_usd, public_price_to_usd, public_price_blue, public_price_official
)
SELECT
  c.id, 'b0000000-0000-0000-0000-000000000001', c.marca, c.modelo, c.descripcion, 2025, 'new',
  c.combustible::public.catalog_fuel_type, 'automatic', 'delantera', 'crossover', c.cc, true,
  'a0000000-0000-0000-0000-000000000001', c.orden, c.desde, c.hasta,
  (SELECT quote_blue_dollar FROM public.app_settings WHERE id = 1),
  (SELECT quote_official_dollar FROM public.app_settings WHERE id = 1)
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000201'::uuid, 'BYD', 'Song Plus',
   'Crossover híbrido enchufable de cinco plazas.', 'plugin_hybrid', 1500, 10, 31900.00, 31900.00),
  ('d0000000-0000-0000-0000-000000000202'::uuid, 'Chery', 'Tiggo 7 Pro',
   'Crossover a gasolina de cinco plazas.', 'gasoline', 1600, 20, 21900.00, 23900.00)
) AS c(id, marca, modelo, descripcion, combustible, cc, orden, desde, hasta);

INSERT INTO public.catalog_vehicle_images (catalog_vehicle_id, url, sort_order)
SELECT
  i.id,
  'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%271200%27%20height=%27800%27%3E%3Crect%20width=%271200%27%20height=%27800%27%20fill=%27%23'
    || i.fondo || '%27/%3E%3Crect%20x=%27260%27%20y=%27380%27%20width=%27680%27%20height=%27170%27%20rx=%2760%27%20fill=%27%23'
    || i.carro || '%27/%3E%3Ccircle%20cx=%27420%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3Ccircle%20cx=%27780%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3C/svg%3E',
  0
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000201'::uuid, 'dbe4d8', '3f6212'),
  ('d0000000-0000-0000-0000-000000000202'::uuid, 'ece3d6', '7c2d12')
) AS i(id, fondo, carro);

-- -----------------------------------------------------------------------------
-- 6. EN OFICINA (web.vehiculos_oficina): dos unidades que coinciden en unos
--    campos y no en otros («Mostrar solo lo que cambia» del comparador).
-- -----------------------------------------------------------------------------
INSERT INTO public.office_vehicles (
  id, brand, model, title, year, color, condition, mileage_km, transmission, fuel_type,
  engine_type, drivetrain, body_style, doors, passengers, location, price_usd,
  is_negotiable, accepts_trade_in, status, is_public, sort_order, published_at, created_by,
  public_price_from_usd, public_price_to_usd, public_price_blue, public_price_official
)
SELECT
  o.id, o.marca, o.modelo, o.titulo, o.anio, o.color, 'used', o.km,
  o.transmision::public.transmission_type, 'gasoline', o.motor, '4x2', 'SUV', 5, 5,
  'Santa Cruz de la Sierra', o.hasta, o.negociable, o.permuta, 'available', true, o.orden,
  now() - interval '10 days', 'a0000000-0000-0000-0000-000000000001', o.desde, o.hasta,
  (SELECT quote_blue_dollar FROM public.app_settings WHERE id = 1),
  (SELECT quote_official_dollar FROM public.app_settings WHERE id = 1)
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000301'::uuid, 'Suzuki', 'Vitara', 'Suzuki Vitara GLX', 2019,
   'Plata', 61200, 'manual', '1.6L 4 cil.', true, false, 10, 15900.00, 16900.00),
  ('d0000000-0000-0000-0000-000000000302'::uuid, 'Kia', 'Sportage', 'Kia Sportage LX', 2020,
   'Blanco', 38500, 'automatic', '2.0L 4 cil.', false, true, 20, 21500.00, 21500.00)
) AS o(id, marca, modelo, titulo, anio, color, km, transmision, motor, negociable, permuta, orden,
       desde, hasta);

INSERT INTO public.office_vehicle_images (office_vehicle_id, url, sort_order)
SELECT
  i.id,
  'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%271200%27%20height=%27800%27%3E%3Crect%20width=%271200%27%20height=%27800%27%20fill=%27%23'
    || i.fondo || '%27/%3E%3Crect%20x=%27260%27%20y=%27380%27%20width=%27680%27%20height=%27170%27%20rx=%2760%27%20fill=%27%23'
    || i.carro || '%27/%3E%3Ccircle%20cx=%27420%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3Ccircle%20cx=%27780%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3C/svg%3E',
  0
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000301'::uuid, 'e5e7eb', '9ca3af'),
  ('d0000000-0000-0000-0000-000000000302'::uuid, 'f1ede4', 'fafaf9')
) AS i(id, fondo, carro);

-- -----------------------------------------------------------------------------
-- 7. CONTENIDO: guías, preguntas frecuentes y testimonios (con el
--    consentimiento completo, que la vista exige).
-- -----------------------------------------------------------------------------
INSERT INTO public.web_articles (
  slug, title, excerpt, body_html, reading_minutes, is_published, published_at, sort_order,
  author_id, created_by, category_id
)
SELECT
  g.slug, g.titulo, g.resumen, g.cuerpo, g.minutos, true, now() - g.hace, g.orden,
  'a0000000-0000-0000-0000-000000000011', 'a0000000-0000-0000-0000-000000000011',
  (SELECT id FROM public.web_article_categories WHERE slug = g.categoria)
FROM (VALUES
  ('como-leer-la-hoja-de-un-lote', 'Cómo leer la hoja de un lote',
   'Daño, código de título y llave: qué mirar antes de pujar.',
   '<p>Cada lote trae su hoja con el daño principal, el código de título y si enciende.</p>'
   '<p>Tu asesor te ayuda a leerla antes de pujar.</p>', 4, interval '20 days', 10, 'guia'),
  ('los-plazos-de-una-importacion', 'Los plazos de una importación',
   'Del patio de subasta a la entrega, fase por fase.',
   '<p>Una importación pasa por el embarque, el viaje y la nacionalización.</p>'
   '<p>En el portal ves en qué fase está la tuya.</p>', 5, interval '9 days', 20, 'proceso')
) AS g(slug, titulo, resumen, cuerpo, minutos, hace, orden, categoria);

INSERT INTO public.web_faqs (question, answer, category, is_published, sort_order) VALUES
  ('¿Puedo ver el vehículo antes de pujar?',
   'Te mostramos la hoja del lote y las fotos que publica la subasta.', 'usa', true, 10),
  ('¿Cuánto tarda en llegar?',
   'Depende del puerto de salida: tu asesor te dice el plazo de cada lote.', 'general', true, 20);

INSERT INTO public.web_testimonials (
  client_name, city, quote, vehicle_label, is_published, sort_order, created_by,
  consent_given_by, consent_given_at, consent_channel, consent_scope_city, consent_scope_vehicle
) VALUES
  ('Andrea V.', 'Cochabamba', 'Me explicaron cada paso y llegó en el plazo que me dijeron.',
   'Toyota RAV4', true, 10, 'a0000000-0000-0000-0000-000000000001',
   'Andrea V.', now() - interval '30 days', 'whatsapp', true, true),
  ('Luis M.', 'Santa Cruz de la Sierra', 'Supe en qué fase estaba mi camioneta sin tener que llamar.',
   'Nissan Frontier', true, 20, 'a0000000-0000-0000-0000-000000000001',
   'Luis M.', now() - interval '12 days', 'whatsapp', true, true);

-- -----------------------------------------------------------------------------
-- 8. PORTAL DEL CLIENTE: los siete accesos de los specs de e2e/portal-*.
--    Reproducen los cuatro expedientes de e2e/fixtures/portal/ con otros
--    nombres: completo (IPV-PRUEB), sin vehículos (IPV-2V3MQ), sin asesor
--    (IPV-CAMB2, que además debe cambiar la clave) y con la fase de hoy oculta
--    (IPV-HDN29). Más tres que no entran: revocado (IPV-REVK2), bloqueado
--    (IPV-BLQD2) y el que el spec de bloqueo traba y destraba (IPV-TRABA).
--    IPV-9Z9Z9 no existe a propósito. Cada lead nace con su asesor dueño, el
--    que lo crea (trigger del CRM).
-- -----------------------------------------------------------------------------
INSERT INTO public.leads (id, full_name, primary_phone, city, type, created_by, created_at)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Mariela Rojas', '+59171000001',
   'Santa Cruz de la Sierra', 'client', 'a0000000-0000-0000-0000-000000000011', now() - interval '120 days'),
  ('c0000000-0000-0000-0000-000000000047', 'Daniel Paredes', '+59171000047',
   'La Paz', 'lead', 'a0000000-0000-0000-0000-000000000001', now() - interval '20 days'),
  ('c0000000-0000-0000-0000-000000000010', 'Gonzalo Arteaga', '+59171000010',
   'Cochabamba', 'client', 'a0000000-0000-0000-0000-000000000012', now() - interval '90 days'),
  ('c0000000-0000-0000-0000-000000000020', 'Patricia Salvatierra', '+59171000020',
   'Tarija', 'client', 'a0000000-0000-0000-0000-000000000012', now() - interval '200 days'),
  ('c0000000-0000-0000-0000-000000000029', 'Lucía Fernández', '+59171000029',
   'Sucre', 'client', 'a0000000-0000-0000-0000-000000000013', now() - interval '150 days'),
  ('c0000000-0000-0000-0000-000000000015', 'Hernán Justiniano', '+59171000015',
   'Santa Cruz de la Sierra', 'client', 'a0000000-0000-0000-0000-000000000011', now() - interval '60 days'),
  ('c0000000-0000-0000-0000-000000000034', 'Roxana Vaca', '+59171000034',
   'Trinidad', 'client', 'a0000000-0000-0000-0000-000000000012', now() - interval '45 days');

-- El expediente «sin asesor»: el cliente se quedó sin nadie asignado.
UPDATE public.lead_advisors
   SET revoked_at = now() - interval '5 days', revoked_by = 'a0000000-0000-0000-0000-000000000001'
 WHERE lead_id = 'c0000000-0000-0000-0000-000000000010';

INSERT INTO public.lead_portal_access (
  lead_id, access_code, password_hash, is_enabled, must_change_password, failed_attempts,
  locked_until, granted_by, granted_at, revoked_by, revoked_at
)
SELECT
  a.lead, a.codigo, extensions.crypt(a.clave, extensions.gen_salt('bf')), a.revocado IS NULL,
  a.cambiar, a.intentos, a.hasta, 'a0000000-0000-0000-0000-000000000001', now() - interval '30 days',
  CASE WHEN a.revocado IS NOT NULL THEN 'a0000000-0000-0000-0000-000000000001'::uuid END, a.revocado
FROM (VALUES
  ('c0000000-0000-0000-0000-000000000001'::uuid, 'IPV-PRUEB', 'clave-de-prueba-1234', false, 0,
   NULL::timestamptz, NULL::timestamptz),
  ('c0000000-0000-0000-0000-000000000047'::uuid, 'IPV-2V3MQ', 'pppppppp', false, 0, NULL, NULL),
  ('c0000000-0000-0000-0000-000000000010'::uuid, 'IPV-CAMB2', 'cambiame1', true, 0, NULL, NULL),
  ('c0000000-0000-0000-0000-000000000020'::uuid, 'IPV-REVK2', 'revocado1', false, 0, NULL,
   now() - interval '10 days'),
  ('c0000000-0000-0000-0000-000000000029'::uuid, 'IPV-HDN29', 'faseoculta1', false, 0, NULL, NULL),
  ('c0000000-0000-0000-0000-000000000015'::uuid, 'IPV-BLQD2', 'bloqueada1', false, 5,
   now() + interval '100 years', NULL),
  ('c0000000-0000-0000-0000-000000000034'::uuid, 'IPV-TRABA', 'trabame1', false, 0, NULL, NULL)
) AS a(lead, codigo, clave, cambiar, intentos, hasta, revocado);

-- Los vehículos de los clientes: fuera de la vitrina y sin VIN. Entran en la
-- fase donde el CRM deja asignar el contenedor, como en el CRM de verdad.
--   · Ford F-150 (d…060) y Chevrolet Silverado (d…005): de IPV-PRUEB. El id de
--     la F-150 lo usa portal-documento-oculto.spec.ts.
--   · Toyota Hilux (d…071): de IPV-CAMB2, en viaje y con un pago.
--   · Jeep Grand Cherokee (d…064): de IPV-HDN29, hoy en una fase oculta.
INSERT INTO public.vehicles (
  id, lot, name, brand, model, year, color, location, transmission, platform, sale_status,
  image_url, image_url_2, current_state_id, current_lead_id, created_by, is_public
)
SELECT
  v.id, v.lote, v.nombre, v.marca, v.modelo, v.anio, v.color, v.ubicacion, 'automatic', 'copart',
  'SOLD',
  'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%271200%27%20height=%27800%27%3E%3Crect%20width=%271200%27%20height=%27800%27%20fill=%27%23'
    || v.fondo || '%27/%3E%3Crect%20x=%27260%27%20y=%27380%27%20width=%27680%27%20height=%27170%27%20rx=%2760%27%20fill=%27%23'
    || v.carro || '%27/%3E%3Ccircle%20cx=%27420%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3Ccircle%20cx=%27780%27%20cy=%27560%27%20r=%2762%27%20fill=%27%23222%27/%3E%3C/svg%3E',
  'data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%271200%27%20height=%27800%27%3E%3Crect%20width=%271200%27%20height=%27800%27%20fill=%27%23'
    || v.carro || '%27/%3E%3C/svg%3E',
  'e0000000-0000-0000-0000-000000000034', v.lead, v.asesor, false
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000060'::uuid, '56100060', 'Ford F-150', 'Ford', 'F-150', 2020,
   'Azul', 'CA - Los Angeles', 'c0000000-0000-0000-0000-000000000001'::uuid,
   'a0000000-0000-0000-0000-000000000011'::uuid, 'dbe3ee', '1d4ed8'),
  ('d0000000-0000-0000-0000-000000000005'::uuid, '56100005', 'Chevrolet Silverado', 'Chevrolet',
   'Silverado', 2021, 'Rojo', 'AZ - Phoenix', 'c0000000-0000-0000-0000-000000000001',
   'a0000000-0000-0000-0000-000000000011', 'efe1df', 'b91c1c'),
  ('d0000000-0000-0000-0000-000000000071'::uuid, '56100071', 'Toyota Hilux', 'Toyota', 'Hilux', 2019,
   'Blanco', 'TX - Houston', 'c0000000-0000-0000-0000-000000000010',
   'a0000000-0000-0000-0000-000000000012', 'e7e5df', 'f8f8f6'),
  ('d0000000-0000-0000-0000-000000000064'::uuid, '56100064', 'Jeep Grand Cherokee', 'Jeep',
   'Grand Cherokee', 2020, 'Negro', 'NV - Las Vegas', 'c0000000-0000-0000-0000-000000000029',
   'a0000000-0000-0000-0000-000000000013', 'dcdcdc', '111827')
) AS v(id, lote, nombre, marca, modelo, anio, color, ubicacion, lead, asesor, fondo, carro);

-- El embarque, asignado en «Preparando el envío».
INSERT INTO public.vehicle_transport (vehicle_id, booking_reference, container_number, departed_at, eta, updated_by)
VALUES
  ('d0000000-0000-0000-0000-000000000060', 'BKG-PRUEBA-0060', 'PRBU0000601',
   current_date - 70, current_date - 52, 'a0000000-0000-0000-0000-000000000001'),
  ('d0000000-0000-0000-0000-000000000071', 'BKG-PRUEBA-0071', 'PRBU0000711',
   current_date - 6, current_date + 18, 'a0000000-0000-0000-0000-000000000001'),
  ('d0000000-0000-0000-0000-000000000064', 'BKG-PRUEBA-0064', 'PRBU0000641',
   current_date - 40, current_date - 18, 'a0000000-0000-0000-0000-000000000001');

-- La declaración de aduana, en «En nacionalización».
UPDATE public.vehicles
   SET current_state_id = 'e0000000-0000-0000-0000-000000000070',
       updated_by = 'a0000000-0000-0000-0000-000000000001'
 WHERE id IN ('d0000000-0000-0000-0000-000000000060', 'd0000000-0000-0000-0000-000000000064');

INSERT INTO public.customs_declarations (id, dui_number, aforo_channel, accepted_at, tax_due_date, created_by)
VALUES
  ('f0000000-0000-0000-0000-000000000060', '2026-C-900060', 'green', current_date - 30,
   current_date - 27, 'a0000000-0000-0000-0000-000000000001'),
  ('f0000000-0000-0000-0000-000000000064', '2026-C-900064', 'yellow', current_date - 8,
   current_date - 1, 'a0000000-0000-0000-0000-000000000001');

INSERT INTO public.customs_declaration_vehicles (declaration_id, vehicle_id, added_by)
VALUES
  ('f0000000-0000-0000-0000-000000000060', 'd0000000-0000-0000-0000-000000000060',
   'a0000000-0000-0000-0000-000000000001'),
  ('f0000000-0000-0000-0000-000000000064', 'd0000000-0000-0000-0000-000000000064',
   'a0000000-0000-0000-0000-000000000001');

-- Y la fase de hoy de cada uno.
UPDATE public.vehicles AS v
   SET current_state_id = h.fase, updated_by = 'a0000000-0000-0000-0000-000000000001'
  FROM (VALUES
    ('d0000000-0000-0000-0000-000000000060'::uuid, 'e0000000-0000-0000-0000-000000000085'::uuid),
    ('d0000000-0000-0000-0000-000000000071', 'e0000000-0000-0000-0000-000000000045'),
    ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000080')
  ) AS h(vehiculo, fase)
 WHERE v.id = h.vehiculo;

-- La línea de tiempo: cada fase por la que pasó, con su fecha.
INSERT INTO public.vehicle_state_history (vehicle_id, from_state_id, to_state_id, changed_by, changed_at)
SELECT
  h.vehiculo,
  lag(h.fase) OVER (PARTITION BY h.vehiculo ORDER BY h.hace DESC),
  h.fase, 'a0000000-0000-0000-0000-000000000001', now() - h.hace
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000060'::uuid, 'e0000000-0000-0000-0000-000000000010'::uuid, interval '95 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000020', interval '90 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000034', interval '80 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000045', interval '70 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000050', interval '52 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000070', interval '32 days'),
  ('d0000000-0000-0000-0000-000000000060', 'e0000000-0000-0000-0000-000000000085', interval '4 days'),
  ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000010', interval '30 days'),
  ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000020', interval '25 days'),
  ('d0000000-0000-0000-0000-000000000005', 'e0000000-0000-0000-0000-000000000034', interval '9 days'),
  ('d0000000-0000-0000-0000-000000000071', 'e0000000-0000-0000-0000-000000000020', interval '20 days'),
  ('d0000000-0000-0000-0000-000000000071', 'e0000000-0000-0000-0000-000000000034', interval '12 days'),
  ('d0000000-0000-0000-0000-000000000071', 'e0000000-0000-0000-0000-000000000045', interval '6 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000020', interval '60 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000034', interval '50 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000045', interval '40 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000050', interval '18 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000070', interval '9 days'),
  ('d0000000-0000-0000-0000-000000000064', 'e0000000-0000-0000-0000-000000000080', interval '2 days')
) AS h(vehiculo, fase, hace);

-- Documentos de la F-150. El «Checklist de alistamiento» es de un tipo que el
-- cliente podría ver, pero está marcado como oculto: es el caso de
-- portal-documento-oculto.spec.ts, que lo busca por tipo (uno solo) y por su
-- storage_path.
INSERT INTO public.vehicle_documents (
  vehicle_id, document_type_id, status, storage_path, filename, mime_type, issued_at, received_at,
  is_client_visible, uploaded_by
)
SELECT
  'd0000000-0000-0000-0000-000000000060', dt.id, d.estado, d.ruta, d.archivo, 'application/pdf',
  current_date - 40, current_date - 20, d.visible, 'a0000000-0000-0000-0000-000000000011'
FROM (VALUES
  ('Título de propiedad', 'approved', 'vehiculos/0060/titulo-de-propiedad.pdf', 'titulo-de-propiedad-0060.pdf', true),
  ('RUAT', 'uploaded', 'vehiculos/0060/ruat.pdf', 'ruat-0060.pdf', true),
  ('Checklist de alistamiento', 'uploaded', 'vehiculos/0060/checklist-de-alistamiento.pdf',
   'checklist-de-alistamiento-0060.pdf', false)
) AS d(tipo, estado, ruta, archivo, visible)
JOIN public.document_types dt ON dt.name = d.tipo;

-- Novedades: una para el cliente y una interna, que el portal no muestra.
INSERT INTO public.vehicle_follow_ups (
  vehicle_id, created_by, type, visibility, status, summary, detail, happened_at, is_client_visible
) VALUES
  ('d0000000-0000-0000-0000-000000000060', 'a0000000-0000-0000-0000-000000000011', 'note', 'public',
   'completed', 'Pasó la revisión de alistamiento sin observaciones.',
   'Queda la limpieza final y coordinamos la entrega.', now() - interval '2 days', true),
  ('d0000000-0000-0000-0000-000000000060', 'a0000000-0000-0000-0000-000000000011', 'note', 'private',
   'completed', 'Nota interna: revisar el cobro de almacenaje.', NULL, now() - interval '3 days', false);

-- Pagos: los confirmados salen en el portal; el que no, no.
INSERT INTO public.vehicle_payments (
  vehicle_id, lead_id, concept, amount_usd, amount_bob, payment_method, payment_date, reference,
  is_confirmed, purpose, created_by
)
SELECT
  p.vehiculo, p.lead, p.concepto, p.usd, round(p.usd * 6.96, 2), p.medio::public.payment_method,
  current_date - p.hace, p.referencia, p.confirmado, 'vehicle', 'a0000000-0000-0000-0000-000000000011'
FROM (VALUES
  ('d0000000-0000-0000-0000-000000000060'::uuid, 'c0000000-0000-0000-0000-000000000001'::uuid,
   'Cuota 1', 4000.00, 'cash', 88, 'PRB-000601', true),
  ('d0000000-0000-0000-0000-000000000060', 'c0000000-0000-0000-0000-000000000001',
   'Cuota 2', 4000.00, 'transfer', 75, 'PRB-000602', true),
  ('d0000000-0000-0000-0000-000000000060', 'c0000000-0000-0000-0000-000000000001',
   'Saldo final', 6500.00, 'check', 30, 'PRB-000603', true),
  ('d0000000-0000-0000-0000-000000000060', 'c0000000-0000-0000-0000-000000000001',
   'Almacenaje', 350.00, 'transfer', 1, 'PRB-000604', false),
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001',
   'Cuota 1', 4000.00, 'transfer', 24, 'PRB-000051', true),
  ('d0000000-0000-0000-0000-000000000071', 'c0000000-0000-0000-0000-000000000010',
   'Cuota 1', 4000.00, 'transfer', 19, 'PRB-000711', true),
  ('d0000000-0000-0000-0000-000000000064', 'c0000000-0000-0000-0000-000000000029',
   'Cuota 1', 4000.00, 'cash', 58, 'PRB-000641', true),
  ('d0000000-0000-0000-0000-000000000064', 'c0000000-0000-0000-0000-000000000029',
   'Cuota 2', 4000.00, 'transfer', 45, 'PRB-000642', true)
) AS p(vehiculo, lead, concepto, usd, medio, hace, referencia, confirmado);
