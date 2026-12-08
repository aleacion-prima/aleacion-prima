# Sprint 3: App móvil, seguridad y tiempo real

- Sprint: 3 (9 al 22 de noviembre de 2026)
- Objetivo: dejar en `main` la app móvil de consulta con QR y su APK, el segundo factor y las sesiones activas, la bitácora del lote en MongoDB con notificaciones en tiempo real, los imprevistos, el historial, los ajustes y el semáforo del lote, el catálogo público con disponibilidad en vivo y las correcciones que dejó la revisión del Sprint 2.
- Equipo: Humberto Castro Cortes (Product Owner), Cesar Leonel Morillon González (Scrum Master), Julio Alberto López Castro y Paloma Johana Portillo Hernández.
- Compromiso: 23 tareas, 62 puntos.

## Resumen

### Planeado y terminado

| Tarea                                                | Issue | PR   | Puntos | Responsable | Terminada  |
| ---------------------------------------------------- | ----- | ---- | ------ | ----------- | ---------- |
| T-29 Deuda de usuarios                               | #46   | #67  | 2      | Humberto    | 2026-11-10 |
| T-30 Deuda de inventario                             | #47   | #68  | 2      | Humberto    | 2026-11-10 |
| T-35 Inicio de sesión en la app móvil                | #70   | #92  | 3      | Cesar       | 2026-11-11 |
| T-36 Escanear el QR del lote                         | #71   | #99  | 3      | Cesar       | 2026-11-13 |
| T-37 Consulta del lote en la app y APK               | #72   | #104 | 3      | Cesar       | 2026-11-19 |
| T-38 Etiqueta QR del lote                            | #73   | #91  | 2      | Cesar       | 2026-11-11 |
| T-39 Segundo factor al iniciar sesión (MFA)          | #74   | #97  | 5      | Julio       | 2026-11-19 |
| T-40 Sesiones activas y cierre remoto                | #75   | #102 | 3      | Julio       | 2026-11-19 |
| T-41 Bitácora del lote en MongoDB                    | #76   | #105 | 3      | Julio       | 2026-11-19 |
| T-42 Notificaciones en tiempo real                   | #77   | #103 | 3      | Julio       | 2026-11-19 |
| T-43 Registrar imprevistos                           | #78   | #115 | 3      | Paloma      | 2026-11-19 |
| T-44 Historial y costo del lote                      | #79   | #121 | 3      | Paloma      | 2026-11-20 |
| T-45 Ajustes sobre un lote                           | #80   | #124 | 3      | Humberto    | 2026-11-21 |
| T-46 Semáforo del lote                               | #81   | #123 | 3      | Paloma      | 2026-11-21 |
| T-47 Tablero en tiempo real                          | #82   | #107 | 3      | Cesar       | 2026-11-19 |
| T-48 Centro de notificaciones                        | #83   | #125 | 3      | Humberto    | 2026-11-21 |
| T-49 Catálogo público con disponibilidad en vivo     | #84   | #122 | 3      | Cesar       | 2026-11-20 |
| T-50 Botón de cotización y aviso de privacidad       | #85   | #138 | 2      | Humberto    | 2026-11-22 |
| T-51 Riesgos y retro del Sprint 2                    | #86   | #140 | 2      | Humberto    | 2026-11-22 |
| T-52 Correcciones de áreas, productos e insumos      | #87   | #110 | 3      | Paloma      | 2026-11-17 |
| T-53 Calcular el costo dentro de la transacción      | #88   | #112 | 2      | Paloma      | 2026-11-17 |
| T-54 Correcciones de los módulos con Pennant         | #89   | #116 | 2      | Julio       | 2026-11-19 |
| T-55 Errores de validación en el diálogo de usuarios | #90   | #139 | 1      | Humberto    | 2026-11-22 |

T-29 y T-30 venían de la revisión del Sprint 1 y quedaron en esta iteración porque se cerraron el 10 de noviembre. T-52 a T-55 son los hallazgos de la revisión de los PRs #62 a #65 del Sprint 2.

### Agregado durante el sprint

Se agregaron 8 issues con 17 puntos después de planear el sprint:

