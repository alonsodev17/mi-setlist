const SEARCH_URL = "https://itunes.apple.com/search";

export async function searchSongs(searchTerm) {
    const term = searchTerm.trim();

    if (!term) {
        return {
            status: "empty",
            songs: []
        };
    }

    const parameters = new URLSearchParams({
        term,
        entity: "song",
        limit: "10"
    });

    try {
        const response = await fetch(`${SEARCH_URL}?${parameters}`);

        if (response.status === 403) {
            return {
                status: "rate-limit",
                songs: []
            };
        }

        if (!response.ok) {
            return {
                status: "error",
                songs: []
            };
        }

        const data = await response.json();

        const songs = data.results.map((result) => ({
            id: String(result.trackId),
            trackName: result.trackName,
            artistName: result.artistName,
            artworkUrl100: result.artworkUrl100,
            trackTimeMillis: result.trackTimeMillis,
            primaryGenreName: result.primaryGenreName
        }));

        return {
            status: songs.length > 0 ? "success" : "no-results",
            songs
        };
    } catch (error) {
        return {
            status: "error",
            songs: []
        };
    }
}