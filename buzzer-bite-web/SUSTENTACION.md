# Buzzer-Bite Web: guía de arquitectura del frontend

Este documento explica cómo está organizado el frontend de Buzzer-Bite, qué responsabilidad tiene cada carpeta y archivo, y cómo viajan los datos desde la interfaz hasta el backend NestJS.

---

## 1. Stack y configuración

| Pieza | Uso |
|---|---|
| **Next.js 16 (App Router)** | Enrutamiento por carpetas dentro de `src/app`, Server Components, Server Actions |
| **React 19** | Componentes; hooks en los componentes cliente (`useState`, `useEffect`, `useFormStatus`) |
| **Tailwind CSS 4** | Todo el estilo va en `className`; no hay archivos CSS por componente (solo `globals.css`) |
| **mapbox-gl** | Mapas de explorar y de registro de cocina |
| **TypeScript** | Tipado de props y de respuestas del API (`src/types`) |

`next.config.ts`:
- `cacheComponents: true`: activa el modelo de caché de Next 16. Por eso **todo componente que lee cookies o `searchParams` va dentro de `<Suspense>`**. Si no, el build falla.
- `serverActions.bodySizeLimit: "6mb"`: permite subir fotos de packs y tiendas desde los formularios.
- `turbopack.rules`: procesa el CSS con Tailwind.

Variables de entorno (`.env.local`):
- `BUZZER_BITE_API_URL`: URL base del backend NestJS. Solo se lee en el servidor.
- `NEXT_PUBLIC_MAPBOX_TOKEN`: token público de Mapbox. Llega al navegador.

---

## 2. Estructura de carpetas y responsabilidades

```
src/
├── app/            → Rutas (páginas, layouts, server actions)
├── components/     → Componentes reutilizables de UI (server y client)
├── lib/            → Lógica compartida de servidor: acceso al API y roles
├── types/          → Tipos TypeScript de las respuestas del backend
└── data/           → Datos estáticos (ciudades de Colombia y sus coordenadas)
```

La regla general es la misma que en el repo del curso:

- **`app/`** decide *qué* se muestra en cada URL, protege la ruta y pide los datos.
- **`lib/`** sabe *cómo* hablar con el backend (token, headers, errores 401).
- **`components/`** solo se encarga de *pintar* y de la interacción del usuario.

---

## 3. Capa de acceso al API: `src/lib`

### `lib/buzzer-api.ts` (equivalente a `coffee-api.ts` del profe)

Tiene `import "server-only"`, así que si un componente cliente lo importa, el build falla. Eso garantiza que el token y la URL del backend nunca lleguen al navegador.

| Función | Qué hace |
|---|---|
| `SESSION_COOKIE` | Nombre de la cookie de sesión: `"coffee_token"` |
| `apiUrl(path)` | Arma `${BUZZER_BITE_API_URL}${path}` |
| `getToken()` | Lee la cookie y devuelve el token o `null` |
| `requireToken()` | Igual que `getToken()`, pero si no hay token hace `redirect("/login")` |
| `authFetch(token, path, options)` | `fetch` con `Authorization: Bearer <token>` y `cache: "no-store"`. Si hay un error de red devuelve `null`. **No redirige.** |
| `buzzerFetch(path, options)` | La función principal: `requireToken()` + `authFetch()` + si el backend responde **401** hace `redirect("/login")` |

Cuándo se usa cada una:
- **`buzzerFetch`**: en páginas y server actions de formularios. Si la sesión expiró, el usuario termina en el login.
- **`authFetch`**: en las server actions que llama un componente cliente (`explorar/actions.ts`). Ahí no conviene redirigir: se devuelve `{ ok: false }` y el componente muestra el error.
- **`fetch(apiUrl(...))` directo**: solo en login y registro, porque todavía no existe token.

### `lib/roles.ts` (equivalente a `demo-role.ts` del profe)

| Función | Qué hace |
|---|---|
| `getCurrentUser(token?)` | Llama `GET /auth/me` y devuelve el usuario (`id`, `email`, `full_name`, `location`, `role`) o `null` |
| `getUserRole(token?)` | Devuelve `"merchant"`, `"consumer"` o `null` |
| `homeForRole(role)` | `merchant → /restaurant`, `consumer → /usuario/inicio`, otro → `/` |

