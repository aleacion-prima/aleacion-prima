# Sprint 4: Sitio, auditoría, pruebas y cierre

- Sprint: 4 (23 de noviembre al 6 de diciembre de 2026)
- Objetivo: dejar en `main` la página de inicio del sitio y su rendimiento, el registro y la pantalla de auditoría, las notificaciones de imprevistos y de lotes en rojo, el respaldo diario de las bases, las pruebas de extremo a extremo en el CI y el despliegue final con su documentación.
- Equipo: Humberto Castro Cortes (Product Owner), Cesar Leonel Morillon González (Scrum Master), Julio Alberto López Castro y Paloma Johana Portillo Hernández.
- Compromiso: 12 tareas, 30 puntos.

## Resumen

### Planeado y terminado

| Tarea                                          | Issue | PR     | Puntos | Responsable | Terminada          |
| ---------------------------------------------- | ----- | ------ | ------ | ----------- | ------------------ |
| T-57 Página de inicio del sitio                | #126  | #144   | 3      | Cesar       | 2026-11-22         |
| T-58 Rendimiento del sitio en Lighthouse       | #127  | #155   | 2      | Cesar       | 2026-12-05         |
| T-59 Registrar eventos de auditoría            | #128  | #157   | 5      | Julio       | 2026-11-28         |
| T-60 Pantalla de auditoría                     | #129  | #181   | 3      | Paloma      | 2026-12-07         |
| T-61 Validaciones pendientes de imprevistos    | #130  | #168   | 1      | Paloma      | 2026-11-29         |
| T-62 Notificación de imprevistos               | #131  | #158   | 1      | Julio       | 2026-11-28         |
| T-63 Respaldo diario de las bases              | #132  | #182   | 3      | Cesar       | Después del cierre |
| T-64 Pruebas de extremo a extremo en el CI     | #133  | #156   | 3      | Cesar       | 2026-12-05         |
| T-65 Despliegue final                          | #134  | Sin PR | 3      | Cesar       | Abierta            |
| T-66 Los tests nunca tocan Mongo               | #135  | #154   | 1      | Cesar       | 2026-12-05         |
| T-67 Documentación final, actas y presentación | #136  | Sin PR | 3      | Humberto    | Abierta            |
| T-68 Notificar cuando un lote pasa a rojo      | #137  | #167   | 2      | Julio       | 2026-12-05         |

Las 12 tareas se crearon el 21 de noviembre. T-57 se cerró el 22, un día antes de que empezara la iteración, y T-60 se cerró el 7 de diciembre, un día después del cierre.

### Agregado durante el sprint

Se agregaron 19 issues con 37 puntos. Las tareas de pruebas y documentación (T-70 a T-77) se crearon el 27 de noviembre, T-78 el 30 de noviembre y los bugs conforme se fueron encontrando.

| Tarea                                                               | Issue | PR     | Puntos | Responsable | Terminada  |
| ------------------------------------------------------------------- | ----- | ------ | ------ | ----------- | ---------- |
| Bug: El dispositivo con la sesión cerrada desde otro no va al login | #142  | #143   | 1      | Cesar       | 2026-11-22 |
| Bug: Al limpiar el buscador del inventario desaparece la tabla      | #146  | #149   | 1      | Cesar       | 2026-11-24 |
| Bug: En el celular las etapas del proceso se ven deshabilitadas     | #147  | #149   | 1      | Cesar       | 2026-11-24 |
| Bug: Espacio en blanco entre el llamado final y el pie de página    | #148  | #149   | 1      | Cesar       | 2026-11-24 |
| Bug: La app no muestra el historial de paradas del lote             | #150  | #153   | 1      | Cesar       | 2026-11-24 |
| T-69 Release del APK firmado                                        | #151  | #152   | 3      | Cesar       | 2026-11-24 |
| T-70 Plan de pruebas                                                | #159  | #174   | 2      | Cesar       | 2026-12-05 |
| T-71 Casos de prueba documentados                                   | #160  | #174   | 3      | Cesar       | 2026-12-05 |
| T-72 Pruebas E2E de acceso y rutas protegidas                       | #163  | #177   | 3      | Cesar       | 2026-12-05 |
| T-73 Pruebas de seguridad documentadas                              | #164  | #174   | 3      | Cesar       | 2026-12-05 |
| T-74 Cobertura de pruebas en el CI                                  | #165  | #175   | 2      | Cesar       | 2026-12-05 |
| T-75 Registro de defectos                                           | #161  | #174   | 1      | Cesar       | 2026-12-05 |
| T-76 Monitoreo y logging                                            | #166  | #182   | 2      | Cesar       | 2026-12-07 |
| T-77 Manual de usuario                                              | #162  | #180   | 3      | Cesar       | 2026-12-05 |
| T-78 Imagen del producto en el catálogo                             | #169  | Sin PR | 5      | Cesar       | Abierta    |
| Bug: Dependencias con vulnerabilidades conocidas                    | #170  | #173   | 2      | Cesar       | 2026-12-05 |
| Bug: El panel se puede cargar dentro de un iframe de otro sitio     | #171  | #173   | 1      | Cesar       | 2026-12-05 |
| Bug: El token de la app móvil no vence                              | #172  | #173   | 1      | Cesar       | 2026-12-05 |
| Bug: Ventas entra a un tablero que no puede cargar                  | #178  | #179   | 1      | Cesar       | 2026-12-05 |

