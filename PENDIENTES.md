# Pendiente — Buzzer Bite

Lo que ya cierra el círculo: registro de cliente y comercio, ubicación de la cocina, packs (crear, listar, cambiar stock, retirar), favoritos, mapa de ofertas cercanas, y el canje del comercio si alguien escribe el código a mano.

Lo que falta es lo que une reserva y recogida, más varios controles que se ven en pantalla pero no guardan nada.

## Bloquea el flujo

- [x] **Reservar un pack desde el cliente.** El detalle del restaurante (`restaurant-detail.tsx`) solo muestra tarjetas. No hay `POST /orders`. Sin eso el cliente no puede reservar, el stock no baja desde la web y el comercio nunca recibe órdenes reales.
- [x] **Mostrar el código de recogida al cliente.** El API genera `verification_code` al crear la orden. El perfil solo lista estado y fecha; no muestra el código ni un QR para llevar a la tienda.
- [x] **Escanear de verdad.** `/restaurant/orders/scan` pinta una imagen fija (`qr-scan-preview.png`) y pide el código escrito. Falta la cámara y leer el código que muestre el cliente.
- [x] **Persistir “Marcar como lista”.** Resuelto quitando el paso: la web lista las órdenes `RESERVED` y se entregan al escanear. La acción en `restaurant/orders/page.tsx` solo redirige a `?status=ready`. Las dos pestañas listan las mismas órdenes `RESERVED`. Hace falta un estado en la orden (o dejar de usar esa pestaña si el paso no existe en el negocio).

## Comercio

- [x] **Cantidad del pack en el tablero.** Los botones + y − de “Nuevo pack” no cambian el número; solo se puede editar el input a mano.
- [ ] **Datos reales del pack.** Al crear, el título queda fijo en “Pack Sorpresa” o “Pack Fijo”, la descripción es genérica, el precio original se inventa como 1.4 × el descuento y la fecha de recogida es siempre hoy. Faltan título, descripción, precio original y fecha elegidos por el comercio.
- [ ] **Alinear el tipo de pack.** El comercio elige Sorpresa / Fijo. El cliente filtra Sorpresa / Arreglado adivinando por el título (`/sorpresa/i`). Un tipo guardado en el pack evita esa heurística.
- [ ] **Editar más que el stock.** `/restaurant/packs/[id]` solo cambia cantidad o marca el pack `EXPIRED`. Precio, horario, foto y título no se pueden corregir aunque el API sí los acepta en `PATCH /packs/:id`.
- [ ] **Interruptor “Store open”.** En el perfil del comercio es un checkbox local, en inglés, y la tienda no tiene campo de abierto/cerrado. O se guarda en la API y filtra lo que ve el cliente, o se quita.
- [ ] **Editar la tienda después del alta.** Nombre, dirección, mapa, categoría y foto solo se cargan en `/register/comercio/mapa`.
- [x] **Métricas “Vendidos hoy”.** Tablero y perfil cuentan todas las órdenes `CLAIMED`, no las de hoy, y “Packs activos” incluye packs con stock aunque ya no estén `AVAILABLE`.

## Cliente

- [x] **Código y detalle de cada reserva.** En perfil, abrir una reserva `RESERVED` y ver código, horario, dirección y cantidad. Hoy es una fila de texto.
- [ ] **Cancelar una reserva.** El estado `CANCELLED` existe en la entidad, pero no hay endpoint ni pantalla, y cancelar debería devolver el stock.
- [ ] **Cambiar la cantidad.** `PATCH /orders/:id` ya ajusta cantidad y stock. La web no lo usa.
- [ ] **Búsqueda de comida.** El placeholder dice “restaurantes o comida”, pero inicio y explorar solo filtran por nombre de tienda.
- [ ] **Categorías del inicio.** “Comida Rapida”, “Dulce” y “Fit” comparan texto exacto con `store.category`, que el comercio escribe libre. Casi nunca coinciden. Hace falta una lista cerrada al registrar la cocina.
- [ ] **Teléfono.** El API lo acepta en el registro; el formulario no lo pide.
- [ ] **Editar perfil del cliente.** Nombre y ciudad quedan como se escribieron al registrarse.

## API y reglas de negocio

- [ ] **Vencer packs y órdenes.** `EXPIRED` existe, pero nada corre cuando pasa `pickup_end`. Un pack de ayer puede seguir `AVAILABLE` y una reserva puede quedarse `RESERVED` para siempre.
- [ ] **Devolver stock al vencer o cancelar.** Hoy el stock solo baja al reservar y al subir la cantidad.
- [ ] **Sesión de 15 minutos.** El JWT no se renueva. A mitad de una reserva el usuario vuelve al login. Hace falta refresh o una duración más larga.
- [ ] **Cookie `coffee_token`.** El nombre viene del demo del curso. Cambiarlo a algo de Buzzer Bite implica invalidar las sesiones actuales.

## Calidad y despliegue

- [ ] **Pruebas del flujo completo.** Los unitarios cubren reglas sueltas. El e2e mockea los servicios; no recorre registro → pack → reserva → canje contra Postgres. El frontend no tiene tests.
- [ ] **Despliegue de la web.** El `package.json` de la raíz solo construye y arranca la API. La web en producción tiene que apuntar a `BUZZER_BITE_API_URL` y tener `NEXT_PUBLIC_MAPBOX_TOKEN`.
- [ ] **Almacenamiento de fotos.** Sin credenciales S3, la cocina avisa que la foto no subió. Crear un pack con imagen falla con el error genérico del API. Documentar el bucket o un modo local.
- [ ] **README de la web.** `buzzer-bite-web/README.md` sigue siendo el de `create-next-app`. El de la raíz sí describe el proyecto.
