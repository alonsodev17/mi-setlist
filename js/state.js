export function createInitialState() {
    return {
        playlists: [],
        selectedPlaylistId: null,
        sortByPlaylist: {},
        formMessage: "",
        confirmation: {
            type: null,
            playlistId: null,
            songId: null,
            message: ""
        },
        selection: {
            song: null,
            message: ""
        },
        search: {
            status: "idle",
            term: "",
            songs: [],
            message: "",
            retryAt: null
        },
        stats: {
            totalSongs: 0,
            topGenre: null,
            topArtist: null,
            message: "Aún no hay canciones guardadas."
        }
    };
}

export function addPlaylist(state, requestedName) {
    const name = requestedName.trim();

    if (!name) {
        return {
            state: {
                ...state,
                formMessage: "Escribe un nombre para la playlist."
            },
            createdName: null
        };
    }

    const baseName = name.replace(/\s+\(\d+\)$/, "");
    const matchingNames = state.playlists
        .map((playlist) => playlist.name)
        .filter((playlistName) => {
            return playlistName === baseName
                || /^.+ \(\d+\)$/.test(playlistName)
                    && playlistName.replace(/\s+\(\d+\)$/, "") === baseName;
        });

    let finalName = baseName;
    let duplicateNumber = 2;

    while (matchingNames.includes(finalName)) {
        finalName = `${baseName} (${duplicateNumber})`;
        duplicateNumber += 1;
    }

    const playlist = {
        id: crypto.randomUUID(),
        name: finalName,
        songs: []
    };

    const message = matchingNames.length > 0
        ? `Ya existía una playlist con ese nombre. Se creó como "${finalName}".`
        : "";

    return {
        state: {
            ...state,
            playlists: [...state.playlists, playlist],
            formMessage: message
        },
        createdName: finalName
    };
}

export function startSearch(state, term) {
    const searchTerm = term.trim();

    if (!searchTerm) {
        return {
            ...state,
            search: {
                status: "empty",
                term: "",
                songs: [],
                message: "Escribe un artista o título para buscar.",
                retryAt: null
            }
        };
    }

    if (state.search.retryAt && Date.now() < state.search.retryAt) {
        return state;
    }

    return {
        ...state,
        search: {
            status: "loading",
            term: searchTerm,
            songs: [],
            message: "",
            retryAt: null
        }
    };
}

export function finishSearch(state, result) {
    if (result.status === "success") {
        return {
            ...state,
            search: {
                ...state.search,
                status: "success",
                songs: result.songs,
                message: ""
            }
        };
    }

    if (result.status === "no-results") {
        return {
            ...state,
            search: {
                ...state.search,
                status: "no-results",
                songs: [],
                message: `No hay resultados para "${state.search.term}".`
            }
        };
    }

    if (result.status === "rate-limit") {
        return {
            ...state,
            search: {
                ...state.search,
                status: "rate-limit",
                songs: [],
                message: "Se alcanzó el límite de búsquedas. Espera un minuto antes de volver a intentarlo.",
                retryAt: Date.now() + 60_000
            }
        };
    }

    return {
        ...state,
        search: {
            ...state.search,
            status: "error",
            songs: [],
            message: "No se pudo completar la búsqueda. Verifica tu conexión e inténtalo nuevamente."
        }
    };
}

export function openSongSelection(state, song) {
    return {
        ...state,
        selection: {
            song,
            message: ""
        }
    };
}

export function closeSongSelection(state) {
    return {
        ...state,
        selection: {
            song: null,
            message: ""
        }
    };
}

export function addSongToPlaylist(state, songId, playlistId) {
    const song = state.selection.song
        || state.search.songs.find((item) => item.id === songId);

    if (!song) {
        return {
            ...state,
            selection: {
                ...state.selection,
                message: "No se pudo identificar la canción."
            }
        };
    }

    const playlist = state.playlists.find((item) => item.id === playlistId);

    if (!playlist) {
        return {
            ...state,
            selection: {
                ...state.selection,
                message: "Primero debes crear una playlist."
            }
        };
    }

    const alreadyAdded = playlist.songs.some((item) => item.id === song.id);

    if (alreadyAdded) {
        return {
            ...state,
            selection: {
                ...state.selection,
                message: `La canción ya está en "${playlist.name}".`
            }
        };
    }

    const updatedPlaylist = {
        ...playlist,
        songs: [
            ...playlist.songs,
            {
                ...song,
                addedAt: new Date()
            }
        ]
    };

    return {
        ...state,
        playlists: state.playlists.map((item) =>
            item.id === playlistId ? updatedPlaylist : item
        ),
        selection: {
            song: null,
            message: `Se agregó "${song.trackName}" a "${playlist.name}".`
        }
    };
}

export function selectPlaylist(state, playlistId) {
    const playlistExists = state.playlists.some(
        (playlist) => playlist.id === playlistId
    );

    if (!playlistExists) {
        return state;
    }

    return {
        ...state,
        selectedPlaylistId: playlistId
    };
}

