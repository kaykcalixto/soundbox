export function getPlayerShortcut(event) {
  const target = event.target
  if (target?.matches?.('input, textarea, select, button, [contenteditable="true"]')) return null
  if (event.code === 'Space') return 'toggle'
  if (event.key === 'ArrowLeft') return 'seek-backward'
  if (event.key === 'ArrowRight') return 'seek-forward'
  if (event.key === 'ArrowUp') return 'volume-up'
  if (event.key === 'ArrowDown') return 'volume-down'
  return null
}