A diferencia del demo del profe (que comparaba el email con una variable de entorno), aquí **el rol viene del backend** en el campo `role` de `/auth/me`.

### `src/types`

| Archivo | Tipo | Representa |
|---|---|---|
| `order.ts` | `ApiOrder` | Orden del backend: `status` `RESERVED/CLAIMED/EXPIRED`, `verification_code`, `consumer`, `pack` |
| `pack.ts` | `ApiPack` | Pack: precios, `stock`, horario de recogida, `status` `AVAILABLE/SOLD_OUT/EXPIRED`, `store` |
| `store.ts` | `OwnStore` | Tienda del comercio logueado |
| `user.ts` | `UserRole`, `CurrentUser` | Usuario de `/auth/me` |

---

## 4. Autenticación y sesión

### Flujo de login (`app/login/page.tsx`)
1. El formulario `<form action={login}>` ejecuta la **server action** `login` (`"use server"`).
2. `POST /auth/login` con `{ email, password }`.
3. Si responde OK, toma `access_token` y lo guarda en la cookie **`coffee_token`**:
   - `httpOnly`: JavaScript del navegador no puede leerla.
   - `sameSite: "lax"`, `secure` en producción, `maxAge` de 15 minutos.
4. Llama `getUserRole(token)` (`GET /auth/me`) y redirige con `homeForRole`.
5. Si falla, hace `redirect("/login?error=1")` y `LoginStatus` muestra el mensaje leyendo `searchParams`.

El botón es `SubmitButton`, un componente cliente que usa `useFormStatus()` para mostrar "Iniciando sesión..." y deshabilitarse mientras la action corre.

### Logout (`app/logout-action.ts`)
Es una server action que borra la cookie y redirige a `/login`. La usan los perfiles de usuario y de restaurante.

### Protección de rutas por rol
- `app/restaurant/session.ts` → `requireMerchant()`: si no hay token o el usuario no es válido, va a `/login`; si el rol no es `merchant`, va a `/`. Devuelve `{ token, userId }`.
  - `findOwnStore(token, userId)`: pide `GET /stores` y busca la tienda cuyo `user.id` coincide con el usuario logueado.
- `app/usuario/session.ts` → `requireConsumer()`: igual, pero exige el rol `consumer`. Además calcula la ciudad del usuario (`canonicalCity`) y su centro geográfico (`CITY_CENTERS`) para centrar el mapa y la búsqueda.
- `app/restaurant/layout.tsx` envuelve todas las páginas `/restaurant/*` en `MerchantGate`, que llama a `requireMerchant()`. Así se protege toda la sección desde un solo lugar.
- En `/usuario/*` cada página llama a `requireConsumer()` dentro de su componente "Gate".

---

## 5. Mapa de rutas (`src/app`)

### Públicas
| Ruta | Archivo | Responsabilidad |
|---|---|---|
| `/` | `app/page.tsx` | Bienvenida con el logo y los botones "Iniciar Sesión" y "Crear cuenta" |
| `/login` | `app/login/page.tsx` | Formulario y server action de login |
| `/register` | `app/register/page.tsx` | Elegir el tipo de cuenta (usuario o comercio) |
| `/register/usuario` | `app/register/usuario/page.tsx` | Renderiza `RegisterForm` con `role="consumer"` |
| `/register/comercio` | `app/register/comercio/page.tsx` | Renderiza `RegisterForm` con `role="merchant"` |
| `/register/comercio/mapa` | `app/register/comercio/mapa/page.tsx` + `actions.ts` | El comercio marca su cocina en el mapa y se crea o actualiza su tienda |

**Registro (`components/register-form.tsx`)**: la server action `register` hace `POST /auth/register` con `{ email, password, full_name, role, location }`.
- Error 409 → `?error=exists`. Error 400 → muestra el mensaje del backend.
- **Consumer**: redirige a `/login?registered=1`.
- **Merchant**: hace login automático (`POST /auth/login`), guarda la cookie y lo manda a `/register/comercio/mapa` para ubicar la tienda.