export function synchronizeSelectedPlaylist(state) {
    if (state.playlists.length === 0) {
        return {
            ...state,
            selectedPlaylistId: null
        };
    }

    const selectedExists = state.playlists.some(
        (playlist) => playlist.id === state.selectedPlaylistId
    );

    if (selectedExists) {
        return state;
    }

    return {
        ...state,
        selectedPlaylistId: state.playlists[0].id
    };
}

export function formatDuration(milliseconds) {
    const totalSeconds = Math.max(
        0,
        Math.floor((milliseconds || 0) / 1000)
    );

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours} h ${minutes} min ${seconds} s`;
    }

    if (minutes > 0) {
        return `${minutes} min ${seconds} s`;
    }

    return `${seconds} s`;
}

export function requestRemoveSong(state, playlistId, songId) {
    return {
        ...state,
        confirmation: {
            type: "remove-song",
            playlistId,
            songId,
            message: ""
        }
    };
}

export function requestRemovePlaylist(state, playlistId) {
    return {
        ...state,
        confirmation: {
            type: "remove-playlist",
            playlistId,
            songId: null,
            message: ""
        }
    };
}

export function closeConfirmation(state) {
    return {
        ...state,
        confirmation: {
            type: null,
            playlistId: null,
            songId: null,
            message: ""
        }
    };
}

export function confirmRemove(state) {
    const confirmation = state.confirmation;

    if (confirmation.type === "remove-song") {
        const updatedPlaylists = state.playlists.map((playlist) => {
            if (playlist.id !== confirmation.playlistId) {
                return playlist;
            }

            return {
                ...playlist,
                songs: playlist.songs.filter(
                    (song) => song.id !== confirmation.songId
                )
            };
        });

        return closeConfirmation({
            ...state,
            playlists: updatedPlaylists
        });
    }

    if (confirmation.type === "remove-playlist") {
        const updatedPlaylists = state.playlists.filter(
            (playlist) => playlist.id !== confirmation.playlistId
        );

        let selectedPlaylistId = state.selectedPlaylistId;

        if (selectedPlaylistId === confirmation.playlistId) {
            selectedPlaylistId = updatedPlaylists.length > 0
                ? updatedPlaylists[updatedPlaylists.length - 1].id
                : null;
        }

        return closeConfirmation({
            ...state,
            playlists: updatedPlaylists,
            selectedPlaylistId
        });
    }

    return state;
}

export function calculateGeneralStats(state) {
    const allSongs = state.playlists.flatMap(
        (playlist) => playlist.songs
    );

    if (allSongs.length === 0) {
        return {
            totalSongs: 0,
            topGenre: null,
            topArtist: null,
            message: "Aún no hay canciones guardadas."
        };
    }

    const genreCounts = allSongs.reduce((counts, song) => {
        const genre = song.primaryGenreName;

        if (!genre) {
            return counts;
        }

        return {
            ...counts,
            [genre]: (counts[genre] || 0) + 1
        };
    }, {});

    const artistCounts = allSongs.reduce((counts, song) => {
        const artist = song.artistName;

        if (!artist) {
            return counts;
        }

        return {
            ...counts,
            [artist]: (counts[artist] || 0) + 1
        };
    }, {});

    const topGenre = Object.entries(genreCounts).sort(
        ([genreA, countA], [genreB, countB]) => {
            if (countB !== countA) {
                return countB - countA;
            }

            return genreA.localeCompare(genreB);
        }
    )[0]?.[0] || null;

    const topArtist = Object.entries(artistCounts).sort(
        ([artistA, countA], [artistB, countB]) => {
            if (countB !== countA) {
                return countB - countA;
            }

            return artistA.localeCompare(artistB);
        }
    )[0]?.[0] || null;

    return {
        totalSongs: allSongs.length,
        topGenre,
        topArtist,
        message: ""
    };
}

export function setPlaylistSort(state, playlistId, sortType) {
    const validSortTypes = [
        "most-recent",
        "oldest",
        "alphabetical"
    ];

    if (!validSortTypes.includes(sortType)) {
        return state;
    }

    return {
        ...state,
        sortByPlaylist: {
            ...state.sortByPlaylist,
            [playlistId]: sortType
        }
    };
}

export function getPlaylistSort(state, playlistId) {
    return state.sortByPlaylist[playlistId] || "most-recent";
}

export function getSortedSongs(state, playlist) {
    if (!playlist) {
        return [];
    }

    const sortType = getPlaylistSort(state, playlist.id);
    const songs = [...playlist.songs];

    if (sortType === "oldest") {
        return songs.sort((songA, songB) => {
            return (songA.addedAt || 0) - (songB.addedAt || 0);
        });
    }

    if (sortType === "alphabetical") {
        return songs.sort((songA, songB) => {
            const titleComparison = (songA.trackName || "")
                .localeCompare(songB.trackName || "");

            if (titleComparison !== 0) {
                return titleComparison;
            }

            return (songA.artistName || "")
                .localeCompare(songB.artistName || "");
        });
    }

    return songs.sort((songA, songB) => {
        return (songB.addedAt || 0) - (songA.addedAt || 0);
    });
}