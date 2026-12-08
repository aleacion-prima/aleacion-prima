# Manual de usuario

Cómo usar Aleación Prima: el panel administrativo, la app Android y el sitio público. Cada sección dice qué rol la usa.

| Parte         | Dirección                                                                                        | Quién la usa                              |
| ------------- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| Panel         | https://panel.20-80-56-138.sslip.io                                                              | Administrador, ventas y encargado de área |
| App Android   | APK en los [Releases](https://github.com/aleacion-prima/aleacion-prima/releases) del repositorio | Encargado de área y administrador         |
| Sitio público | https://20-80-56-138.sslip.io                                                                    | Cualquier persona, sin cuenta             |

## Credenciales de prueba

Las crea el seeder (`pnpm setup` en una instalación local). Todos los datos son ficticios.

| Rol               | Correo                         | Contraseña |
| ----------------- | ------------------------------ | ---------- |
| Administrador     | `admin@aleacionprima.test`     | `password` |
| Ventas            | `ventas@aleacionprima.test`    | `password` |
| Encargado de área | `encargado@aleacionprima.test` | `password` |

Qué puede hacer cada rol:

| Rol               | Puede                                                                                     |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Administrador     | Todo: tablero, lotes, inventario, catálogos, usuarios, notificaciones y auditoría         |
| Ventas            | Consultar lotes e inventario, administrar productos y publicarlos en el sitio             |
| Encargado de área | Capturar entradas, salidas e imprevistos solo en sus áreas, consultar lotes y usar la app |

## 1. Entrar al panel

![Inicio de sesión](img/01-login.png)

1. Abre el panel y escribe tu correo y contraseña.
2. Da clic en Ingresar.
3. Si tu cuenta tiene verificación en dos pasos (el administrador siempre la tiene), te llega un código de 6 dígitos a tu correo. Escríbelo en la siguiente pantalla. El código vence a los 10 minutos.

Si fallas la contraseña 5 veces en un minuto, el sistema te pide esperar antes de intentar otra vez.

### Si olvidaste tu contraseña

Hay dos formas de recuperarla, las dos desde el enlace "¿Olvidaste tu contraseña?" del inicio de sesión.

Por correo: escribe tu correo y da clic en Enviar enlace. Te llega un enlace para poner una contraseña nueva. El enlace sirve una sola vez.

![Recuperar por correo](img/02-olvide-contrasena.png)

Por pregunta de seguridad: escribe tu correo, contesta tu pregunta y pon la contraseña nueva. Solo funciona si antes guardaste tu pregunta en Mi cuenta.

![Recuperar con pregunta](img/03-recuperar-pregunta.png)

La contraseña nueva debe tener al menos 8 caracteres, con mayúsculas, minúsculas y números. Al cambiarla se cierran las sesiones que tenías abiertas en la app.

## 2. Tablero (administrador)

![Tablero](img/04-tablero.png)

Es la pantalla de inicio del administrador. Muestra los lotes creados, en proceso y por confirmar, cada uno con su recorrido por las áreas, su costo a la fecha y su semáforo:

- Verde: el lote va bien.
- Ámbar: tiene merma alta, un imprevisto sin resolver o capturas tardías repetidas.
- Rojo: la merma o el costo proyectado ya pasaron el límite, o un imprevisto lleva más de 2 horas sin resolver.

El tablero se actualiza solo cuando alguien captura algo en la planta, sin recargar la página.

## 3. Lotes

### Ver los lotes

![Lista de lotes](img/05-lotes.png)

En Lotes están todos los lotes con su recorrido y su estado. Las pestañas de arriba los filtran por estado, y la barra de búsqueda de la parte superior encuentra cualquier lote, producto o insumo.

### Crear un lote (administrador)

![Crear lote](img/06-crear-lote.png)

1. Da clic en Nuevo lote.
2. Elige el producto y escribe la cantidad de piezas.
3. Revisa el recorrido. Sale el del producto y puedes agregar o quitar áreas opcionales. Moldeo, fusión, colada y desmolde siempre van y en ese orden.
4. Da clic en Crear lote.

El sistema le da un código como `LOT-20261117-01`, aparta los insumos de la receta y congela sus costos. Si falta algún insumo o el metal no cabe en una colada, no deja crearlo y dice por qué.

### Detalle del lote

![Detalle del lote](img/07-detalle-lote.png)

Muestra el área donde está el lote, las piezas, el costo a la fecha, el recorrido y los insumos. En las pestañas están el historial de cada parada con quién capturó, y el desglose del costo.

Desde aquí el administrador puede:

- Imprimir la etiqueta con el código QR.
- Registrar un imprevisto, como una falla de máquina, un retraso de material o una pieza defectuosa.
- Cancelar el lote escribiendo el motivo. Si todavía no sale de su primera área, los insumos regresan al inventario.
- Ajustar un dato de una parada o de un insumo con su motivo, sin reabrir el lote.

### Etiqueta con código QR

![Etiqueta QR](img/09-etiqueta-qr.png)

La etiqueta se imprime desde el navegador y se pega a las piezas. El QR solo contiene el código del lote, y es el que se escanea con la app.

### Cerrar un lote

Cuando el lote sale de su última área pasa solo a Por confirmar y le llega un aviso al administrador. Al confirmar el cierre, las piezas entran al inventario de producto terminado y el costo por pieza queda fijo.

![Lote terminado](img/08-lote-terminado.png)

## 4. Captura en planta (encargado de área)

![Mi área](img/18-mi-area.png)

El encargado entra a Mi área. Ahí ve, por cada área que tiene asignada, los lotes que están en el área, los que van a llegar y los movimientos del día.

1. Cuando llega un lote, da clic en Registrar entrada y escribe las piezas que recibió y la hora.
2. Cuando el lote sale, da clic en Registrar salida y escribe las piezas que entrega y la hora. La merma se calcula sola.
3. En desmolde se registra también el metal que se recupera, que regresa al inventario.
4. Si pasa algo, registra un imprevisto en esa parada.

Reglas que revisa el sistema:

- No se pueden entregar más piezas de las recibidas, ni recibir más de las que entregó el área anterior.
- La salida no puede ser antes de la entrada ni ninguna hora puede ser futura.
- Si la captura se hace más de 30 minutos después de lo que pasó, queda marcada como captura tardía.
- El encargado solo puede capturar en sus áreas.

## 5. Inventario

### Insumos

![Inventario de insumos](img/10-inventario-insumos.png)

Muestra la existencia de cada insumo. Los que están en su stock mínimo o abajo se marcan, y el administrador recibe un aviso. Desde aquí se registran las entradas (con proveedor y lote del proveedor) y los ajustes por conteo físico (con su motivo).

### Producto terminado

![Inventario de producto terminado](img/11-inventario-productos.png)

Muestra las piezas terminadas de cada producto. Entran solas al confirmar el cierre de un lote.

## 6. Catálogos

### Productos (administrador y ventas)

![Productos](img/12-productos.png)

Cada producto tiene sus especificaciones, su recorrido por defecto y su receta de insumos. Desde aquí se publica u oculta en el sitio público y se decide si el sitio muestra la cantidad disponible.

### Insumos (administrador)

![Insumos](img/13-insumos.png)

Cada insumo tiene su categoría, unidad, costo unitario y stock mínimo.

### Áreas y tarifas (administrador)

![Áreas](img/14-areas.png)

Cada área de la planta tiene su tarifa por hora de mano de obra y de máquina, que se usan para calcular el costo de los lotes.

## 7. Usuarios (administrador)

![Usuarios](img/15-usuarios.png)

1. Da clic en Nuevo usuario.
2. Escribe nombre, correo, contraseña y rol. Si es encargado, elige sus áreas.
3. Guarda.

Un usuario se puede desactivar o dar de baja. Dar de baja no borra su historial, solo le quita el acceso. El administrador no puede quitarse su propio rol ni darse de baja. Desde aquí también se ven y se cierran las sesiones de cada usuario.

## 8. Notificaciones (administrador)

![Notificaciones](img/16-notificaciones.png)

La campana de la barra superior muestra los avisos nuevos: imprevistos, insumos en stock mínimo, lotes por confirmar y lotes que pasan a rojo. En la página de Notificaciones se pueden filtrar por tipo y marcar como leídas. Al dar clic en un aviso te lleva al lote o al insumo.

## 9. Auditoría (administrador)

![Auditoría](img/27-auditoria.png)

En Auditoría está el registro de quién hizo qué y cuándo: los inicios y cierres de sesión, los intentos fallidos y cada vez que alguien crea, cambia o da de baja un usuario, producto, insumo o área. Los movimientos de los lotes no salen aquí, están en la pestaña Historial y bitácora de cada lote.

Se puede filtrar por acción, resultado, usuario y rango de fechas, y ocultar los inicios de sesión para ver solo los cambios.

![Detalle de un cambio](img/28-auditoria-detalle.png)

Al abrir un cambio se ven los datos de antes y de después, con lo que cambió en naranja. Las contraseñas nunca se muestran, solo se indica que se actualizaron.

## 10. Mi cuenta

![Mi cuenta](img/17-mi-cuenta.png)

Cualquier usuario puede:

- Guardar su pregunta de seguridad para recuperar la contraseña.
- Activar o desactivar la verificación en dos pasos. El administrador no la puede desactivar.
- Ver las sesiones abiertas en el panel y en la app, y cerrar las que no reconozca.

## 11. Ventas

![Inicio de ventas](img/19-inicio-ventas.png)

Ventas entra directo a Lotes. En el menú tiene Lotes, el inventario de insumos y de producto terminado, y el catálogo de Productos, donde publica u oculta cada pieza en el sitio. No ve el tablero, los usuarios, las áreas, las notificaciones ni la auditoría.

## 12. App Android (encargado y administrador)

La app es de solo lectura: sirve para consultar un lote escaneando su etiqueta, no para capturar.

1. Instala el APK desde la última versión en Releases.
2. Entra con tu correo y contraseña. Ventas no puede entrar a la app.

<img src="img/23-app-login.png" alt="Inicio de sesión en la app" width="300">

3. Toca Escanear etiqueta y apunta al código QR del lote. Si la etiqueta está dañada, escribe el código del lote y toca Buscar.

<img src="img/24-app-inicio.png" alt="Inicio de la app" width="300">

4. Ves el producto, el estado del lote, el área donde está y su recorrido.

<img src="img/25-app-lote.png" alt="Lote en la app" width="300">

5. Más abajo está el historial de cada parada: cuándo entró y salió, cuántas piezas, la merma y quién capturó.

<img src="img/26-app-lote-historial.png" alt="Historial del lote en la app" width="300">

La sesión de la app dura 30 días. Después pide entrar otra vez. El icono de la esquina superior cierra la sesión.

## 13. Sitio público

### Inicio

![Inicio del sitio](img/20-sitio-inicio.png)

Presenta la empresa, el proceso de fundición y los productos destacados.

### Catálogo

![Catálogo](img/21-sitio-catalogo.png)

Muestra los productos publicados, separados en disponibles y sobre pedido. La disponibilidad cambia en vivo cuando se cierra un lote. El sitio nunca muestra precios.

### Ficha del producto

![Ficha del producto](img/22-sitio-ficha.png)

Muestra las especificaciones de la pieza y su disponibilidad. El botón Cotizar esta pieza muestra el correo, teléfono y horario del personal de ventas.
