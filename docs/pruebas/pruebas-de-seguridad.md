# Pruebas de seguridad

Qué se revisó de seguridad, cómo se probó y qué salió. Cada punto dice si lo cubre una prueba automatizada que corre en el CI o si se revisó a mano en producción. Las pruebas manuales se hicieron el 5 de diciembre de 2026 contra `api.20-80-56-138.sslip.io` sin escribir datos.

El detalle de cómo funciona el acceso está en [autenticacion.md](../autenticacion.md).

## Resumen

| Tema                  | Cómo se probó                      | Resultado                             |
| --------------------- | ---------------------------------- | ------------------------------------- |
| Autenticación         | Pest y revisión en producción      | Pasó                                  |
| Autorización por rol  | Pest                               | Pasó                                  |
| Protección de rutas   | Pest, E2E y revisión en producción | Pasó                                  |
| Token de la app móvil | Pest                               | Pasó                                  |
| CSRF                  | Revisión en producción             | Pasó                                  |
| Inyección SQL y NoSQL | Revisión de código y en producción | Pasó                                  |
| XSS                   | Revisión de código                 | Pasó                                  |
| Datos sensibles       | Pest y revisión en producción      | Pasó                                  |
| Cabeceras y HTTPS     | Revisión en producción             | Pasó                                  |
| Dependencias          | `composer audit` y `pnpm audit`    | Pasó, con dos avisos aceptados (S-02) |

## 1. Autenticación

| Prueba                                                                                    | Cómo                                                             | Resultado |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | --------- |
| Las contraseñas se guardan con bcrypt de 12 rondas y nunca salen en la API                | `SesionTest` ("devuelve el usuario con su rol y sin contraseña") | Pasó      |
| La contraseña pide 8 caracteres, mayúscula, minúscula y número                            | `RecuperacionTest`, `PreguntaSecretaTest`                        | Pasó      |
| El login no dice si falló el correo o la contraseña                                       | `SesionTest`, `SesionMovilTest`                                  | Pasó      |
| Al sexto intento fallido en un minuto responde 429, contando la IP real detrás del proxy  | `SesionTest`                                                     | Pasó      |
| El segundo factor es obligatorio para el administrador y sin el código no entra a nada    | `SegundoFactorTest`                                              | Pasó      |
| Un código de segundo factor sirve una vez, vence y se bloquea a los 5 intentos            | `SegundoFactorTest`                                              | Pasó      |
| La recuperación responde igual si el correo existe o no                                   | `RecuperacionTest`, `PreguntaSecretaTest`                        | Pasó      |
| El enlace de recuperación sirve una sola vez y al usarlo se revocan los tokens de la app  | `RecuperacionTest`                                               | Pasó      |
| La respuesta secreta se guarda como hash                                                  | `PreguntaSecretaTest`                                            | Pasó      |
| Un usuario desactivado o dado de baja no entra y se le cierra la sesión                   | `SesionTest`, `UsuariosTest`                                     | Pasó      |
| Un administrador puede ver y cerrar las sesiones de otro usuario, y ventas no             | `SesionActivaTest`                                               | Pasó      |
| Los inicios de sesión, los fallidos y los cierres quedan en la bitácora sin la contraseña | `BitacoraAuditoriaTest`                                          | Pasó      |

## 2. Autorización y protección de rutas

Todas las rutas privadas pasan por `auth:sanctum`, el middleware `activo` y `role:` de Spatie Permission. Ocultar un botón en el panel no basta, el servidor revisa en cada petición (RNF-03).