**Mapa de cocina (`saveKitchen` en `mapa/actions.ts`)**:
1. `requireToken()` + `getCurrentUser()`.
2. `GET /stores` para saber si el comercio ya tiene una tienda.
3. Si no la tiene: `POST /stores`. Si ya la tiene: `PATCH /stores/:id`. Los datos van en `FormData` (nombre, categoría, dirección, lat/lng).
4. Si hay foto: `PATCH /stores/:id` con la imagen.
5. `redirect("/restaurant")`.

### Sección comercio: `/restaurant/*`
El layout aplica `MerchantGate` y la barra inferior `RestaurantBottomNav` (Inicio, Packs, Órdenes, Perfil). La barra resalta la pestaña activa con `usePathname()`.

| Ruta | Archivo | Llamadas al API | Qué hace |
|---|---|---|---|
| `/restaurant` | `restaurant/page.tsx` | `GET /packs`, `GET /orders`, `POST /packs` | **Tablero**: métricas (packs activos, vendidos, ganancias con `filter` y `reduce`) y formulario para **crear un pack** (server action con foto, precio, stock, horario; fecha de hoy en zona Bogotá) |
| `/restaurant/packs` | `restaurant/packs/page.tsx` | `GET /packs/search?store_id=…&status=…&limit=50`, `PATCH /packs/:id` | Lista los packs de su tienda filtrados por la pestaña (`?status=AVAILABLE` o `SOLD_OUT`). La basura ejecuta `deletePack`, que los marca `EXPIRED` con stock 0 |
| `/restaurant/packs/[id]` | `restaurant/packs/[id]/page.tsx` | `GET /packs/:id`, `PATCH /packs/:id` | Editar el stock con `PackStockStepper` (cliente, `useState`). La action `updateOrDeletePack` guarda el stock o borra el pack según el botón (`intent`) |
| `/restaurant/orders` | `restaurant/orders/page.tsx` | `GET /orders` | Pestañas Pendiente/Listas por `?status=`. Muestra las órdenes `RESERVED`. "Marcar como lista" es una server action que solo redirige a la pestaña Listas (no llama al API) |
| `/restaurant/orders/scan` | `restaurant/orders/scan/page.tsx` | `PATCH /orders/:id/claim` | Formulario con el código de verificación. La action `claimOrder` canjea la orden, revalida las rutas y redirige a picked-up |
| `/restaurant/orders/picked-up` | `restaurant/orders/picked-up/page.tsx` | `GET /orders/:id` | Confirmación de la entrega con el resumen de la orden |
| `/restaurant/profile` | `restaurant/profile/page.tsx` | `GET /stores`, `GET /packs`, `GET /orders` | Datos de la tienda (`ProfileCard`), estadísticas y botón de logout |

Después de cada cambio (crear, editar o canjear) se llama a **`revalidatePath()`** para que el tablero y los listados muestren los datos nuevos.

### Sección consumidor: `/usuario/*`
| Ruta | Página (server) | Componente que renderiza (client) | Datos |
|---|---|---|---|
| `/usuario/inicio` | `usuario/inicio/page.tsx` | `CustomerHome` | Tiendas cercanas y favoritos |
| `/usuario/explorar` | `usuario/explorar/page.tsx` | `ExploreScreen` (mapa y lista) | Tiendas cercanas, packs y favoritos |
| `/usuario/favoritos` | `usuario/favoritos/page.tsx` | `CustomerFavorites` | Favoritos con filtros Todos/Abiertos/Cercanos |
| `/usuario/restaurante/[id]` | `usuario/restaurante/[id]/page.tsx` | `RestaurantDetail` | `GET /stores/:id` y `GET /packs` (filtrados por tienda y disponibles) |
| `/usuario/perfil` | `usuario/perfil/page.tsx` | `ProfileCard`, `CustomerTabBar` | `GET /orders`, `GET /packs`, `GET /favorites`: historial de órdenes y conteos |

**Patrón de la sección usuario**: la página es un Server Component que llama a `requireConsumer()` y le pasa al componente cliente solo lo necesario (`userId`, la ciudad y sus coordenadas). El componente cliente pide los datos dinámicos a través de las server actions de `usuario/explorar/actions.ts`:

