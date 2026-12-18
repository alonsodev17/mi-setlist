# Plan de sprints: Mi Setlist

## Criterio de distribución

Con una sola persona y 2 horas por sprint, lo más seguro es que el **Sprint 1** entregue un flujo completo y usable (`buscar → crear → agregar → ver`) y el **Sprint 2** sume capacidades sobre ese flujo ya estable. Así, si algo se atrasa, el producto sigue funcionando.

---

## Sprint 1: el flujo central (HU-2, HU-1, HU-3, HU-4)

**Orden recomendado de trabajo:**

| Orden | Historia | Tiempo estimado | Justificación |
| :--- | :--- | :--- | :--- |
| 1 | **HU-2** Crear playlists | ~20 min | Es la más simple y obliga a levantar la base de la arquitectura: estado central, `render()` y el primer CRUD inmutable. Todo lo demás se apoya en esto. |
| 2 | **HU-1** Buscar y ver estados | ~40 min | Es independiente del resto y es la fuente de datos. Conviene resolverla con la mente fresca porque es la más difícil. |
| 3 | **HU-3** Agregar canciones a una playlist | ~30 min | Es el punto donde se unen la búsqueda y las playlists. No se puede construir antes de tener HU-1 y HU-2. |
| 4 | **HU-4** Ver contenido y duración total | ~30 min | Hace visible el resultado de HU-3 (su tercer criterio exige ver la canción en la playlist) y deja listos los datos de duración que usarán otras historias. |

> **Resultado al final del Sprint 1:** una app que ya hace lo esencial, aunque sin borrado, estadísticas, orden ni persistencia.

---

## Sprint 2: gestión, análisis y robustez (HU-5, HU-7, HU-6, HU-8)

| Orden | Historia | Tiempo estimado | Justificación |
| :--- | :--- | :--- | :--- |
| 1 | **HU-5** Quitar y eliminar con confirmación | ~35 min | Completa el CRUD (la "D") y añade el único componente interactivo nuevo, el modal. Va primero porque cambia los datos y conviene tenerlo antes de calcular nada sobre ellos. |
| 2 | **HU-7** Ordenar canciones | ~20 min | Es una transformación de lo que ya se muestra en HU-4, sin lógica nueva de datos. |
| 3 | **HU-6** Estadísticas generales | ~25 min | Es un cálculo sobre el estado completo. Depende de que agregar y quitar ya funcionen para verificar que los valores cambian. |
| 4 | **HU-8** Persistencia y datos corruptos | ~30 min | Se deja al final para proteger el estado completo ya definido, con su forma final. |
| — | **Margen** | ~10 min | Prueba de punta a punta y ajustes. |

---

## Dependencias

| Historia | Depende de | Tipo de dependencia |
| :--- | :--- | :--- |
| **HU-2** | Nada (base de arquitectura) | — |
| **HU-1** | Nada | Independiente |
| **HU-3** | HU-1 y HU-2 | **Bloqueante:** necesita resultados y playlists |
| **HU-4** | HU-2 y HU-3 | **Bloqueante:** necesita playlists con canciones |
| **HU-5** | HU-2, HU-3 y HU-4 | **Bloqueante:** necesita elementos que borrar y verlos en pantalla |
| **HU-6** | HU-3 | **Bloqueante:** necesita canciones guardadas. Se verifica mejor con HU-5 hecha |
| **HU-7** | HU-4 | **Bloqueante:** ordena la lista que HU-4 muestra |
| **HU-8** | Todas las que modifican datos | **Funcional:** debe cubrir el estado final |

*Nota:* HU-1 y HU-2 pueden hacerse en cualquier orden entre sí, pero HU-2 va primero porque crea la estructura que HU-1 también usa para guardar sus resultados.

---

## Riesgos y recomendaciones

- **El Sprint 1 es el más ajustado** (4 historias y una de ellas es la difícil). Si te quedas corto de tiempo, lo más prudente es dejar el cálculo de la duración total de HU-4 al inicio del Sprint 2, que tiene margen. Las historias del Sprint 2 son más ligeras porque reutilizan datos ya existentes.
- **Pensar en la persistencia desde el Sprint 1:** aunque HU-8 se implemente después, si todos los cambios pasan por un único punto del estado, agregar el guardado en el Sprint 2 será rápido. Para la ordenación por "recientes/antiguas" conviene que cada canción registre desde el Sprint 1 el momento en que fue agregada.

---

## ¿Cuál es la historia técnicamente más difícil?

**HU-1: Buscar canciones y ver el estado de la búsqueda.**

Es la única historia que depende de algo fuera de tu control y es asíncrona. Concretamente:

1. **Tres estados mutuamente excluyentes** (cargando, error, sin resultados) más el de éxito. Hay que garantizar que nunca se muestren dos a la vez ni quede uno "pegado" de una búsqueda anterior.
2. **Manejo de fallos reales:** red caída, respuesta con error o búsqueda vacía. Hay que distinguir "falló" de "no hay resultados", porque el usuario necesita mensajes distintos.
3. **Condición de carrera:** si el usuario lanza una segunda búsqueda antes de que termine la primera, puede aparecer el resultado equivocado.
4. **Normalización de datos externos:** la API devuelve campos con nombres propios y a veces incompletos (sin carátula, sin género). Hay que convertirlos al formato interno que usarán HU-3, HU-4, HU-6 y HU-7. Un error aquí se propaga a casi todas las demás historias.

> **Segunda más difícil: HU-8.** No basta con detectar que los datos no se pueden leer: también hay que reconocer datos legibles pero con estructura incorrecta (por ejemplo, una playlist sin canciones o con campos faltantes) para que la app no se rompa al mostrarlos. Es menos riesgosa porque se puede probar fácilmente con datos dañados a propósito, mientras que los fallos de HU-1 son más impredecibles.


## SPRINT V2 Code Review (Clase 19)

### Mayores (Entran al plan de corrección — obligatorios)
- [ ] **Inyección de HTML/XSS (`ui.js:104-120`, `170-188`, `229-236`):** Escapar nombres de playlists y datos externos de iTunes antes de interpolarlos en `innerHTML` (o migrar a `textContent`).
- [ ] **Condición de carrera en búsqueda (`app.js:58-69`):** Evitar que una petición anterior lenta pise los resultados de una búsqueda más reciente usando `requestId` o `AbortController`.

### Menores de Contrato Técnico (Se resuelven si alcanza el tiempo)
- [ ] **IDs con `crypto.randomUUID()` (`state.js:64`):** Reemplazar `Date.now() + Math.random()` para cumplir el contrato explícito.
- [ ] **Rehidratación de fecha `addedAt` (`storage.js:33-34`):** Convertir `addedAt` con `new Date()` al cargar desde `localStorage`.
- [ ] **`removeItem()` dentro del `catch` (`storage.js:53-55`):** Envolver la limpieza de almacenamiento en su propio `try/catch` para evitar excepciones si `localStorage` está bloqueado.

### Menores Descartados (Pulido / fuera de alcance hoy)
- **Búsqueda vacía cae en error genérico (`state.js:86-96`, `app.js:58-69`, `api.js:6-10`):** Se deja documentado; se prioriza cerrar los mayores.
- **Idioma y título de `index.html` (`index.html:2`, `7`):** Cambiar `lang="en"` → `lang="es"` y `<title>Document</title>` → `<title>Mi Setlist</title>` solo en pulido final antes del deploy.

### Confirmados sin problemas
- Sin mutaciones directas del estado.
- `renderApp()` presente tras los cambios de estado revisados.
- Sin funciones exportadas sin uso.
- `try/catch` presente para lectura y escritura en `storage.js`.