| Prueba                                                                          | Cómo                                                       | Resultado |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------- | --------- |
| Sin sesión, `/api/lotes` responde 401                                           | `ControlAccesoTest` y en producción (`curl` respondió 401) | Pasó      |
| Un rol que no corresponde recibe 403                                            | `ControlAccesoTest` y las pruebas de cada módulo           | Pasó      |
| El encargado solo captura en sus áreas                                          | `CapturaParadaTest`, `ImprevistosTest`                     | Pasó      |
| El encargado y la app no reciben tarifas ni costos                              | `ConsultaLoteTest`, `SesionMovilTest`                      | Pasó      |
| El tablero, la bitácora general y las notificaciones son solo del administrador | `TableroTest`, `BitacoraAuditoriaTest`, `NotificacionTest` | Pasó      |
| Un usuario no puede cerrar sesiones ni leer notificaciones ajenas               | `SesionActivaTest`, `NotificacionTest`                     | Pasó      |
| El administrador no puede quitarse su rol ni darse de baja                      | `UsuariosTest`                                             | Pasó      |
| En el panel, una ruta sin sesión manda al login                                 | E2E y `sesion.spec.ts`                                     | Pasó      |

## 3. Token de la app móvil

La app recibe un token personal de Sanctum con la habilidad `lotes:read`. Además de su rol, cada ruta revisa esa habilidad.

| Prueba                                                                  | Cómo                                  | Resultado |
| ----------------------------------------------------------------------- | ------------------------------------- | --------- |
| Solo encargados y administradores activos reciben token                 | `SesionMovilTest`                     | Pasó      |
| Con el token solo se leen lotes. Todo lo demás responde 403             | `SesionMovilTest`                     | Pasó      |
| Con el token no llegan costos aunque sea administrador                  | `SesionMovilTest`, `SemaforoLoteTest` | Pasó      |
| El token vence a los 30 días y la lista de sesiones ya no lo muestra    | `SesionMovilTest`, `SesionActivaTest` | Pasó      |
| Cerrar sesión borra solo el token de ese dispositivo                    | `SesionMovilTest`                     | Pasó      |
| Un token cerrado desde Sesiones deja de servir en la siguiente petición | `SesionActivaTest`                    | Pasó      |

## 4. CSRF

El panel usa la cookie de sesión de Sanctum. Antes del login pide `/sanctum/csrf-cookie` y manda el token en `X-XSRF-TOKEN`.

| Prueba                                                                                    | Cómo                                                                                                                             | Resultado |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------- |
| Un `POST /login` desde el origen del panel sin el token CSRF responde 419                 | En producción con `curl`                                                                                                         | Pasó      |
| La cookie de sesión sale con `secure`, `httponly` y `samesite=lax`                        | En producción, cabecera `Set-Cookie`                                                                                             | Pasó      |
| CORS solo acepta los orígenes propios                                                     | En producción, con `Origin` del panel devuelve ese origen y con `https://evil.example` no devuelve `Access-Control-Allow-Origin` | Pasó      |
| La app móvil no usa cookies, manda el token en `Authorization`, así que no le aplica CSRF | Revisión de código                                                                                                               | Pasó      |

## 5. Inyección

| Prueba                                                                                                                                              | Cómo                                                                                                                                      | Resultado |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| No hay SQL armado a mano. Todo pasa por Eloquent con parámetros                                                                                     | Búsqueda en `apps/api/app` y `routes` de `DB::raw`, `whereRaw`, `selectRaw`, `orderByRaw`, `DB::select` y `DB::statement`. Sin resultados | Pasó      |
| Toda entrada pasa por un Form Request antes de llegar a la base                                                                                     | Revisión de los controladores                                                                                                             | Pasó      |
| `/api/publico/productos/1 OR 1=1` y `/api/publico/productos/1'--` responden 404 porque la ruta solo acepta números                                  | En producción con `curl`                                                                                                                  | Pasó      |
| Los filtros de la bitácora en MongoDB se validan contra enums y el usuario se convierte a entero, así que no se puede mandar un operador como `$ne` | `ConsultarBitacoraRequest` y `LectorBitacoraMongo`                                                                                        | Pasó      |

## 6. XSS

| Prueba                                                               | Cómo                                                                                                | Resultado |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------- |
| El panel (Vue) y el sitio (Astro) escapan todo el texto que muestran | Búsqueda de `v-html`, `set:html` e `innerHTML` en `apps/panel/src` y `apps/web/src`. Sin resultados | Pasó      |
| La API solo responde JSON, no arma HTML con datos del usuario        | Revisión de código                                                                                  | Pasó      |
| El navegador no adivina el tipo de contenido                         | En producción, `X-Content-Type-Options: nosniff`                                                    | Pasó      |