### Resultado

De las 12 tareas comprometidas se cerraron 9, con 21 de 30 puntos. Quedaron abiertas T-63 (respaldo diario de las bases), T-65 (despliegue final) y T-67 (documentación final, actas y presentación), con 9 puntos.

De las 19 issues agregadas se cerraron 18, con 32 de 37 puntos. T-78 (imagen del producto en el catálogo, 5 puntos) no se hizo y sigue abierta.

En total el sprint tuvo 31 issues y 67 puntos, y se cerraron 27 issues con 53 puntos. T-60 y T-76 se cerraron el 7 de diciembre, un día después de la fecha de la iteración, y el tablero las conserva en el Sprint 4.

El trabajo dejó en `main` la página de inicio del sitio, que pasó de 65, 90 y 80 a 98, 96 y 98 en Lighthouse móvil (inicio, catálogo y ficha), el registro de eventos de auditoría en la bitácora con su pantalla para el administrador, las notificaciones de imprevistos y de lotes en rojo, la validación de imprevistos en lotes cerrados, el release del APK firmado, el job de pruebas E2E en el CI con las pruebas de acceso y rutas protegidas, la medición de cobertura de la API, la protección para que los tests no toquen MongoDB, los logs y el monitoreo de disponibilidad, y la documentación de pruebas: [plan de pruebas](../pruebas/plan-de-pruebas.md), [casos de prueba](../pruebas/casos-de-prueba.md), [pruebas de seguridad](../pruebas/pruebas-de-seguridad.md), [registro de defectos](../pruebas/registro-de-defectos.md) y el [manual de usuario](../manual/README.md).

## Retrospectiva

### Salió bien