| Server action | Endpoint(s) | Uso |
|---|---|---|
| `nearbyStores(lat, lng)` | `GET /stores/nearby?latitude&longitude&radius=20` + `GET /packs` | Une cada tienda con el resumen de sus packs: cuántos hay disponibles, precio "desde", horario e imagen |
| `exploreFavorites()` | `GET /favorites` | Lista de favoritos `{ id, storeId }` |
| `setStoreFavorite(...)` | `POST /favorites` o `DELETE /favorites/:id` | Marca o desmarca un favorito |

---

## 6. Componentes (`src/components`)

### Componentes cliente (`"use client"`): tienen estado, efectos o APIs del navegador
| Componente | Responsabilidad |
|---|---|
| `use-nearby-stores.ts` | Hooks compartidos. `useOrigin` obtiene la ubicación por GPS (`navigator.geolocation`) y, si falla, usa el centro de la ciudad. `useFavorites` carga los favoritos. `useNearbyStores` junta origen, tiendas y favoritos. `toggleStoreFavorite` marca o desmarca |
| `explore-screen.tsx` | Pantalla Explorar: buscador, pestañas Lista/Mapa, mapa Mapbox (importado dinámicamente con `import("mapbox-gl")`) con un marcador por tienda |
| `explore-list.tsx` | Lista de tiendas con `OfferCard` y el corazón de favorito |
| `customer-home.tsx` | Inicio del usuario: saludo y ofertas cercanas |
| `customer-favorites.tsx` | Favoritos con filtros (abiertos según la hora, cercanos a menos de 5 km) |
| `restaurant-detail.tsx` | Detalle de una tienda: info, distancia, packs disponibles y favorito |
| `kitchen-map.tsx` | Mapa con pin arrastrable para registrar la cocina. Hace geocodificación inversa con Mapbox para llenar la dirección |
| `pack-stock-stepper.tsx` | Contador +/- de stock |
| `city-input.tsx` | Input de ciudad con sugerencias de ciudades de Colombia |
| `submit-button.tsx` | Botón con estado de carga (`useFormStatus`) |
| `back-button.tsx` | Volver con `router.back()` |
| `restaurant-bottom-nav.tsx` | Barra inferior del comercio |

### Componentes de servidor / presentacionales
| Componente | Responsabilidad |
|---|---|
| `register-form.tsx` | Formulario de registro y su server action |
| `offer-card.tsx` | Tarjeta visual de una oferta o tienda |
| `profile-card.tsx` | Tarjeta de perfil con avatar, nombre y estadísticas |
| `customer-tab-bar.tsx` | Barra inferior del usuario (Inicio, Explorar, Favoritos, Perfil) |
| `back-link.tsx` | Link de "volver" |
| `offer-format.ts` | Helpers: `formatPrice`, `pickupLabel`, `storeInitial` |

### `src/data`
- `colombia-cities.ts`: lista de ciudades, `normalizeCity` y `canonicalCity`, que convierte "bogota" en "Bogotá".
- `city-centers.ts`: coordenadas del centro de cada ciudad.

---

## 7. Patrones de Next.js usados (y por qué)

1. **Server Components por defecto**: las páginas piden datos en el servidor, así que el token nunca llega al navegador.
2. **Server Actions (`"use server"`)**: todos los formularios (`<form action={fn}>`) mutan datos sin crear una API intermedia en Next.
3. **`searchParams` como estado de la UI**: las pestañas, los filtros y los mensajes de error van en la URL (`?status=ready`, `?error=1`, `?created=1`), igual que el filtro de órdenes del profe.
4. **`redirect()`** para navegar después de una acción y **`notFound()`** cuando un recurso no existe (por ejemplo, una tienda inexistente).
5. **`<Suspense>`** alrededor de todo lo que lee cookies o params (lo exige `cacheComponents`), con un fallback de "Cargando...".
6. **`revalidatePath()`** después de una mutación para refrescar las vistas.
7. **Cookie httpOnly** para la sesión y **`cache: "no-store"`** en los fetch autenticados, para que los datos sean siempre los actuales y no se compartan entre usuarios.
8. **Componentes cliente solo donde hacen falta**: mapa, geolocalización, contadores y estados de carga.

---

## 8. Recorrido completo de una petición (ejemplo: listar packs del comercio)

