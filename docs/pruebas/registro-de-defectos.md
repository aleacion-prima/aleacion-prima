# Registro de defectos

Defectos encontrados en el proyecto, de dónde salieron y cómo se corrigieron. Cada uno tiene su issue en GitHub, que es donde se le da seguimiento, y el PR que lo cerró. El proceso está en el [plan de pruebas](./plan-de-pruebas.md).

## Cómo se registra un defecto

1. Quien lo encuentra abre una issue de tipo Bug con la plantilla del repo, que pide dónde ocurre, el entorno, los pasos para reproducirlo, lo esperado y lo que pasa.
2. Se agrega al tablero del sprint con su prioridad y se le asigna a alguien.
3. El PR que lo corrige lleva `Closes #<issue>` y una prueba que reproduce el error, para que no regrese.
4. Al hacer merge, GitHub cierra la issue y el despliegue lleva la corrección a producción.

Los defectos que se encuentran revisando un PR se piden en la misma revisión y se corrigen antes del merge, así que no llevan issue aparte. Aquí se anotan con el número del PR.

Severidad:

| Severidad | Cuándo                                                                         |
| --------- | ------------------------------------------------------------------------------ |
| Crítica   | Se pierden datos, se exponen precios o costos, o alguien entra a donde no debe |
| Alta      | Un flujo principal no funciona o deja datos incorrectos                        |
| Media     | Algo falla pero hay forma de seguir trabajando                                 |
| Baja      | Detalle visual que no impide usar el sistema                                   |

## Resumen

| ID   | Defecto                                                                  | Módulo          | Severidad | Encontrado                         | Estado  | Seguimiento | Corrección | Prueba que lo cubre                                 |
| ---- | ------------------------------------------------------------------------ | --------------- | --------- | ---------------------------------- | ------- | ----------- | ---------- | --------------------------------------------------- |
| D-01 | El administrador podía quitarse su propio rol y quedarse sin acceso      | Usuarios        | Alta      | Revisión, 31 oct                   | Cerrado | #46         | #67        | `UsuariosTest`                                      |
| D-02 | Un ajuste de inventario no avisaba al llegar al stock mínimo             | Inventario      | Media     | Revisión, 31 oct                   | Cerrado | #47         | #68        | `InventarioTest`                                    |
| D-03 | `symfony/mime` con la vulnerabilidad CVE-2026-45070                      | API             | Media     | `composer audit`, 6 nov            | Cerrado | #54         | #54        | `composer audit`                                    |
| D-04 | El costo del lote se calculaba fuera de la transacción                   | Lotes           | Alta      | Revisión, 10 nov                   | Cerrado | #88         | #112       | `CalculadorCostoLoteTest`                           |
| D-05 | El diálogo de usuarios no mostraba los errores de validación             | Usuarios        | Media     | Revisión, 10 nov                   | Cerrado | #90         | #139       | `UsuariosPage.spec.ts`                              |
| D-06 | Iniciar sesión daba NetworkError con otra sesión abierta en el navegador | Acceso          | Alta      | Producción, 12 nov                 | Cerrado | #93         | #95        | `SesionTest`                                        |
| D-07 | La entrada de una parada aceptaba más piezas de las entregadas           | Captura         | Alta      | Local, 16 nov                      | Cerrado | #106        | #111       | `CapturaParadaTest`                                 |
| D-08 | Un dispositivo con la sesión cerrada desde otro no regresaba al login    | Acceso          | Alta      | Producción, 22 nov                 | Cerrado | #142        | #143       | `sesion.spec.ts`                                    |
| D-09 | Al limpiar el buscador del inventario desaparecía toda la tabla          | Inventario      | Media     | Producción, 23 nov                 | Cerrado | #146        | #149       | Revisión manual                                     |
| D-10 | En el celular las etapas del proceso se veían deshabilitadas             | Sitio público   | Baja      | Producción, 23 nov                 | Cerrado | #147        | #149       | Revisión manual                                     |
| D-11 | Espacio en blanco entre el llamado final y el pie del inicio             | Sitio público   | Baja      | Producción, 23 nov                 | Cerrado | #148        | #149       | Revisión manual                                     |
| D-12 | La app no mostraba el historial de paradas del lote                      | App móvil       | Alta      | Producción, 23 nov                 | Cerrado | #150        | #153       | `HistorialParadas.spec.ts`, `LoteMovilPage.spec.ts` |
| D-13 | Se podían registrar imprevistos en lotes terminados o cancelados         | Imprevistos     | Media     | Revisión, 22 nov                   | Cerrado | #130        | #168       | `ImprevistosTest`                                   |
| D-14 | La bitácora borraba el código de los productos y de los eventos de lote  | Bitácora        | Media     | Revisión del PR #157               | Cerrado | #157        | #157       | `BitacoraAuditoriaTest`                             |
| D-15 | El aviso de imprevisto mostraba el valor interno del tipo                | Notificaciones  | Baja      | Revisión del PR #158               | Cerrado | #158        | #158       | `NotificacionTest`                                  |
| D-16 | La notificación de lote en rojo rompía la campana del panel              | Notificaciones  | Alta      | Revisión del PR #167               | Cerrado | #167        | #167       | Revisión del PR                                     |
| D-17 | Dependencias de la API y del frontend con vulnerabilidades conocidas     | API             | Alta      | `composer audit`, 5 dic            | Cerrado | #170        | #173       | `composer audit`, `pnpm audit`                      |
| D-18 | El panel se podía cargar dentro de un iframe de otro sitio               | Infraestructura | Media     | Revisión de seguridad, 5 dic       | Cerrado | #171        | #173       | Revisión en producción                              |
| D-19 | El token de la app móvil no vencía                                       | App móvil       | Baja      | Revisión de seguridad, 5 dic       | Cerrado | #172        | #173       | `SesionMovilTest`, `SesionActivaTest`               |
| D-20 | Ventas entraba a un tablero que no podía cargar                          | Panel           | Media     | Revisión al armar el manual, 5 dic | Cerrado | #178        | #179       | `menu.spec.ts`                                      |
| D-21 | Después de un despliegue el panel no cargaba sus pantallas               | Panel           | Alta      | Producción, 7 dic                  | Cerrado | #184        | #186       | `despliegue.spec.ts`                                |
| D-22 | La ficha del producto baja de 90 en Lighthouse en producción             | Sitio público   | Media     | CP-42, 8 dic                       | Abierto | #185        |            | CP-42                                               |

