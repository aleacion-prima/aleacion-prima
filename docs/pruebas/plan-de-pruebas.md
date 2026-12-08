# Plan de pruebas

Qué se prueba en Aleación Prima, con qué herramienta, quién lo hace y cuándo un cambio se considera aceptado. Los casos concretos están en [casos-de-prueba.md](./casos-de-prueba.md) y los defectos encontrados en [registro-de-defectos.md](./registro-de-defectos.md).

## 1. Objetivos

1. Revisar que cada requerimiento implementado de [requerimientos.md](../requerimientos.md) funcione como dice su criterio de aceptación.
2. Evitar que un cambio rompa algo que ya funcionaba. Todas las pruebas corren en cada Pull Request y si alguna falla no se puede hacer merge.
3. Probar las reglas que no se ven en pantalla, como los permisos por rol, el token de solo lectura de la app, las transacciones, los costos y que el sitio público nunca muestre precios.
4. Probar en el navegador los flujos que usa una persona (iniciar sesión, crear y avanzar un lote, publicar un producto) con la API y las bases de datos de verdad.
5. Guardar evidencia de cada ejecución en GitHub Actions y de cada defecto como issue de tipo Bug con el PR que lo corrige.

## 2. Alcance

### Dentro

| Módulo                                          | Requerimientos                                                |
| ----------------------------------------------- | ------------------------------------------------------------- |
| Acceso, sesiones y recuperación                 | RF-01 a RF-05, RF-43, MFA, sesiones activas, pregunta secreta |
| Catálogos (áreas, productos, insumos, usuarios) | RF-06 a RF-09, RF-52                                          |
| Inventario                                      | RF-10 a RF-15                                                 |
| Lotes: creación, recorrido, cierre, ajustes     | RF-16 a RF-24, RF-49                                          |
| Captura en planta e imprevistos                 | RF-25 a RF-31, RF-48, RF-50, RF-51                            |
| Costos                                          | RF-32, RF-33                                                  |
| Tablero, bitácora y notificaciones              | RF-34 a RF-38, RF-54                                          |
| App móvil (solo lectura)                        | RF-43 a RF-45                                                 |
| Sitio público                                   | RF-46, RF-47                                                  |
| No funcionales                                  | RNF-01 a RNF-07, RNF-10, RNF-15                               |

### Fuera

- Ventas, clientes y chat de cotizaciones (RF-39 a RF-42): son recortables y no se implementaron.
- Pruebas de carga y estrés. RNF-09 (respuesta menor a 1 s) se mide a mano en producción, no con una suite.
- Compatibilidad con Firefox, Edge y versiones de Android (RNF-14): se revisa a mano, Playwright solo corre Chromium.

## 3. Tipos de pruebas

| Tipo                   | Qué cubre                                                                                                       | Herramienta                                        | Dónde viven                                                                                                          | Cuántas hoy                         |
| ---------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Unitarias (backend)    | Enums, cálculo de costo, validador de recorrido, semáforo                                                       | Pest                                               | `apps/api/tests/Unit`, parte de `tests/Feature`                                                                      | 461 casos (unitarias e integración) |
| Integración (API + BD) | Cada endpoint con su Form Request, rol, transacción y respuesta, contra SQLite en memoria con `RefreshDatabase` | Pest + `Pest\Laravel`                              | `apps/api/tests/Feature`                                                                                             | en el conteo de arriba              |
| Unitarias (frontend)   | Componentes, composables, stores y el cliente HTTP del panel y la app móvil                                     | Vitest + Vue Test Utils                            | `*.spec.ts` junto a cada componente en `apps/panel/src`                                                              | 147                                 |
| Extremo a extremo      | Flujos completos en el navegador, del panel a la API, la base de datos y el sitio público                       | Playwright (Chromium)                              | `e2e/tests/panel`, `e2e/tests/web`                                                                                   | 4                                   |
| Seguridad              | Autenticación, roles, alcance del token, CSRF, inyección, XSS, que no salgan precios en público                 | Pest + revisión documentada                        | `ControlAccesoTest`, `SesionMovilTest`, `CatalogoPublicoTest` y [pruebas-de-seguridad.md](./pruebas-de-seguridad.md) |                                     |
| Análisis estático      | Tipos y errores sin ejecutar el código                                                                          | Larastan nivel 5, `vue-tsc`, `astro check`, ESLint | todo el repo                                                                                                         |                                     |
| Rendimiento            | RNF-10 del sitio público                                                                                        | Lighthouse (móvil)                                 | nota en [requerimientos.md](../requerimientos.md)                                                                    |                                     |
| Aceptación             | Que la tarea cumple los criterios de su issue                                                                   | Revisión manual del PR                             | el PR en GitHub                                                                                                      |                                     |

### Cobertura

El job API del CI corre Pest con `pcov` y falla si la cobertura de `apps/api/app` baja de 90 %. El resumen sale en la página del run de GitHub Actions y el reporte HTML queda como artefacto `cobertura-api` durante 30 días. Al 5 de diciembre de 2026 la cobertura es de 96.7 %. Las únicas clases en 0 % son las que escriben y leen en MongoDB (`EscritorBitacoraMongo`, `LectorBitacoraMongo` y `AlmacenImprevistosMongo`), porque las pruebas no se conectan a Mongo y usan sus versiones falsas.

### Reglas de las pruebas

