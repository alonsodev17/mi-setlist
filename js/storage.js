const STORAGE_KEY = "mi-setlist-state";

function clearSavedState() {
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // El almacenamiento puede estar bloqueado; la limpieza es opcional.
    }
}

function rehydrateAddedAt(value) {
    if (typeof value !== "number" && typeof value !== "string") {
        return new Date(0);
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? new Date(0)
        : date;
}

export function loadState() {
    try {
        const savedState = localStorage.getItem(STORAGE_KEY);

        if (!savedState) {
            return null;
        }

        const parsedState = JSON.parse(savedState);

        if (!parsedState || !Array.isArray(parsedState.playlists)) {
            clearSavedState();
            return null;
        }

        const playlists = parsedState.playlists
            .filter((playlist) => {
                return playlist
                    && typeof playlist.id === "string"
                    && typeof playlist.name === "string"
                    && Array.isArray(playlist.songs);
            })
            .map((playlist) => ({
                ...playlist,
                songs: playlist.songs
                    .filter((song) => {
                        return song && typeof song.id === "string";
                    })
                    .map((song) => ({
                        ...song,
                        addedAt: rehydrateAddedAt(song.addedAt),
                        trackTimeMillis: typeof song.trackTimeMillis === "number"
                            ? song.trackTimeMillis
                            : 0
                    }))
            }));

        return {
            playlists,
            selectedPlaylistId:
                typeof parsedState.selectedPlaylistId === "string"
                    ? parsedState.selectedPlaylistId
                    : null,
            sortByPlaylist:
                parsedState.sortByPlaylist
                && typeof parsedState.sortByPlaylist === "object"
                    ? parsedState.sortByPlaylist
                    : {}
        };
    } catch {
        clearSavedState();
        return null;
    }
}

export function saveState(state) {
    try {
        const persistentState = {
            playlists: state.playlists,
            selectedPlaylistId: state.selectedPlaylistId,
            sortByPlaylist: state.sortByPlaylist
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(persistentState)
        );

        return true;
    } catch (error) {
        return false;
    }
}