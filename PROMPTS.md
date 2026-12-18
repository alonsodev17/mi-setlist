# Prompt 1

## 1. Contexto

Estoy construyendo **"Mi Setlist"**, una aplicación web de JavaScript vanilla y módulos ESM sin usar frameworks, librerías de estado ni backend. La arquitectura exige:
- Estado central
- Función `render()`
- CRUD inmutable
- Persistencia en `localStorage` protegida con `try/catch`
- Consumo de la API pública de iTunes (solo lectura)

Soy una única persona desarrollando este proyecto y tengo únicamente **2 sprints** de una clase cada uno para completarlo.

El MVP tiene exclusivamente estas **10 funcionalidades**:
1. Buscar canciones por artista o título en la API de iTunes.
2. Ver estados de carga, error y "sin resultados" durante la búsqueda.
3. Crear playlists personalizadas con un nombre.
4. Agregar canciones desde los resultados a una playlist seleccionada.
5. Ver las canciones dentro de cada playlist con su carátula, título, artista y duración.
6. Quitar canciones de una playlist y eliminar playlists completas usando un modal de confirmación.
7. Calcular y mostrar la duración total formateada de cada playlist.
8. Mostrar estadísticas generales (total de canciones, género top y artista top).
9. Ordenar canciones (más recientes, más antiguas o alfabéticamente).
10. Persistir todas las playlists al recargar la página y resistir datos corruptos en el almacenamiento.

## 2. Tarea

Descomponer este MVP en exactamente **8 historias de usuario** independientes y equilibradas.

## 3. Formato

Entrega cada historia con la estructura:

> *"Como [usuario] quiero [acción], para [beneficio]"*

Acompañado de **3 a 5 criterios de aceptación en viñetas**.

## 4. Restricciones

- Los criterios de aceptación deben describir únicamente resultados observables en pantalla (lo que el usuario ve o hace).
- Prohibido mencionar código, variables, eventos del DOM y funciones técnicas como `fetch`, `async/await` y demás.
- No agregues ninguna funcionalidad que no esté en la lista del MVP.
- No sugieras librerías ni herramientas externas.

---

# Prompt 2

Las 8 historias de usuario han sido aprobadas. Propón cómo distribuirlas en **Sprint 1** y **Sprint 2** (una clase pedagógica de 2 horas cada una). Justifica cada asignación, señala las dependencias y dime cuál es la historia más difícil técnicamente.

# Prompt 3

## Contexto

Estoy construyendo **"Mi Setlist"** como desarrollo individual; te comparto mi contrato técnico obligatorio:

- JavaScript vanilla y módulos ESM (`<script type="module">`, `import`/`export`).
- Sin frameworks, sin backend propio y sin librerías externas.
- Arquitectura con **estado central** + **función `render()`**, y operaciones **inmutables** (`spread`, `.map()`, `.filter()` — sin mutar arrays/objetos en su lugar).
- Persistencia futura en `localStorage` con `JSON` + `try/catch` y rehidratación de fechas con `new Date()` (en este sprint nos enfocamos en la base de arquitectura y creación de playlists).
- **Estructura actual:** `index.html` (con el hola mundo ESM funcionando), `css/styles.css` (vacío), y en `js/` tenemos `api.js`, `state.js`, `storage.js`, `ui.js`, `app.js` y la carpeta `models/` (el resto está vacío).
- **Reglas de la API:**
  - Endpoint: `https://itunes.apple.com/search?term=PALABRAS&entity=song&limit=10`
  - Buscar con botón (`submit`), nunca en cada tecla.
  - Respuesta `403` = te pasaste del límite → espera un minuto.
  - Campos útiles: `trackName`, `artistName`, `artworkUrl100`, `trackTimeMillis`, `primaryGenreName`.

---

## Tarea

Implementemos juntos la historia de usuario **HU-2**:

### HU-2: Crear playlists personalizadas

> *"Como usuario, quiero crear una playlist con el nombre que yo elija, para organizar mis canciones en colecciones propias."*

**Criterios de aceptación:**
- Veo un formulario donde puedo escribir el nombre de una nueva playlist.
- Al confirmar, la nueva playlist aparece de inmediato en mi lista de playlists.
- Si intento crear una playlist sin nombre, veo un aviso y no se crea ninguna.
- Puedo crear varias playlists y todas se ven en la lista al mismo tiempo.

---

## Modo

Antes de escribir código, hazme 2 o 3 preguntas estratégicas sobre decisiones que me corresponden a mí. Espera mi respuesta. Después dame el código en porciones pequeñas, explicando qué hace cada porción, en qué archivo va y por qué se conecta ahí.

---

## Restricciones

- Respetar estrictamente el contrato técnico.
- No escribas código aún hasta que yo responda tus preguntas.
- No reescribas archivos que no corresponden a esta porción.
- Si alguna idea mía o del flujo contradice el contrato, adviértemelo en vez de saltarlo.

# Prompt 4

Primera historia de usuario aceptada, vamos con la segunda historia de usuario. De la misma forma, usa el mismo contexto, modo y restricciones, pero con la siguiente tarea:

## Tarea

### HU-1: Buscar canciones y ver el estado de la búsqueda

> *"Como amante de la música, quiero buscar canciones por artista o título y ver qué está pasando mientras busco, para encontrar rápidamente lo que quiero escuchar sin quedarme con dudas sobre si la búsqueda funcionó."*

**Criterios de aceptación:**
- Veo un campo de búsqueda donde escribo un artista o un título y lanzo la búsqueda.
- Mientras se esperan los resultados, veo un indicador claro de que la búsqueda está cargando.
- Cuando hay resultados, veo una lista de canciones con carátula, título y artista.
- Si no se encuentra nada, veo un mensaje que dice que no hay resultados para mi búsqueda.
- Si la búsqueda falla, veo un mensaje de error comprensible en lugar de una pantalla vacía.