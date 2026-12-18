import {
    createInitialState,
    addPlaylist,
    startSearch,
    finishSearch,
    openSongSelection,
    closeSongSelection,
    addSongToPlaylist,
    selectPlaylist,
    synchronizeSelectedPlaylist,
    requestRemoveSong,
    requestRemovePlaylist,
    closeConfirmation,
    confirmRemove,
    setPlaylistSort
} from "./state.js";
import { searchSongs } from "./api.js";
import { render } from "./ui.js";
import { loadState, saveState } from "./storage.js";

const savedState = loadState();

let state = savedState
    ? {
        ...createInitialState(),
        ...savedState
    }
    : createInitialState();

state = synchronizeSelectedPlaylist(state);
let latestSearchRequestId = 0;

function renderApp() {
    render(state);
    saveState(state);

    if (state.selection.song) {
        const dialog = document.querySelector("#song-modal");

        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }

    if (state.confirmation.type) {
        const dialog = document.querySelector("#confirmation-modal");

        if (dialog && !dialog.open) {
            dialog.showModal();
        }
    }
}

async function handleSearchSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const term = String(formData.get("searchTerm") ?? "");
    const nextState = startSearch(state, term);

    if (nextState === state) {
        return;
    }

    const requestId = ++latestSearchRequestId;
    const searchTerm = nextState.search.term;

    state = nextState;
    renderApp();

    const result = await searchSongs(searchTerm);

    if (requestId !== latestSearchRequestId) {
        return;
    }

    state = finishSearch(state, result);
    renderApp();
}

function handlePlaylistSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const requestedName = formData.get("playlistName");
    const result = addPlaylist(state, String(requestedName ?? ""));

    state = synchronizeSelectedPlaylist(result.state);
    renderApp();

    if (result.createdName) {
        document.querySelector("#playlist-name")?.focus();
    }
}

function handleSubmit(event) {
    if (event.target.id === "search-form") {
        handleSearchSubmit(event);
        return;
    }

    if (event.target.id === "playlist-form") {
        handlePlaylistSubmit(event);
        return;
    }

    if (event.target.id === "add-song-form") {
        event.preventDefault();

        const formData = new FormData(event.target);
        const playlistId = String(formData.get("playlistId") ?? "");
        const songId = state.selection.song?.id ?? "";

        state = synchronizeSelectedPlaylist(
            addSongToPlaylist(state, songId, playlistId)
        );

        renderApp();
        return;
    }

    if (event.target.id === "confirmation-form") {
        event.preventDefault();

        state = confirmRemove(state);
        renderApp();
    }
}

function handleAppClick(event) {
    const openButton = event.target.closest(".open-song-modal");

    if (openButton) {
        const song = state.search.songs.find(
            (item) => item.id === openButton.dataset.songId
        );

        if (song) {
            state = openSongSelection(state, song);
            renderApp();
        }

        return;
    }

    const playlistButton = event.target.closest(".select-playlist");

    if (playlistButton) {
        state = selectPlaylist(
            state,
            playlistButton.dataset.playlistId
        );

        renderApp();
        return;
    }

    const removeSongButton = event.target.closest(".remove-song");

    if (removeSongButton) {
        state = requestRemoveSong(
            state,
            state.selectedPlaylistId,
            removeSongButton.dataset.songId
        );

        renderApp();
        return;
    }

    const removePlaylistButton = event.target.closest(".remove-playlist");

    if (removePlaylistButton) {
        state = requestRemovePlaylist(
            state,
            removePlaylistButton.dataset.playlistId
        );

        renderApp();
        return;
    }

    if (event.target.id === "cancel-remove") {
        state = closeConfirmation(state);
        renderApp();
        return;
    }

    if (event.target.id === "close-song-modal") {
        state = closeSongSelection(state);
        renderApp();
        return;
    }

    if (event.target.id === "go-to-playlist-form") {
        state = closeSongSelection(state);
        renderApp();
        document.querySelector("#playlist-name")?.focus();
    }
}

function handleAppChange(event) {
    if (event.target.id !== "playlist-sort") {
        return;
    }

    if (!state.selectedPlaylistId) {
        return;
    }

    state = setPlaylistSort(
        state,
        state.selectedPlaylistId,
        event.target.value
    );

    renderApp();
}

renderApp();

document
    .querySelector("#app")
    .addEventListener("submit", handleSubmit);

document
    .querySelector("#app")
    .addEventListener("click", handleAppClick);

document
    .querySelector("#app")
    .addEventListener("change", handleAppChange);