Hay 22 defectos, 21 cerrados y 1 abierto (D-22, de rendimiento). Por severidad son 9 altos, 9 medios y 4 bajos, sin críticos.

## Detalle

### D-01. El administrador podía quitarse su propio rol

- Pasos para reproducir: entrar como administrador, ir a Usuarios, editar su propia cuenta y cambiar el rol a ventas.
- Esperado: lo rechaza con 422, igual que cuando intenta desactivarse a sí mismo.
- Actual: guardaba el cambio y el único administrador se quedaba sin acceso al panel.
- Resolución: la API rechaza el cambio de rol propio y el botón de eliminar se cambió a "Dar de baja" para que no parezca que borra.

### D-02. El ajuste de inventario no avisaba del stock mínimo

- Pasos para reproducir: ajustar un insumo por auditoría a una cantidad debajo de su mínimo.
- Esperado: llega la alerta de stock mínimo, igual que con las entradas.
- Actual: no salía ninguna alerta. Además un ajuste a la misma cantidad registraba un movimiento de 0.
- Resolución: el ajuste pasa por el detector de stock mínimo y un ajuste sin cambio responde 422.

### D-03. Vulnerabilidad en `symfony/mime`

- Pasos para reproducir: correr `pnpm composer audit`.
- Esperado: sin vulnerabilidades.
- Actual: reportaba CVE-2026-45070, inyección de cabeceras en correos, de severidad media. Afectaba la recuperación de contraseña, que es lo primero que manda correos.
- Resolución: se actualizó de 8.1.7 a 8.1.10.

### D-04. El costo del lote se calculaba fuera de la transacción

- Pasos para reproducir: provocar un error en el cálculo del costo al capturar una salida.
- Esperado: no se guarda nada, porque toda operación sobre un lote es una transacción (RNF-05).
- Actual: el costo se calculaba en un listener después del commit, así que si fallaba el lote quedaba guardado sin su costo.
- Resolución: el cálculo se hace dentro de la misma transacción al crear, capturar, confirmar y cancelar.

### D-05. Errores de validación ocultos en el diálogo de usuarios

- Pasos para reproducir: crear un usuario con una contraseña sin mayúscula.
- Esperado: el campo muestra "La contraseña debe contener al menos una letra mayúscula y una minúscula." (RNF-13).
- Actual: solo salía "No se pudo guardar el usuario".
- Resolución: cada error del 422 se muestra en su campo.

