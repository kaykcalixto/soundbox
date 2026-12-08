import assert from 'node:assert/strict'
import test from 'node:test'
import { clamp, getNextIndex, getPlayableQueue, isPlayableTrack, shuffleTracks } from './playerLogic.js'
import { getPlayerShortcut } from './playerAccessibility.js'
import { generateRetroCover } from './retroCover.js'
import { normalizePaginated, normalizePlaylist } from '../dataNormalizers.js'

test('clamps seek and volume values to their valid ranges', () => {
  assert.equal(clamp(-4, 0, 10), 0)
  assert.equal(clamp(14, 0, 10), 10)
  assert.equal(clamp('0.5', 0, 1), 0.5)
})

test('stops at the end unless context repeat is active', () => {
  assert.equal(getNextIndex(3, 2, 'off'), -1)
  assert.equal(getNextIndex(3, 2, 'context'), 0)
})

test('shuffle keeps the current track first and does not duplicate it', () => {
  const tracks = [{ id: 1 }, { id: 2 }, { id: 3 }]
  const shuffled = shuffleTracks(tracks, tracks[1])
  assert.equal(shuffled[0].id, 2)
  assert.deepEqual(shuffled.map(track => track.id).sort(), [1, 2, 3])
})

test('keyboard shortcuts control the player without hijacking form controls', () => {
  const body = { target: { matches: () => false }, code: 'Space', key: ' ' }
  assert.equal(getPlayerShortcut(body), 'toggle')
  assert.equal(getPlayerShortcut({ target: body.target, key: 'ArrowLeft' }), 'seek-backward')
  assert.equal(getPlayerShortcut({ target: body.target, key: 'ArrowUp' }), 'volume-up')
  assert.equal(getPlayerShortcut({ target: { matches: selector => selector.includes('input') }, code: 'Space' }), null)
  assert.equal(getPlayerShortcut({ target: { matches: selector => selector.includes('button') }, key: 'ArrowRight' }), null)
})

test('filters invalid persisted tracks before playback', () => {
  const valid = { id: 1, audio_url: 'https://example.test/song.mp3' }
  assert.equal(isPlayableTrack(valid), true)
  assert.equal(isPlayableTrack({ id: 2 }), false)
  assert.deepEqual(getPlayableQueue([valid, { id: 3, audio_url: '' }, null]), [valid])
  assert.deepEqual(getPlayableQueue('invalid-storage-value'), [])
})

test('retro covers are deterministic without requiring network access', () => {
  const first = generateRetroCover('same-track-seed')
  const second = generateRetroCover('same-track-seed')
  assert.equal(first, second)
  assert.match(first, /^data:image\/svg\+xml,/)
})

test('normalizes complete, public and paginated V2 payloads', () => {
  const playlist = normalizePlaylist({ slug: 'abc', visibility: 'public', tracks: [{ id: 1, genre: 'jazz' }] })
  assert.equal(playlist.public_url, null)
  assert.equal(playlist.tracks[0].genre, 'jazz')
  assert.equal(playlist.tracks[0].is_favorite, false)
  assert.equal(normalizePaginated({ data: [{ id: 1 }] }, item => item.id).data[0], 1)
})