| Tarea                                                          | Issue | PR   | Puntos     | Responsable | Terminada  |
| -------------------------------------------------------------- | ----- | ---- | ---------- | ----------- | ---------- |
| Bug: NetworkError al iniciar sesión con una sesión activa      | #93   | #95  | 2          | Cesar       | 2026-11-12 |
| HU: Reflejar en vivo los cambios del usuario en su sesión      | #94   | #96  | 5          | Cesar       | 2026-11-12 |
| T-56 Validar los formularios de acceso en el panel y la app    | #98   | #100 | 3          | Cesar       | 2026-11-13 |
| HU: Dar de baja a un usuario sin borrar su cuenta              | #101  | #117 | 3          | Humberto    | 2026-11-20 |
| Bug: La entrada de una parada acepta más piezas de las debidas | #106  | #111 | 1          | Cesar       | 2026-11-19 |
| HU: Mostrar en el cierre del lote las piezas faltantes         | #109  | #120 | 1          | Cesar       | 2026-11-20 |
| Tarea: Modo debug en el panel para desarrollo                  | #113  | #114 | Sin puntos | Cesar       | 2026-11-19 |
| HU: Actualizar en tiempo real el lote en la app móvil          | #118  | #119 | 2          | Cesar       | 2026-11-20 |

### Resultado

Se cerraron las 23 tareas comprometidas, 62 de 62 puntos, y también las 8 issues agregadas con sus 17 puntos. En total fueron 31 issues y 79 puntos, todos cerrados dentro de la iteración. No quedó deuda para el Sprint 4.

El trabajo dejó en `main` la app Android de solo lectura (inicio de sesión con token, escaneo del QR, consulta del lote con actualización en vivo y el APK), la etiqueta QR imprimible, el segundo factor al iniciar sesión, las sesiones activas con cierre remoto, la bitácora del lote en MongoDB, las notificaciones en tiempo real con su centro de notificaciones, los imprevistos, el historial y costo del lote, los ajustes sin reabrir el lote, el semáforo, el tablero en tiempo real, el catálogo público con disponibilidad en vivo y la cotización con aviso de privacidad. También se publicó el acta del Sprint 2 y se cerraron todas las correcciones que había dejado su revisión.

## Retrospectiva

### Salió bien

