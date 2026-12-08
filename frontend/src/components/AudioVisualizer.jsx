import { useEffect, useRef, useState } from 'react'

const connections = new WeakMap()

function fallbackBars() {
  return <div className="visualizer-fallback" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} style={{ height: `${22 + (index % 4) * 12}%` }} />)}</div>
}

export default function AudioVisualizer({ audioRef, isPlaying }) {
  const canvasRef = useRef(null)
  const [supported, setSupported] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    const audio = audioRef?.current
    const AudioContextConstructor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    if (!canvas || !audio || !AudioContextConstructor) { setSupported(false); return undefined }
    const context = connections.get(audio)?.context || new AudioContextConstructor()
    let connection = connections.get(audio)
    try {
      if (!connection) {
        const source = context.createMediaElementSource(audio)
        const analyser = context.createAnalyser()
        analyser.fftSize = 128
        source.connect(analyser)
        analyser.connect(context.destination)
        connection = { context, analyser }
        connections.set(audio, connection)
      }
    } catch { setSupported(false); return undefined }

    const analyser = connection.analyser
    const data = new Uint8Array(analyser.frequencyBinCount)
    const drawingContext = canvas.getContext?.('2d')
    if (!drawingContext) { setSupported(false); return undefined }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const resize = () => { const ratio = window.devicePixelRatio || 1; const width = canvas.clientWidth || 240; const height = canvas.clientHeight || 64; canvas.width = width * ratio; canvas.height = height * ratio; drawingContext.setTransform(ratio, 0, 0, ratio, 0, 0) }
    const draw = () => {
      resize(); analyser.getByteFrequencyData(data); const width = canvas.clientWidth || 240; const height = canvas.clientHeight || 64
      drawingContext.clearRect(0, 0, width, height); const barWidth = width / data.length
      data.forEach((value, index) => { const barHeight = Math.max(3, (value / 255) * height); drawingContext.fillStyle = `hsl(${95 + index * 5} 78% ${45 + value / 8}%)`; drawingContext.fillRect(index * barWidth, height - barHeight, Math.max(1, barWidth - 2), barHeight) })
      if (!reduced && !document.hidden && isPlaying) frame = requestAnimationFrame(draw)
    }
    const resume = () => { if (context.state === 'suspended') context.resume().catch(() => {}) }
    const visibility = () => { if (document.hidden) cancelAnimationFrame(frame); else if (!reduced && isPlaying) { resume(); frame = requestAnimationFrame(draw) } }
    audio.addEventListener('play', resume); document.addEventListener('visibilitychange', visibility); resize(); if (isPlaying) resume(); draw()
    if (isPlaying && !reduced) frame = requestAnimationFrame(draw)
    return () => { audio.removeEventListener('play', resume); document.removeEventListener('visibilitychange', visibility); cancelAnimationFrame(frame); connection.context.suspend().catch(() => {}) }
  }, [audioRef, isPlaying])

  return <div className="audio-visualizer" aria-label="Visualizador de áudio" role="img">{supported ? <canvas ref={canvasRef} aria-hidden="true" /> : fallbackBars()}<span className="sr-only">Visualizador decorativo da reprodução</span></div>
}
