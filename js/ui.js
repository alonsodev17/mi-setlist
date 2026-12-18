import {
    calculateGeneralStats,
    formatDuration,
    getPlaylistSort,
    getSortedSongs
} from "./state.js";

function escapeHTML(value) {
    const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    };

    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        return entities[character];
    });
}

function safeImageURL(value) {
    try {
        const url = new URL(String(value ?? ""));

        if (url.protocol !== "https:") {
            return "";
        }

        return escapeHTML(url.href);
    } catch {
        return "";
    }
}

export function render(state) {
    const app = document.querySelector("#app");
    const search = state.search;

    const searchStatus = search.status === "loading"
        ? `<p role="status">Buscando canciones...</p>`
        : "";

    const searchMessage = search.message
        ? `<p role="status">${escapeHTML(search.message)}</p>`
        : "";

    const selectionMessage =
        state.selection.song === null && state.selection.message
            ? `<p role="status">${escapeHTML(state.selection.message)}</p>`
            : "";

    const selectedPlaylist = state.playlists.find(
        (playlist) => playlist.id === state.selectedPlaylistId
    );

    const totalMilliseconds = selectedPlaylist
        ? selectedPlaylist.songs.reduce(
            (total, song) => total + (song.trackTimeMillis || 0),
            0
        )
        : 0;

    const selectedPlaylistSort = selectedPlaylist
        ? getPlaylistSort(state, selectedPlaylist.id)
        : "most-recent";

    const sortedSongs = getSortedSongs(state, selectedPlaylist);

    const searchResults = search.status === "success"
        ? `
            <div class="search-results">
                ${search.songs.map((song) => `
                    <article class="song-card">
                        <img
                            src="${safeImageURL(song.artworkUrl100)}"
                            alt="Carátula de ${escapeHTML(song.trackName)}"
                            width="100"
                            height="100"
                        >

                        <div>
                           <h3>${escapeHTML(song.trackName)}</h3>
                            <p>${escapeHTML(song.artistName)}</p>
                            <p>${escapeHTML(song.primaryGenreName || "Género no disponible")}</p>


                         <button
                             type="button"
                            class="open-song-modal"
                             data-song-id="${escapeHTML(song.id)}"
                        >
                                Agregar a playlist
                            </button>
                        </div>
                    </article>
                `).join("")}
            </div>
        `
        : "";

    const generalStats = calculateGeneralStats(state);

    const statsSection = `
        <aside class="general-stats" aria-labelledby="stats-title">
            <h2 id="stats-title">Estadísticas generales</h2>

            ${
                generalStats.message
                    ? `<p role="status">${escapeHTML(generalStats.message)}</p>`
                    : `
                        <dl>
                            <div>
                                <dt>Total de canciones</dt>
                                <dd>${escapeHTML(generalStats.totalSongs)}</dd>
                            </div>

                            <div>
                                <dt>Género más frecuente</dt>
                                <dd>${escapeHTML(generalStats.topGenre || "Sin datos")}</dd>
                            </div>

                            <div>
                                <dt>Artista más frecuente</dt>
                                <dd>${escapeHTML(generalStats.topArtist || "Sin datos")}</dd>
                            </div>
                        </dl>
                    `
            }
        </aside>
    `;

    app.innerHTML = `
        ${selectionMessage}

        <div class="app-layout">
            ${statsSection}

            <main class="main-content">
                <section aria-labelledby="search-title">
                    <h2 id="search-title">Buscar canciones</h2>

                    <form id="search-form">
                        <label for="search-term">Artista o título</label>
                        <input
                            id="search-term"
                            name="searchTerm"
                            type="search"
                            value="${escapeHTML(search.term)}"
                            placeholder="Ej. The Beatles"
                            autocomplete="off"
                        >
                        <button type="submit">Buscar</button>
                    </form>

                    ${searchStatus}
                    ${searchMessage}
                    ${searchResults}
                </section>

                <section aria-labelledby="new-playlist-title">
                    <h2 id="new-playlist-title">Nueva playlist</h2>

                    <form id="playlist-form">
                        <label for="playlist-name">Nombre</label>
                        <input
                            id="playlist-name"
                            name="playlistName"
                            type="text"
                            placeholder="Ej. Música favorita"
                            autocomplete="off"
                        >
                        <button type="submit">Crear playlist</button>
                    </form>

                    <p id="form-message" role="status">${escapeHTML(state.formMessage)}</p>
                </section>

                <section aria-labelledby="playlists-title">
                    <h2 id="playlists-title">Mis playlists</h2>

                    ${
                        state.playlists.length === 0
                            ? "<p>Aún no tienes playlists.</p>"
                            : `
                                <div class="playlist-layout">
                                    <div class="playlist-selector">
                                        ${state.playlists.map((playlist) => `
                                            <div class="playlist-selector-item">
                                                <button
                                                    type="button"
                                                    class="select-playlist ${
                                                        playlist.id === state.selectedPlaylistId
                                                            ? "active"
                                                            : ""
                                                    }"
                                                   data-playlist-id="${escapeHTML(playlist.id)}"
                                                >
                                                    ${escapeHTML(playlist.name)}
                                                </button>

                                                <button
                                                    type="button"
                                                    class="remove-playlist"
                                                    data-playlist-id="${escapeHTML(playlist.id)}"
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        `).join("")}
                                    </div>

                                    ${
                                        selectedPlaylist
                                            ? `
                                                <div class="playlist-detail">
                                                    <h3>${escapeHTML(selectedPlaylist.name)}</h3>

                                                    <p>
                                                        Duración total:
                                                        ${formatDuration(totalMilliseconds)}
                                                    </p>

                                                    <label for="playlist-sort">Ordenar canciones</label>
                                                    <select id="playlist-sort" name="playlistSort">
                                                        <option
                                                            value="most-recent"
                                                            ${selectedPlaylistSort === "most-recent" ? "selected" : ""}
                                                        >
                                                            Más recientes
                                                        </option>
                                                        <option
                                                            value="oldest"
                                                            ${selectedPlaylistSort === "oldest" ? "selected" : ""}
                                                        >
                                                            Más antiguas
                                                        </option>
                                                        <option
                                                            value="alphabetical"
                                                            ${selectedPlaylistSort === "alphabetical" ? "selected" : ""}
                                                        >
                                                            Alfabéticamente
                                                        </option>
                                                    </select>

                                                    ${
                                                        selectedPlaylist.songs.length === 0
                                                            ? `
                                                                <p>Esta playlist está vacía.</p>
                                                                <p>Duración total: 0 s</p>
                                                            `
                                                            : `
                                                                <div class="playlist-songs">
                                                                    ${sortedSongs.map((song) => `
                                                                        <article class="playlist-song">
                                                                            <img
                                                                                src="${safeImageURL(song.artworkUrl100)}"
                                                                                alt="Carátula de ${escapeHTML(song.trackName)}"
                                                                                width="72"
                                                                                height="72"
                                                                            >

                                                                            <div>
                                                                                <h4>${escapeHTML(song.trackName)}</h4>
                                                                                <p>${escapeHTML(song.artistName)}</p>
                                                                                <p>
                                                                                    Duración:
                                                                                    ${formatDuration(song.trackTimeMillis)}
                                                                                </p>
                                                                            </div>

                                                                            <button
                                                                                type="button"
                                                                                class="remove-song"
                                                                                data-song-id="${escapeHTML(song.id)}"
                                                                            >
                                                                                Quitar
                                                                            </button>
                                                                        </article>
                                                                    `).join("")}
                                                                </div>
                                                            `
                                                    }
                                                </div>
                                            `
                                            : "<p>Selecciona una playlist.</p>"
                                    }
                                </div>
                            `
                    }
                </section>

            </main>
        </div>

        ${
            state.confirmation.type
                ? `
                    <dialog class="confirmation-modal" id="confirmation-modal">
                        <form id="confirmation-form">
                            <h2>Confirmar eliminación</h2>

                            ${
                                state.confirmation.type === "remove-song"
                                    ? "<p>¿Quieres quitar esta canción de la playlist?</p>"
                                    : "<p>¿Quieres eliminar esta playlist y todas sus canciones?</p>"
                            }

                            <button type="submit" id="confirm-remove">
                                Confirmar
                            </button>

                            <button type="button" id="cancel-remove">
                                Cancelar
                            </button>
                        </form>
                    </dialog>
                `
                : ""
        }

        ${
            state.selection.song
                ? `
                    <dialog class="song-modal" id="song-modal">
                        <form id="add-song-form">
                            <h2>Agregar canción</h2>

                            <p>
                                <strong>${escapeHTML(state.selection.song.trackName)}</strong>
                                — ${escapeHTML(state.selection.song.artistName)}
                            </p>

                            ${
                                state.playlists.length === 0
                                    ? `
                                        <p>Primero debes crear una playlist.</p>
                                        <button
                                            type="button"
                                            id="go-to-playlist-form"
                                        >
                                            Crear playlist
                                        </button>
                                    `
                                    : `
                                        <label for="playlist-select">Playlist</label>
                                        <select
                                            id="playlist-select"
                                            name="playlistId"
                                        >
                                            ${state.playlists.map((playlist) => `
                                                <option value="${escapeHTML(playlist.id)}">
                                                    ${escapeHTML(playlist.name)}
                                                </option>
                                            `).join("")}
                                        </select>

                                        <button type="submit">Confirmar</button>
                                    `
                            }

                            <button type="button" id="close-song-modal">
                                Cancelar
                            </button>

                            ${
                                state.selection.message
                                    ? `<p role="status">${escapeHTML(state.selection.message)}</p>`
                                    : ""
                            }
                        </form>
                    </dialog>
                `
                : ""
        }
    `;
}