- Se cumplió todo lo comprometido y además se absorbieron 17 puntos agregados durante el sprint, sin pasar nada al Sprint 4.
- La revisión se aplicó antes del merge. Nueve PRs (#97, #102, #103, #105, #110, #117, #123, #124 y #138) recibieron cambios solicitados y se corrigieron en la misma rama antes de fusionarse, que era la primera acción que dejó el Sprint 2.
- La deuda del sprint anterior se cerró pronto. T-29 y T-30 se cerraron el 10 de noviembre y las correcciones T-52 a T-55 quedaron cerradas antes del fin de la iteración.
- Los bugs se registraron primero como issue. #93 y #106 tienen su issue de tipo Bug, su PR y una prueba que evita que regresen, y la regla quedó escrita en el repositorio con el PR #108.
- La app móvil quedó lista de punta a punta en el mismo sprint, desde el inicio de sesión hasta el APK, y además se le agregó la actualización en vivo.
- Todas las tareas se cerraron dentro de las fechas de la iteración, a diferencia del Sprint 2 donde seis tareas se cerraron dos días después.

### Salió mal

- La integración volvió a juntarse al final. De los 33 PRs del sprint, 16 se fusionaron el 19 y el 20 de noviembre, y el último día (22 de noviembre) todavía entraron #138, #139 y #140.
- Algunos PRs esperaron varios días para entrar. #97 se abrió el 12 de noviembre y #102, #103 y #105 el 14, y los cuatro se fusionaron hasta el 19. Eso rompió la regla de no tener un PR abierto más de tres días.
- El alcance creció durante el sprint. Se agregaron 8 issues con 17 puntos, un 27 % más de lo planeado, y casi todas las tomó una sola persona.
- Un bug llegó a producción. #93 (NetworkError al iniciar sesión con otra sesión abierta) se encontró en producción el 12 de noviembre.
- El tablero no quedó completo. #113 se cerró sin puntos asignados.
- No todos los PRs siguieron Conventional Commits en el título, por ejemplo #115 ("Feat: registrar imprevistos por parada"), #116 ("Feat/modulos pennant") y #117.
- El acta del Sprint 2 (T-51) se cerró hasta el último día de este sprint.
- `composer audit` sigue sin correr en el CI, aunque fue una de las acciones del Sprint 2.

### Qué cambiamos

1. Revisar los PRs el mismo día o al siguiente. Si un PR lleva más de dos días sin revisión se avisa en el grupo y se asigna a otra persona.
2. Poner una fecha límite para los PRs dos días antes del cierre de la iteración. Lo que no esté listo para esa fecha pasa al siguiente sprint.
3. Repartir las issues que se agregan durante el sprint entre todo el equipo, no solo con quien las encontró.
4. Ponerle puntos a toda issue que entra al tablero, aunque sea una tarea interna.
5. Revisar el título del PR antes de fusionar para que siga Conventional Commits.
6. Hacer el acta del sprint al inicio del siguiente y no dejarla para el último día.
7. Agregar `composer audit` y `pnpm audit` al CI.

## Defectos

| Bug                                                                     | Severidad | Cómo se detectó         | Causa                                                                           | PR   | Test que lo cubre         |
| ----------------------------------------------------------------------- | --------- | ----------------------- | ------------------------------------------------------------------------------- | ---- | ------------------------- |
| #46 El administrador podía quitarse su propio rol y quedarse sin acceso | Alta      | Revisión, 31 oct        | La API no rechazaba el cambio de rol sobre la propia cuenta                     | #67  | `UsuariosTest`            |
| #47 Un ajuste de inventario no avisaba al llegar al stock mínimo        | Media     | Revisión, 31 oct        | El ajuste no pasaba por el detector de stock mínimo                             | #68  | `InventarioTest`          |
| #88 El costo del lote se calculaba fuera de la transacción              | Alta      | Revisión, 10 nov        | El costo se calculaba en un listener después del commit                         | #112 | `CalculadorCostoLoteTest` |
| #90 El diálogo de usuarios no mostraba los errores de validación        | Media     | Revisión, 10 nov        | El diálogo mostraba un aviso genérico en lugar de los errores del 422           | #139 | `UsuariosPage.spec.ts`    |
| #93 Iniciar sesión daba NetworkError con otra sesión abierta            | Alta      | Producción, 12 nov      | `/login` tenía el middleware `guest` y redirigía en lugar de cambiar de usuario | #95  | `SesionTest`              |
| #106 La entrada de una parada aceptaba más piezas de las entregadas     | Alta      | Prueba en local, 16 nov | La entrada no validaba contra lo que entregó el área anterior                   | #111 | `CapturaParadaTest`       |

El detalle de cada uno (pasos, esperado y resolución) está en el [registro de defectos](../pruebas/registro-de-defectos.md), D-01, D-02 y D-04 a D-07.

## Riesgos

| Riesgo                                                    | Probabilidad | Impacto | Mitigación                                                                                                | Estado en el sprint                                                        |
| --------------------------------------------------------- | ------------ | ------- | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| La integración se concentra al final del sprint           | Alta         | Alto    | Fecha límite de PRs dos días antes del cierre y revisión diaria del tablero                               | Ocurrió: 16 de 33 PRs se fusionaron el 19 y 20 de noviembre                |
| PRs abiertos varios días esperando revisión               | Alta         | Medio   | Revisar el mismo día o al siguiente y reasignar la revisión si pasan dos días                             | Ocurrió: #97, #102, #103 y #105 esperaron de 5 a 7 días                    |
| PRs mergeados sin aplicar la revisión                     | Media        | Medio   | No fusionar sin approve y aplicar los cambios solicitados en la misma rama                                | Controlado: 9 PRs con cambios solicitados se corrigieron antes del merge   |
| El alcance crece durante el sprint                        | Media        | Medio   | Estimar cada issue nueva y repartirla, o pasarla al siguiente sprint si no cabe                           | Ocurrió: 8 issues y 17 puntos agregados, se terminaron todas               |
| Un bug llega a producción                                 | Media        | Alto    | Registrar el bug como issue, corregirlo con una prueba que lo reproduzca y desplegar en cuanto se fusiona | Ocurrió: #93 se encontró en producción y se corrigió el mismo día con #95  |
| La deuda de revisión del sprint anterior se arrastra      | Media        | Medio   | Planear los hallazgos del sprint anterior con puntos al inicio del sprint                                 | No ocurrió: #46, #47 y #87 a #90 se cerraron dentro del sprint             |
| Una dependencia vulnerable entra sin que el CI la detecte | Media        | Alto    | `composer audit` y `pnpm audit` en el CI                                                                  | Sin incidentes en el sprint, pero la verificación sigue sin estar en el CI |
| Tareas que se cierran después de la fecha de la iteración | Media        | Medio   | Revisar el tablero el último día y mover lo pendiente al siguiente sprint                                 | No ocurrió: todo se cerró a más tardar el 22 de noviembre                  |