### D-06. NetworkError al iniciar sesión con otra sesión abierta

- Pasos para reproducir: abrir el panel en dos pestañas, entrar como encargado en la primera y en la segunda intentar entrar como administrador.
- Esperado: cambia al nuevo usuario y entra.
- Actual: el formulario mostraba "NetworkError when attempting to fetch resource." porque `/login` tenía el middleware `guest` y redirigía.
- Resolución: se quitó `guest` del login, que ahora cambia de usuario, y se configuró la API para confiar en el proxy y contar los intentos por la IP real.

### D-07. La entrada aceptaba más piezas de las entregadas

- Pasos para reproducir: avanzar un lote de 12 piezas y en una entrada capturar más piezas de las que entregó el área anterior (desmolde entrega 9 y empaque recibe 10).
- Esperado: 422 en `piezas_recibidas`. Recibir menos sí se permite y queda como discrepancia (RF-51).
- Actual: aceptaba cualquier cantidad y al cerrar el lote entraban al inventario más piezas de las que existían.
- Resolución: la entrada valida contra lo entregado por el área anterior y la primera parada contra la cantidad objetivo.

### D-08. El dispositivo con la sesión cerrada no regresaba al login

- Pasos para reproducir: entrar al panel en un celular y dejarlo en segundo plano, cerrar esa sesión desde otro equipo y volver al celular.
- Esperado: regresa al login en su siguiente petición.
- Actual: solo salía si le llegaba el aviso en vivo. Con la pestaña en segundo plano el aviso se perdía y seguía viendo el panel. En la app pasaba lo mismo.
- Resolución: cualquier respuesta 401 de la API manda al login. La issue #141 era un duplicado y se cerró.

### D-09. El buscador del inventario borraba la tabla

- Pasos para reproducir: en Inventario, escribir en el buscador y dar clic en la ✕.
- Esperado: se limpia la búsqueda y vuelven a salir todos los insumos.
- Actual: desaparecían las pestañas, los filtros y la tabla, con `TypeError: can't access property "trim", U.value is null` en la consola.
- Resolución: el buscador acepta `null`, que es lo que deja Quasar al limpiar.

### D-10. Etapas del proceso en gris en el celular

- Pasos para reproducir: abrir el inicio del sitio en una pantalla de menos de 1024 px y bajar a la sección del proceso.
- Esperado: cada etapa se resalta al pasar por el centro de la pantalla.
- Actual: todas se veían en gris menos Calidad.
- Resolución: en pantallas chicas las etapas se activan al hacer scroll.

### D-11. Espacio en blanco al final del inicio

- Pasos para reproducir: abrir el inicio y bajar hasta el llamado final.
- Esperado: el banner oscuro llega hasta el pie de página.
- Actual: quedaba una franja vacía de unos 112 px.
- Resolución: se ajustó el margen del llamado.

### D-12. La app no mostraba el historial de paradas

- Pasos para reproducir: entrar a la app como encargado y escanear el QR de un lote con paradas registradas.
- Esperado: el historial de cada parada con quién capturó, piezas, merma y fechas (RF-45).
- Actual: solo salían el recorrido y los imprevistos. La app nunca pedía `/api/lotes/{codigo}/historial`.
- Resolución: la app muestra el historial en forma de tarjetas.

### D-13. Imprevistos en lotes cerrados

- Pasos para reproducir: registrar un imprevisto en un lote terminado, o con una hora anterior a la entrada de la parada.
- Esperado: 422 con su mensaje.
- Actual: se guardaba.
- Resolución: la validación revisa el estado del lote y que la hora no sea anterior a la entrada.

### D-14. La bitácora borraba los códigos

- Encontrado al revisar el PR #157.
- Pasos para reproducir: editar un producto y ver su evento en la bitácora general.
- Esperado: el cambio guarda el código del producto.
- Actual: `codigo` estaba en la lista de campos sensibles y se quitaba de los cambios, también en los eventos de lote que ya existían.
- Resolución: se sacó `codigo` de esa lista antes del merge, con su prueba.

### D-15. Valor interno en el aviso de imprevisto

- Encontrado al revisar el PR #158.
- Pasos para reproducir: registrar una falla de máquina y ver la notificación.
- Esperado: "Falla de máquina".
- Actual: mostraba `falla_maquina`.
- Resolución: el mensaje usa la etiqueta del tipo.

