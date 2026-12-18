# Historias de usuario: Mi Setlist (MVP)

## HU-1: Buscar canciones y ver el estado de la búsqueda

> *"Como amante de la música, quiero buscar canciones por artista o título y ver qué está pasando mientras busco, para encontrar rápidamente lo que quiero escuchar sin quedarme con dudas sobre si la búsqueda funcionó."*

**Criterios de aceptación:**
- Veo un campo de búsqueda donde escribo un artista o un título y lanzo la búsqueda.
- Mientras se esperan los resultados, veo un indicador claro de que la búsqueda está cargando.
- Cuando hay resultados, veo una lista de canciones con carátula, título y artista.
- Si no se encuentra nada, veo un mensaje que dice que no hay resultados para mi búsqueda.
- Si la búsqueda falla, veo un mensaje de error comprensible en lugar de una pantalla vacía.

---

## HU-2: Crear playlists personalizadas

> *"Como usuario, quiero crear una playlist con el nombre que yo elija, para organizar mis canciones en colecciones propias."*

**Criterios de aceptación:**
- Veo un formulario donde puedo escribir el nombre de una nueva playlist.
- Al confirmar, la nueva playlist aparece de inmediato en mi lista de playlists.
- Si intento crear una playlist sin nombre, veo un aviso y no se crea ninguna.
- Puedo crear varias playlists y todas se ven en la lista al mismo tiempo.

---

## HU-3: Agregar canciones desde los resultados a una playlist

> *"Como usuario, quiero agregar una canción de los resultados a la playlist que yo seleccione, para armar mi setlist con lo que encuentro."*

**Criterios de aceptación:**
- Cada canción de los resultados tiene una opción visible para agregarla a una playlist.
- Puedo elegir a cuál de mis playlists existentes se agrega la canción.
- Tras agregarla, veo la canción reflejada en la playlist elegida.
- Si no tengo ninguna playlist creada, la pantalla me indica que primero debo crear una.

---

## HU-4: Ver el contenido y la duración total de cada playlist

> *"Como usuario, quiero ver las canciones de cada playlist con sus datos y el tiempo total que dura, para saber qué contiene y cuánto durará mi setlist."*

**Criterios de aceptación:**
- Al seleccionar una playlist, veo sus canciones con carátula, título, artista y duración.
- La duración de cada canción se muestra en formato legible (por ejemplo, minutos y segundos).
- Veo la duración total de la playlist en un formato legible (por ejemplo, horas y minutos).
- Cuando agrego una canción, la duración total se actualiza en pantalla.
- Si la playlist está vacía, veo un mensaje que lo indica y una duración total de cero.

---

## HU-5: Quitar canciones y eliminar playlists con confirmación

> *"Como usuario, quiero quitar canciones de una playlist o eliminar una playlist completa confirmando antes mi decisión, para mantener mis listas ordenadas sin borrar nada por accidente."*

**Criterios de aceptación:**
- Cada canción de una playlist tiene una opción visible para quitarla.
- Cada playlist tiene una opción visible para eliminarla.
- Al elegir cualquiera de las dos acciones, aparece una ventana de confirmación que indica qué se va a borrar.
- Si confirmo, el elemento desaparece de la pantalla.
- Si cancelo, la ventana se cierra y todo permanece igual.

---

## HU-6: Ver estadísticas generales de mis playlists

> *"Como usuario, quiero ver un resumen con el total de canciones, el género más frecuente y el artista más frecuente, para conocer mis gustos musicales de un vistazo."*

**Criterios de aceptación:**
- Veo una sección de estadísticas con el total de canciones guardadas en todas mis playlists.
- Veo el género que más se repite en mis canciones.
- Veo el artista que más se repite en mis canciones.
- Cuando agrego o quito canciones, los valores cambian en pantalla.
- Si no tengo canciones guardadas, veo un mensaje o valores vacíos en lugar de datos incorrectos.

---

## HU-7: Ordenar las canciones de una playlist

> *"Como usuario, quiero ordenar las canciones de una playlist por más recientes, más antiguas o alfabéticamente, para encontrar y revisar mis canciones en el orden que me convenga."*

**Criterios de aceptación:**
- Veo un selector con tres opciones: más recientes, más antiguas y alfabéticamente.
- Al elegir "más recientes", las últimas canciones agregadas aparecen primero.
- Al elegir "más antiguas", las primeras canciones agregadas aparecen primero.
- Al elegir "alfabéticamente", las canciones se muestran ordenadas de la A a la Z por título.
- El orden elegido se ve reflejado de inmediato en la lista.

---

## HU-8: Conservar mis playlists al recargar y resistir información dañada

> *"Como usuario, quiero que mis playlists sigan ahí cuando recargo o vuelvo a abrir la página, para no perder el trabajo que ya hice."*

**Criterios de aceptación:**
- Después de recargar la página, veo todas mis playlists con sus canciones tal como las dejé.
- Los cambios que hago (crear, agregar, quitar, eliminar) siguen visibles tras recargar.
- Si mi información guardada estuviera dañada o ilegible, la aplicación abre con normalidad, sin pantalla en blanco ni errores visibles.
- En ese caso, empiezo con una lista de playlists vacía y puedo seguir usando la aplicación.

---

## Cobertura de las 10 funcionalidades

| Historia | Funcionalidades cubiertas |
| :--- | :--- |
| **HU-1** | 1 y 2 |
| **HU-2** | 3 |
| **HU-3** | 4 |
| **HU-4** | 5 y 7 |
| **HU-5** | 6 |
| **HU-6** | 8 |
| **HU-7** | 9 |
| **HU-8** | 10 |

> **Supuesto:** interpreté "más recientes / más antiguas" según el momento en que la canción se agregó a la playlist, y el ordenamiento como aplicable a las canciones dentro de una playlist. Si lo pensabas distinto, ajusto HU-7.