- Las tareas de pruebas y documentación que se agregaron a mitad del sprint (T-70 a T-77) se cerraron todas.
- La revisión de seguridad encontró tres problemas (#170, #171 y #172) y se corrigieron en el mismo sprint con el PR #173. `composer audit` ya no reporta vulnerabilidades en la API.
- La revisión de PRs volvió a detectar errores antes del merge. En #157, #158 y #167 se pidieron cambios y se corrigieron tres defectos (D-14, D-15 y D-16) sin que llegaran a producción.
- Los bugs que salieron al probar en producción el 22 y 23 de noviembre (#142, #146, #147, #148 y #150) se registraron como issue y se corrigieron a más tardar el 24 de noviembre.
- Las pruebas de extremo a extremo ya corren en el CI con la API, el panel y el sitio levantados, y ahora cubren también el acceso, la recuperación de contraseña y las rutas protegidas.
- El sitio público mejoró en Lighthouse móvil hasta 98, 96 y 98.

### Salió mal

- La carga de trabajo se concentró en una sola persona. Cesar tuvo 24 de las 31 issues y 49 de los 67 puntos del sprint, incluidas todas las tareas de pruebas y documentación que se agregaron. Humberto tuvo una sola tarea (T-67), que sigue abierta.
- No se cumplió el compromiso. Quedaron abiertas tres de las doce tareas planeadas (T-63, T-65 y T-67) y T-78 no se hizo.
- La integración volvió a juntarse al final. Del 30 de noviembre al 4 de diciembre no se fusionó ningún PR y el 5 de diciembre entraron 11. T-60 y T-76 se cerraron hasta el 7 de diciembre.
- Algunos PRs estuvieron abiertos mucho tiempo. #154, #155 y #156 se abrieron el 24 de noviembre y se fusionaron hasta el 5 de diciembre.
- Las dependencias tenían vulnerabilidades conocidas. `composer audit` encontró 18 avisos en `laravel/framework` (2 altos) y otros en Symfony, y `pnpm audit` 26 en paquetes del frontend. Se detectó hasta la revisión de seguridad porque `composer audit` y `pnpm audit` siguen sin correr en el CI.
- Las pruebas E2E necesitaron ajustes para pasar en el CI. El job de #156 necesitó instalar las dependencias de Capacitor y las pruebas de acceso de #177 necesitaron dos cambios más, recargar la página entre pasos y esperar cada pantalla antes de llenarla.
- Cinco bugs llegaron a producción y se encontraron al usar el sistema (#142, #146, #147, #148 y #150). Tres de ellos se cubrieron solo con revisión manual.

### Qué cambiamos

1. Repartir las tareas agregadas a mitad del sprint entre todo el equipo y revisar en cada reunión cuántos puntos tiene cada persona.
2. Terminar T-63, T-65 y T-67 antes de la entrega final y decidir con el Product Owner si T-78 se queda fuera.
3. Fusionar cada PR en cuanto esté aprobado y no dejar PRs abiertos más de tres días.
4. Agregar `composer audit` y `pnpm audit` al CI para que una vulnerabilidad bloquee el merge.
5. Correr las pruebas E2E en local antes de abrir el PR y esperar cada pantalla en lugar de suponer que ya cargó.
6. Probar en el entorno de producción después de cada despliegue y no solo al final del sprint.

## Defectos

| Bug                                                                        | Severidad | Cómo se detectó                    | Causa                                                                                   | PR   | Test que lo cubre                                   |
| -------------------------------------------------------------------------- | --------- | ---------------------------------- | --------------------------------------------------------------------------------------- | ---- | --------------------------------------------------- |
| #142 Un dispositivo con la sesión cerrada desde otro no regresaba al login | Alta      | Producción, 22 nov                 | Solo salía al login con el aviso en vivo, que se perdía con la pestaña en segundo plano | #143 | `sesion.spec.ts`                                    |
| #146 Al limpiar el buscador del inventario desaparecía la tabla            | Media     | Producción, 23 nov                 | El buscador no aceptaba `null`, que es lo que deja Quasar al limpiar                    | #149 | Revisión manual                                     |
| #147 En el celular las etapas del proceso se veían deshabilitadas          | Baja      | Producción, 23 nov                 | En pantallas chicas las etapas no se activaban al hacer scroll                          | #149 | Revisión manual                                     |
| #148 Espacio en blanco entre el llamado final y el pie del inicio          | Baja      | Producción, 23 nov                 | Margen del llamado final                                                                | #149 | Revisión manual                                     |
| #150 La app no mostraba el historial de paradas del lote                   | Alta      | Producción, 23 nov                 | La app nunca pedía `/api/lotes/{codigo}/historial`                                      | #153 | `HistorialParadas.spec.ts`, `LoteMovilPage.spec.ts` |
| #130 Se podían registrar imprevistos en lotes terminados o cancelados      | Media     | Revisión, 22 nov                   | La validación no revisaba el estado del lote ni la hora de entrada de la parada         | #168 | `ImprevistosTest`                                   |
| La bitácora borraba el código de los productos y de los eventos de lote    | Media     | Revisión del PR #157               | `codigo` estaba en la lista de campos sensibles                                         | #157 | `BitacoraAuditoriaTest`                             |
| El aviso de imprevisto mostraba el valor interno del tipo                  | Baja      | Revisión del PR #158               | El mensaje usaba el valor del tipo en lugar de su etiqueta                              | #158 | `NotificacionTest`                                  |
| La notificación de lote en rojo rompía la campana del panel                | Alta      | Revisión del PR #167               | El tipo `lote_rojo` no existía en `packages/types` ni en los estilos de notificación    | #167 | Revisión del PR                                     |
| #170 Dependencias de la API y del frontend con vulnerabilidades conocidas  | Alta      | `composer audit`, 5 dic            | Versiones desactualizadas de Laravel, Symfony y paquetes del frontend                   | #173 | `composer audit`, `pnpm audit`                      |
| #171 El panel se podía cargar dentro de un iframe de otro sitio            | Media     | Revisión de seguridad, 5 dic       | Faltaban las cabeceras `X-Frame-Options` y `Content-Security-Policy`                    | #173 | Revisión en producción                              |
| #172 El token de la app móvil no vencía                                    | Baja      | Revisión de seguridad, 5 dic       | `expiration` estaba en `null` en `config/sanctum.php`                                   | #173 | `SesionMovilTest`, `SesionActivaTest`               |
| #178 Ventas entraba a un tablero que no podía cargar                       | Media     | Revisión al armar el manual, 5 dic | La API del tablero es solo del administrador y el menú de ventas mostraba Tablero       | #179 | `menu.spec.ts`                                      |

Los tres defectos sin número de issue se encontraron al revisar el PR y se corrigieron antes del merge, por eso solo llevan el número del PR. El detalle de cada uno está en el [registro de defectos](../pruebas/registro-de-defectos.md), del D-08 al D-20. Todos están cerrados.

## Riesgos

| Riesgo                                                    | Probabilidad | Impacto | Mitigación                                                                                                  | Estado en el sprint                                                                              |
| --------------------------------------------------------- | ------------ | ------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| La carga de trabajo se concentra en una persona al final  | Alta         | Alto    | Repartir las tareas nuevas entre todo el equipo y revisar los puntos de cada persona en cada reunión        | Ocurrió: Cesar tuvo 24 de 31 issues y 49 de 67 puntos                                            |
| La integración se concentra al final del sprint           | Alta         | Alto    | Fecha límite de PRs dos días antes del cierre y merge en cuanto el PR esté aprobado                         | Ocurrió: 11 PRs se fusionaron el 5 de diciembre y ninguno del 30 de noviembre al 4 de diciembre  |
| Tareas planeadas sin terminar al cierre                   | Media        | Alto    | Revisar el avance a mitad del sprint y bajar alcance a tiempo con el Product Owner                          | Ocurrió: T-63, T-65 y T-67 quedaron abiertas al cierre. T-60, T-63 y T-76 se cerraron después    |
| Una dependencia vulnerable entra sin que el CI la detecte | Media        | Alto    | `composer audit` y `pnpm audit` en el CI y revisión de seguridad antes de la entrega                        | Ocurrió: 18 avisos en Laravel, otros en Symfony y 26 en el frontend, corregidos con #173         |
| Las pruebas E2E son inestables en el CI                   | Media        | Medio   | Esperar cada pantalla antes de interactuar, limpiar el estado entre pasos y correrlas en local antes del PR | Ocurrió: #156 y #177 necesitaron cambios extra para pasar en el CI                               |
| PRs abiertos mucho tiempo                                 | Media        | Medio   | Revisar el mismo día o al siguiente y reasignar la revisión si pasan dos días                               | Ocurrió: #154, #155 y #156 estuvieron abiertos del 24 de noviembre al 5 de diciembre             |
| Bugs que llegan a producción                              | Media        | Alto    | Probar en producción después de cada despliegue y registrar cada bug como issue con su prueba               | Ocurrió: cinco bugs del 22 y 23 de noviembre, corregidos a más tardar el 24                      |
| Un PR trae errores que rompen otra parte del sistema      | Media        | Alto    | No fusionar sin approve y aplicar los cambios solicitados en la misma rama                                  | Controlado: D-14, D-15 y D-16 se corrigieron en la revisión de #157, #158 y #167 antes del merge |
| Un test escribe en una base de datos real                 | Baja         | Alto    | `MONGODB_URI` inválida forzada en `phpunit.xml` y una prueba que lo comprueba                               | No ocurrió: se cerró con T-66 (#154)                                                             |
