export function normalizeTrack(track = {}) {
  return {
    ...track,
    genre: track.genre ?? null,
    cover_seed: track.cover_seed ?? null,
    generated_cover: track.generated_cover ?? null,
    is_favorite: track.is_favorite == null ? false : Boolean(track.is_favorite),
  }
}

export function normalizePlaylist(playlist = {}) {
  return {
    ...playlist,
    slug: playlist.slug ?? null,
    visibility: playlist.visibility || 'private',
    public_url: playlist.public_url ?? null,
    owner: playlist.owner ?? null,
    tracks: Array.isArray(playlist.tracks) ? playlist.tracks.map(normalizeTrack) : [],
  }
}

export function normalizePaginated(payload, normalizer) {
  return {
    ...payload,
    data: Array.isArray(payload?.data) ? payload.data.map(normalizer) : [],
  }
}