```
Navegador → GET /restaurant/packs?status=AVAILABLE
  └─ restaurant/layout.tsx → MerchantGate → requireMerchant()
        └─ lib/roles.getCurrentUser → GET /auth/me (rol = merchant ✔)
  └─ packs/page.tsx → PacksContent (dentro de Suspense)
        ├─ findOwnStore → GET /stores → tienda del usuario
        └─ buzzerFetch("/packs/search?store_id=…&status=AVAILABLE&limit=50")
              └─ lib/buzzer-api: cookie coffee_token → Authorization: Bearer …
  └─ HTML renderizado en el servidor con las tarjetas de los packs
```

---

## 9. Preguntas probables del profesor (con respuesta)

### 1. ¿Cómo se crea un pack y qué pasa después de crearlo?
En `src/app/restaurant/page.tsx`, el formulario del tablero ejecuta una **server action**. Esa action valida el precio y el stock, busca la tienda del comercio con `findOwnStore` (`GET /stores`), valida la foto (jpeg/png/webp, menos de 5 MB) y envía un `FormData` a **`POST /packs`** usando `buzzerFetch`. Si falla, redirige a `/restaurant?error=api&detail=...`. Si funciona, llama `revalidatePath` sobre `/restaurant`, `/restaurant/packs` y `/usuario/explorar`, y redirige a `/restaurant/packs?created=1`.

### 2. ¿Cómo evitan que un consumidor entre a las páginas del restaurante?
`src/app/restaurant/layout.tsx` envuelve todas las rutas `/restaurant/*` en `MerchantGate`, que llama a `requireMerchant()` (`restaurant/session.ts`). Esa función usa `getCurrentUser()` de `lib/roles.ts`, que llama a **`GET /auth/me`**. Sin token o con un usuario inválido, redirige a `/login`; si el rol no es `merchant`, redirige a `/`. Del lado del usuario, `requireConsumer()` hace lo mismo exigiendo el rol `consumer`.

### 3. ¿Qué pasa cuando el token expira mientras el usuario navega?
La cookie dura 15 minutos. Cuando el backend responde **401**, `buzzerFetch` (`lib/buzzer-api.ts`) hace `redirect("/login")` automáticamente, así que ninguna página tiene que repetir esa validación. Si la cookie ya no existe, `requireToken()` también redirige. La excepción son las server actions que llama un componente cliente (`explorar/actions.ts`): usan `authFetch` y devuelven `{ ok: false }`, y la UI muestra el error en vez de saltar de página.

### 4. ¿Cómo funciona el botón de favorito si los componentes cliente no pueden llamar al backend con el token?
El corazón está en un componente cliente (`explore-list.tsx` o `restaurant-detail.tsx`). Ese componente llama a `toggleStoreFavorite` (`use-nearby-stores.ts`), que invoca la **server action** `setStoreFavorite` de `app/usuario/explorar/actions.ts`. La action corre en el servidor, lee la cookie con `getToken()` y llama a **`POST /favorites`** (marcar) o **`DELETE /favorites/:id`** (desmarcar). Luego devuelve el resultado y el cliente actualiza su estado local.

### 5. ¿Cómo se obtiene y se muestra la lista de restaurantes cercanos en el mapa?
`ExploreScreen` usa el hook `useNearbyStores`, que primero obtiene el origen con `useOrigin`: GPS del navegador, o el centro de la ciudad del usuario si se deniega el permiso. Con ese origen llama a la server action `nearbyStores(lat, lng)`, que pide en paralelo **`GET /stores/nearby?latitude=…&longitude=…&radius=20`** y **`GET /packs`**, y une cada tienda con el resumen de sus packs. Con esos datos `ExploreScreen` crea el mapa de Mapbox y un marcador por tienda, y `ExploreList` muestra la vista en lista.

### 6. ¿Por qué `lib/buzzer-api.ts` tiene `import "server-only"` y qué pasaría sin él?
Ese import hace que el build falle si un componente cliente (`"use client"`) importa el archivo. Así nunca llegan al navegador ni `BUZZER_BITE_API_URL` ni la lógica que lee la cookie con el token. Sin él, un import por error podría meter esa lógica en el bundle del cliente. Por la misma razón, la URL del backend no lleva el prefijo `NEXT_PUBLIC_`. El token de Mapbox sí lo lleva, porque el mapa corre en el navegador y ese token es público.