### D-16. La notificación de lote en rojo rompía la campana

- Encontrado al revisar el PR #167, antes del merge.
- Pasos para reproducir: con ese PR, hacer que un lote pase a rojo y abrir la campana o la página de notificaciones.
- Esperado: se ve el aviso con su color e icono.
- Actual: el tipo `lote_rojo` no existía en `packages/types` ni en los estilos de notificación del panel, así que el panel tronaba al leer su color.
- Resolución: se agregó el tipo en los dos lugares dentro del mismo PR, que ya no llegó a producción con el error. Después se agregó "Lotes en rojo" al filtro de la página de notificaciones en #176.

### D-17. Dependencias con vulnerabilidades

- Pasos para reproducir: correr `pnpm composer audit` y `pnpm audit --prod`.
- Esperado: sin vulnerabilidades.
- Actual: `laravel/framework` 13.33.0 tenía 18 avisos, 2 altos, y Symfony otros en `http-foundation`, `http-kernel`, `mailer` y `routing`. En el frontend había 26 avisos en paquetes que se usan al compilar.
- Resolución: se subió a Laravel 13.45.0 y Symfony 8.2.0, y los paquetes del frontend dentro de su rango. Pest, Larastan, Vitest y los builds pasan igual. Quedan 2 avisos de `minimatch`, que solo usa ESLint, explicados en [pruebas-de-seguridad.md](./pruebas-de-seguridad.md) (S-02).

### D-18. El panel se podía meter en un iframe

- Pasos para reproducir: `curl -sI https://panel.20-80-56-138.sslip.io` y revisar las cabeceras.
- Esperado: `X-Frame-Options` y `Content-Security-Policy` que no dejen cargar el panel en otro sitio.
- Actual: no estaban, así que otro sitio podía poner el panel en un iframe y engañar al usuario para que diera clic (clickjacking).
- Resolución: el Caddyfile agrega `X-Frame-Options: DENY` y `Content-Security-Policy: frame-ancestors 'none'` en el panel, el sitio y la API.

### D-19. El token de la app no vencía

- Pasos para reproducir: iniciar sesión en la app y revisar `expiration` en `config/sanctum.php`.
- Esperado: el token vence y la app pide iniciar sesión otra vez.
- Actual: `expiration` estaba en `null` y el token servía para siempre.
- Resolución: el token vence a los 30 días. La app ya regresaba al login con cualquier 401, y la lista de sesiones deja de mostrar los tokens vencidos.

### D-20. Ventas entraba a un tablero que no podía cargar

- Encontrado al tomar las capturas del manual de usuario.
- Pasos para reproducir: iniciar sesión con un usuario de ventas.
- Esperado: entra a una pantalla que puede usar y el menú solo muestra lo que tiene permitido.
- Actual: entraba al Tablero y salía "No se pudo cargar el tablero", porque la API del tablero es solo del administrador. El menú de ventas también mostraba Tablero.
- Resolución: ventas entra directo a Lotes y su menú ya no incluye Tablero.

### D-21. Después de un despliegue el panel no cargaba sus pantallas

- Pasos para reproducir: abrir el panel, hacer un despliegue y volver a iniciar sesión sin recargar.
- Esperado: el panel carga la versión nueva.
- Actual: salía "error loading dynamically imported module" con un archivo de `/assets` del despliegue anterior. El `index.html` no traía `Cache-Control`, así que el navegador usaba el viejo, y un archivo de `/assets` que ya no existía respondía con el `index.html` y código 200.
- Resolución: Caddy manda `no-cache` en el HTML del panel y del sitio y responde 404 a los archivos de `/assets` que no existen. Si aun así una pantalla no carga, el panel recarga solo una vez.

### D-22. La ficha del producto baja de 90 en Lighthouse en producción

- Pasos para reproducir: correr Lighthouse en modo móvil sobre `/producto/?id=2` en producción.
- Esperado: 90 o más (RNF-10).
- Actual: entre 59 y 85. El HTML, el CSS y el JavaScript llegan en menos de un segundo, igual que en el inicio, pero la ficha no muestra nada hasta que responde la API, que tarda entre 0.7 y 1.3 s porque cada consulta va del servidor en Iowa a Neon en Ohio, y más cuando la base está dormida. En local la ficha da 98.
- Resolución: abierto. Se acepta para la entrega porque no impide usar el sitio. La corrección sería mostrar el marco de la ficha antes de la respuesta o generar las fichas al compilar el sitio.
