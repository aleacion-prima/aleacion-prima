# Aleación Prima

Sistema de trazabilidad de lotes para una fundición. Registra el recorrido de cada lote por las áreas de la planta (piezas, merma, retornos de metal, tiempos, responsables e imprevistos) y calcula su costo real por lote y por pieza.

Son tres aplicaciones sobre una misma API:

| Aplicación    | Para quién                                 | Qué hace                                                                                        |
| ------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Panel web     | Administrador, ventas y encargados de área | Captura del recorrido, tablero en tiempo real, inventario, costos, etiquetas con QR y auditoría |
| App Android   | Encargados de área                         | Escanea el QR de un lote y muestra su estado, área actual e historial. Solo lectura             |
| Sitio público | Clientes                                   | Catálogo con disponibilidad en tiempo real, sin precios                                         |

![Tablero del panel](./docs/manual/img/04-tablero.png)

## Capturas

| Detalle del lote                                           | Etiqueta con QR                                          |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| ![Detalle del lote](./docs/manual/img/07-detalle-lote.png) | ![Etiqueta con QR](./docs/manual/img/09-etiqueta-qr.png) |

| App Android                                       | Sitio público                                        |
| ------------------------------------------------- | ---------------------------------------------------- |
| ![App Android](./docs/manual/img/25-app-lote.png) | ![Catálogo](./docs/manual/img/21-sitio-catalogo.png) |

Todas las pantallas están en el [manual de usuario](./docs/manual/README.md).

## Stack

| Parte           | Tecnologías                                                                          |
| --------------- | ------------------------------------------------------------------------------------ |
| API             | Laravel (PHP 8.4), Sanctum, Reverb, Spatie Permission, Pennant, Scramble, FrankenPHP |
| Panel y app     | Quasar (Vue 3 + TypeScript), Pinia, VueUse, Laravel Echo, Capacitor                  |
| Sitio           | Astro con islas de Vue                                                               |
| Datos           | PostgreSQL (Neon) para lo transaccional y MongoDB (Atlas) para la bitácora           |
| Pruebas         | Pest, Larastan, Vitest y Playwright                                                  |
| Infraestructura | Docker Compose, Caddy, GitHub Actions y una VM de Azure                              |

Es un monorepo con pnpm workspaces: `apps/api`, `apps/panel`, `apps/web`, `packages/types` (tipos compartidos de la API) y `e2e`.

![Arquitectura](./docs/diagramas/img/arquitectura.svg)

## Decisiones interesantes

Cada una tiene su [ADR](./docs/decisiones/README.md) con el contexto y las alternativas descartadas.

- Sanctum sin JWT. El panel usa cookie de sesión con CSRF y la app usa tokens con abilities de solo lectura, que el backend valida además del rol ([ADR-0001](./docs/decisiones/0001-sanctum-sin-jwt.md), [ADR-0002](./docs/decisiones/0002-un-guard-roles-y-abilities.md)).
- PostgreSQL es la fuente de verdad. La bitácora va a MongoDB después del commit y tolera que Mongo falle sin perder la operación ([ADR-0003](./docs/decisiones/0003-postgres-y-mongo.md)).
- El costo se congela. Al crear un lote se copian el recorrido, la receta y las tarifas vigentes, y un lote terminado no se reabre, se corrige con ajustes ([ADR-0009](./docs/decisiones/0009-recorrido-por-lote.md), [ADR-0011](./docs/decisiones/0011-sin-reapertura.md)).
- La app Android sale del mismo código que el panel. Quasar quita en compilación todo lo que no es del modo móvil, así que la captura ni siquiera viaja en el APK ([ADR-0008](./docs/decisiones/0008-app-movil-solo-lectura.md)).
- El canal público de tiempo real manda solo el id y la disponibilidad, nunca el modelo ni precios ([ADR-0005](./docs/decisiones/0005-reverb-canal-publico-minimo.md)).
- Cada merge a `main` pasa por CI y se despliega solo. No hay staging y el rollback es por tag de imagen ([ADR-0007](./docs/decisiones/0007-sin-staging-rollback-por-tag.md)).

## Correrlo en local

Requiere Docker, Node (versión de `.nvmrc`) y pnpm.

```bash
pnpm install
pnpm setup            # .env, llaves, imagen de la API, BD locales, migraciones y datos de prueba
pnpm api:up           # API en :8000 y Reverb en :8080
pnpm --filter panel dev   # http://localhost:9000
pnpm --filter web dev     # http://localhost:4321
```

Usuarios de prueba: `admin@aleacionprima.test`, `ventas@aleacionprima.test` y `encargado@aleacionprima.test`, todos con contraseña `password`.

La guía completa (Windows con WSL2, Linux, app Android y problemas comunes) está en la [entrega escolar](./docs/entrega-escolar.md#guía-de-instalación-y-trabajo-diario).

## Equipo

Proyecto escolar de la carrera de Desarrollo de Software Multiplataforma, hecho en cuatro sprints de Scrum entre octubre y diciembre de 2026.

| Persona                          | Rol           | Qué hizo                                                                                                                                                                                                             |
| -------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cesar Leonel Morillon González   | Scrum Master  | Arquitectura del monorepo, modelo de datos, autenticación y roles, creación y captura del lote, app Android con QR, tablero en tiempo real, sitio público, CI/CD, despliegue, respaldos, monitoreo, pruebas y manual |
| Julio Alberto López Castro       |               | Recuperación de contraseña, segundo factor, sesiones activas, bitácora en MongoDB, notificaciones en tiempo real, auditoría de eventos, feature flags y la primera prueba E2E                                        |
| Paloma Johana Portillo Hernández |               | Catálogos de áreas, productos e insumos, cálculo del costo del lote, historial, imprevistos, semáforo del lote, pantalla de auditoría y correcciones en Figma                                                        |
| Humberto Castro Cortes           | Product Owner | Usuarios y roles, entradas y ajustes de inventario, ajustes sobre un lote, centro de notificaciones, botón de cotización, actas de sprint y documentación final                                                      |

La entrega como se calificó (anteproyecto, diagramas, diccionario de datos, maquetado y evidencias) está en [`docs/entrega-escolar.md`](./docs/entrega-escolar.md). La documentación técnica está en [`docs/`](./docs/README.md).
