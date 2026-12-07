let audioContext = null
let lastPlayed = 0
let pending = false

function getAudioContext() {
  if (typeof window === 'undefined') return null

  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null

  if (!audioContext) audioContext = new AudioContextClass()
  return audioContext
}

function playClick(context) {
  const now = performance.now()
  if (now - lastPlayed < 120) return
  lastPlayed = now

  const start = context.currentTime
  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = 'triangle'
  oscillator.frequency.setValueAtTime(1280, start)
  oscillator.frequency.exponentialRampToValueAtTime(760, start + 0.035)

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.055)

  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + 0.06)

  oscillator.onended = () => {
    oscillator.disconnect()
    gain.disconnect()
  }
}

export function armAchievementSound() {
  if (typeof window === 'undefined') return () => {}

  const enable = () => {
    const context = getAudioContext()
    if (!context) return

    context
      .resume()
      .then(() => {
        if (pending) {
          pending = false
          playClick(context)
        }
      })
      .catch(() => {})
  }

  window.addEventListener('pointerdown', enable, { once: true, passive: true })
  window.addEventListener('keydown', enable, { once: true })

  return () => {
    window.removeEventListener('pointerdown', enable)
    window.removeEventListener('keydown', enable)
  }
}

export function playAchievementSound() {
  const context = getAudioContext()
  if (!context) return

  if (context.state === 'running') {
    playClick(context)
    return
  }

  pending = true
  context
    .resume()
    .then(() => {
      if (pending && context.state === 'running') {
        pending = false
        playClick(context)
      }
    })
    .catch(() => {})
}
