-- =============================================================================
-- seed.sql: los datos de la base de un carril y del CI de la web
-- -----------------------------------------------------------------------------
-- Todo lo de acá es inventado: nombres, teléfonos, correos, VIN, lotes y textos.
-- Ningún dato de una persona real ni de producción.
--
-- Se carga después de la foto del esquema que publica el CRM
-- (.proyecto/contratos/web-base.sql, que entra como la única migración),
-- con el rol postgres (supabase/config.toml › [db.seed]).
-- =============================================================================

-- La foto lo pide: sin la fila 1 de app_settings y la de web_settings, web.vehiculos sale vacía.
INSERT INTO public.app_settings (id) VALUES (1);
INSERT INTO public.web_settings (id) VALUES (1);