- Las pruebas de Pest nunca tocan una base real. Corren sobre SQLite en memoria y `phpunit.xml` fuerza una `MONGODB_URI` inválida, así que si una prueba intenta usar MongoDB falla en vez de escribir en Atlas. La bitácora se prueba con `Bitacora::fake()`.
- El E2E sí usa PostgreSQL y MongoDB, pero son contenedores del job de GitHub Actions que se crean con migraciones y seeders y se borran al terminar.
- Los usuarios, productos y lotes de prueba salen de las factories y los seeders. Todos son ficticios.
- Cada bug lleva su prueba. Primero se abre la issue Bug y el PR que la cierra agrega la prueba que reproduce el error.

## 4. Entornos

| Entorno    | Backend                               | Bases de datos                               | Para qué                                          |
| ---------- | ------------------------------------- | -------------------------------------------- | ------------------------------------------------- |
| Local      | Docker (`pnpm api:up`)                | PostgreSQL y MongoDB en Docker               | Desarrollo y pruebas manuales                     |
| CI         | `php artisan serve` en GitHub Actions | SQLite en memoria (Pest), contenedores (E2E) | Validar cada PR                                   |
| Producción | Azure VM con Caddy y FrankenPHP       | Neon y MongoDB Atlas                         | Pruebas de humo y Lighthouse tras cada despliegue |

## 5. Criterios de aceptación

### De un cambio (para hacer merge)

1. El CI pasa completo: Frontend (lint, tipos, formato, Vitest), API (Pint, Larastan, Pest con cobertura de al menos 90 %) y E2E.
2. Tiene al menos una aprobación de otra persona del equipo.
3. El PR incluye o actualiza las pruebas de lo que cambió (checklist de la plantilla).
4. Si corrige un bug, enlaza su issue y trae la prueba que lo reproduce.

La regla de `main` en GitHub exige la aprobación y los tres checks (Frontend, API y E2E) con la rama al día, solo permite Squash and merge y prohíbe borrar la rama o forzar el push.

### De una tarea (para cerrarla)

1. Cumple cada criterio de aceptación escrito en su issue.
2. Está desplegada en producción y se revisó ahí.

### De la entrega

1. Todos los casos de [casos-de-prueba.md](./casos-de-prueba.md) en estado "Pasó". Al 8 de diciembre de 2026 todos pasan salvo CP-42, que depende de D-22.
2. Ningún defecto de severidad alta o crítica abierto en [registro-de-defectos.md](./registro-de-defectos.md).
3. Sitio público con 90 o más en Lighthouse móvil (RNF-10). Al 8 de diciembre de 2026 lo cumplen el inicio y el catálogo, la ficha del producto no (D-22).

### De suspensión

Si `main` queda con el CI en rojo, nadie hace merge de otra cosa hasta que se corrija.

## 6. Herramientas

| Herramienta                            | Versión | Uso                                           | Comando                       |
| -------------------------------------- | ------- | --------------------------------------------- | ----------------------------- |
| Pest                                   | 4       | Unitarias e integración del backend           | `pnpm test:api`               |
| Larastan                               | nivel 5 | Análisis estático de PHP                      | `pnpm analyse:api`            |
| Vitest                                 | 5       | Unitarias del panel y la app                  | `pnpm test`                   |
| Playwright                             | 1.63    | Extremo a extremo                             | `pnpm test:e2e`               |
| ESLint, Prettier, vue-tsc, astro check |         | Estilo y tipos                                | `pnpm lint`, `pnpm typecheck` |
| GitHub Actions                         |         | Corre todo en cada PR y en cada push a `main` | `.github/workflows/ci.yml`    |
| Lighthouse                             |         | Rendimiento del sitio                         | Chrome DevTools               |
| GitHub Issues                          |         | Registro de defectos (tipo Bug)               |                               |

`pnpm check` corre en local lo mismo que el CI salvo el E2E.

## 7. Responsables

| Rol             | Persona                        | Responsabilidad en las pruebas                                                |
| --------------- | ------------------------------ | ----------------------------------------------------------------------------- |
| Product Owner   | Humberto                       | Escribe los criterios de aceptación de cada issue y acepta la tarea terminada |
| Scrum Master    | Cesar                          | Plan de pruebas, CI, E2E, casos de prueba y registro de defectos              |
| Desarrolladores | Julio, Paloma, Humberto, Cesar | Cada quien escribe las pruebas Pest y Vitest de lo que implementa             |
| Revisor del PR  | Quien apruebe                  | Verifica que el cambio trae pruebas y sigue "Cómo probarlo" del PR            |

## 8. Calendario

| Momento                      | Qué se prueba                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| En cada commit (local)       | ESLint, Prettier y Pint sobre los archivos cambiados (lint-staged) y commitlint, con husky  |
| En cada PR                   | Todo el CI, incluido el E2E                                                                 |
| Al hacer merge a `main`      | El CI otra vez y el despliegue automático a producción                                      |
| Al cerrar cada sprint        | Repaso manual de los casos de prueba en producción y actualización del registro de defectos |
| Antes de la entrega (10 dic) | Ejecución completa de los casos de prueba y medición de Lighthouse en producción            |

## 9. Riesgos

| Riesgo                                        | Mitigación                                                          |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Un test escribe por accidente en Neon o Atlas | SQLite en memoria y `MONGODB_URI` inválida forzada en `phpunit.xml` |
| SQLite se comporta distinto que PostgreSQL    | El E2E corre contra PostgreSQL 18 real en el CI                     |
| El E2E falla de forma intermitente            | Dos reintentos en el CI y traza en el primer reintento              |
| Se hace merge sin pruebas                     | Checklist de la plantilla de PR y revisión obligatoria              |