### 7. ¿Por qué la cookie de sesión es `httpOnly` y no se guarda el token en `localStorage`?
Con `httpOnly`, el JavaScript del navegador no puede leer la cookie. Si alguien inyecta un script (XSS), no puede robar el token. `localStorage` sí es accesible desde JS. Además, `sameSite: "lax"` reduce el riesgo de CSRF y `secure` obliga a usar HTTPS en producción. Como todo el acceso al API ocurre en el servidor (Server Components y Server Actions), el cliente nunca necesita el token.

### 8. ¿Qué diferencia hay entre un Server Component y un Client Component, y cómo decidieron cuál usar?
Los Server Components se renderizan en el servidor: pueden leer cookies, llamar al backend con el token y no envían JS al navegador. Los Client Components (`"use client"`) se hidratan en el navegador y pueden usar `useState`, `useEffect`, eventos y APIs del navegador. La regla fue usar servidor por defecto y cliente solo para lo interactivo: el mapa de Mapbox, `navigator.geolocation`, `PackStockStepper`, `SubmitButton` con `useFormStatus` y la barra que usa `usePathname`.

### 9. ¿Qué es `cacheComponents` y por qué todo lo que lee cookies o `searchParams` va dentro de `<Suspense>`?
`cacheComponents: true` en `next.config.ts` activa el modelo de Next 16: lo estático se prerenderiza y lo dinámico se resuelve en cada petición. Leer cookies o `searchParams` vuelve dinámica esa parte. Next exige que vaya dentro de un `<Suspense>`: primero entrega el shell estático con el fallback ("Cargando...") y después hace streaming del contenido. Si no hay `Suspense`, el build falla.

### 10. ¿Cómo se canjea una orden cuando el cliente llega a recoger su pack?
En `/restaurant/orders/scan`, el comercio escribe el código de verificación. La server action `claimOrder` llama a `requireToken()`, valida que vengan `orderId` y `verificationCode`, y envía **`PATCH /orders/:id/claim`** con `{ verification_code }` usando `buzzerFetch`. Si el código no coincide o la orden ya fue canjeada, redirige con `?error=`. Si funciona, la orden pasa a `CLAIMED`: se llama a `revalidatePath` sobre los listados y se redirige a `/restaurant/orders/picked-up`, que muestra el resumen (`GET /orders/:id`). Quien valida el código es el backend, no el frontend.

### 11. ¿Por qué "eliminar" un pack no hace un `DELETE`?
`deletePack` (`restaurant/packs/page.tsx`) envía **`PATCH /packs/:id`** con `{ status: "EXPIRED", stock: 0 }`. Es un borrado lógico: las órdenes ya hechas siguen apuntando a ese pack, así que el historial y las métricas del tablero (vendidos, ganancias) no se rompen. Al quedar en `EXPIRED`, el pack deja de aparecer en las búsquedas de packs disponibles. Después se llama a `revalidatePath("/restaurant/packs")` y `revalidatePath("/restaurant")`.

### 12. ¿En qué se diferencia el registro de un comercio del de un consumidor?
Los dos usan `RegisterForm` y la server action `register` (**`POST /auth/register`** con el `role`). Antes de enviar la ciudad, `canonicalCity` la normaliza (por ejemplo "bogota" → "Bogotá"). Un **consumer** termina en `/login?registered=1`. Un **merchant** hace login automático (`POST /auth/login`), guarda la cookie y va a `/register/comercio/mapa`, porque necesita crear su tienda (`saveKitchen`: `POST /stores` o `PATCH /stores/:id`) antes de poder publicar packs. Errores: 409 → `?error=exists`; 400 → se muestra el mensaje del backend.

### 13. ¿Por qué usan `searchParams` para pestañas, filtros y errores en vez de `useState`?
El estado en la URL se puede leer en el servidor, así que la página llega ya filtrada (por ejemplo `?status=SOLD_OUT` → `GET /packs/search?status=SOLD_OUT`) sin JS en el cliente. Además se puede compartir o recargar sin perderlo, y el botón "atrás" funciona. Las server actions no devuelven nada a un formulario normal, así que comunican el resultado redirigiendo con parámetros (`?created=1`, `?error=api&detail=...`). Luego la página lee esos parámetros y muestra el mensaje.