## 7. Datos sensibles

| Prueba                                                                                                     | Cómo                                                                                                                       | Resultado |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------- |
| Ninguna ruta pública ni evento del catálogo trae precios, costos ni existencias de insumos (RNF-04)        | `CatalogoPublicoTest` y en producción (la respuesta de `/api/publico/productos` no tiene ningún campo `precio` ni `costo`) | Pasó      |
| El semáforo no muestra el precio de mayoreo, solo el color y el motivo                                     | `SemaforoLoteTest`                                                                                                         | Pasó      |
| La bitácora no guarda contraseñas, respuestas secretas ni tokens                                           | `BitacoraAuditoriaTest`                                                                                                    | Pasó      |
| El contacto público no trae datos privados                                                                 | `ContactoPublicoTest`                                                                                                      | Pasó      |
| Producción corre con `APP_ENV=production` y `APP_DEBUG=false`, así que los errores no muestran código      | `infra/docker/api/Dockerfile`                                                                                              | Pasó      |
| Los `.env` y las llaves no están en el repositorio. En el CI y el servidor salen de los secretos de GitHub | `.gitignore` y `deploy.yml`                                                                                                | Pasó      |
| Las pruebas no pueden escribir en Neon ni en Atlas                                                         | `phpunit.xml` y `SinMongoTest`                                                                                             | Pasó      |

## 8. Cabeceras y HTTPS

| Prueba                                                                                                                        | Cómo                                               | Resultado |
| ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------- |
| Todo va por HTTPS con certificado de Let's Encrypt que Caddy renueva solo (RNF-02)                                            | En producción, `http://` responde 308 a `https://` | Pasó      |
| `Strict-Transport-Security: max-age=31536000; includeSubDomains`                                                              | En producción                                      | Pasó      |
| `Referrer-Policy: strict-origin-when-cross-origin` y sin cabecera `Server`                                                    | En producción                                      | Pasó      |
| `X-Frame-Options: DENY` y `Content-Security-Policy: frame-ancestors 'none'`, para que ningún sitio meta el panel en un iframe | `infra/caddy/Caddyfile` (S-03)                     | Pasó      |

## 9. Dependencias

| Prueba                | Resultado                                                                  |
| --------------------- | -------------------------------------------------------------------------- |
| `pnpm composer audit` | Sin vulnerabilidades después de subir a Laravel 13.45 y Symfony 8.2 (S-01) |
| `pnpm audit --prod`   | Quedan 2 avisos moderados de `minimatch`, que solo usa ESLint (S-02)       |

## Hallazgos

| ID   | Hallazgo                                                                                                                                                                                                                                                                                                             | Severidad | Estado                                                |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------------------------------------------------- |
| S-01 | `laravel/framework` 13.33.0 tenía 18 avisos, 2 altos (negación de servicio con un número de exponente enorme y con un JSON armado), y Symfony tenía avisos en `http-foundation`, `http-kernel`, `mailer` y `routing`                                                                                                 | Alta      | Corregido en #170 con Laravel 13.45.0 y Symfony 8.2.0 |
| S-02 | `vite`, `sharp`, `undici`, `zod`, `source-map-js`, `terser`, `astro` y `cross-spawn` tenían avisos. Se subieron dentro de su rango en #170. Quedan 2 de `minimatch` que piden una versión mayor que la que acepta ESLint. Se aceptan porque solo corre al revisar el código en local y en el CI, nunca en producción | Baja      | Aceptado                                              |
| S-03 | Faltaban `Content-Security-Policy` y `X-Frame-Options`, así que el panel se podía cargar dentro de un iframe de otro sitio                                                                                                                                                                                           | Media     | Corregido en #171                                     |
| S-04 | Los tokens de la app no vencían (`expiration` en `null` en `config/sanctum.php`), así que un celular perdido seguía con acceso de lectura hasta que alguien cerrara su sesión                                                                                                                                        | Baja      | Corregido en #172, ahora vencen a los 30 días         |
