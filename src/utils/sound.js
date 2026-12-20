let audioCtx = null

function getContext() {
  if (typeof window === 'undefined') return null
  const AudioContextClass = window.AudioContext || window.webkitAudioContext
  if (!AudioContextClass) return null
  if (!audioCtx) {
    try {
      audioCtx = new AudioContextClass()
    } catch {
      return null
    }
  }
  return audioCtx
}

export function unlockAudio() {
  const ctx = getContext()
  if (ctx?.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
}

function tone(ctx, { freq, start = 0, duration = 0.08, gain = 0.03, type = 'sine', endFreq }) {
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  const t0 = ctx.currentTime + start
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration)
  amp.gain.setValueAtTime(0.0001, t0)
  amp.gain.exponentialRampToValueAtTime(gain, t0 + Math.min(0.018, duration / 3))
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration)
  osc.connect(amp)
  amp.connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + duration + 0.02)
  osc.onended = () => {
    try {
      amp.disconnect()
      osc.disconnect()
    } catch { /* nodos ya desconectados */ }
  }
}

const SOUNDS = {
  tap: (ctx) => {
    tone(ctx, { freq: 620, duration: 0.045, gain: 0.02 })
  },
  step: (ctx) => {
    tone(ctx, { freq: 520, duration: 0.055, gain: 0.025 })
    tone(ctx, { freq: 720, start: 0.055, duration: 0.075, gain: 0.022 })
  },
  add: (ctx) => {
    tone(ctx, { freq: 560, duration: 0.055, gain: 0.027 })
    tone(ctx, { freq: 780, start: 0.05, duration: 0.09, gain: 0.025 })
  },
  remove: (ctx) => {
    tone(ctx, { freq: 430, duration: 0.055, gain: 0.022 })
    tone(ctx, { freq: 300, start: 0.05, duration: 0.09, gain: 0.02 })
  },
  open: (ctx) => {
    tone(ctx, { freq: 440, duration: 0.06, gain: 0.022 })
    tone(ctx, { freq: 660, start: 0.055, duration: 0.08, gain: 0.02 })
  },
  close: (ctx) => {
    tone(ctx, { freq: 520, duration: 0.055, gain: 0.022 })
    tone(ctx, { freq: 360, start: 0.05, duration: 0.08, gain: 0.02 })
  },
  success: (ctx) => {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      tone(ctx, { freq, start: i * 0.07, duration: 0.17, gain: 0.03 })
    })
  },
  sale: (ctx) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      tone(ctx, { freq, start: i * 0.06, duration: 0.19, gain: 0.032 })
    })
    tone(ctx, { freq: 1318.5, start: 0.27, duration: 0.24, gain: 0.018 })
  },
  warning: (ctx) => {
    tone(ctx, { freq: 392, duration: 0.13, gain: 0.028, type: 'triangle' })
    tone(ctx, { freq: 330, start: 0.15, duration: 0.17, gain: 0.025, type: 'triangle' })
  },
  error: (ctx) => {
    tone(ctx, { freq: 247, duration: 0.12, gain: 0.03, type: 'triangle' })
    tone(ctx, { freq: 196, start: 0.12, duration: 0.17, gain: 0.026, type: 'triangle' })
  },
}

export function playSound(name = 'tap', enabled = true) {
  if (!enabled) return
  const ctx = getContext()
  if (!ctx) return
  const play = () => {
    const preset = SOUNDS[name] || SOUNDS.tap
    try {
      preset(ctx)
    } catch { /* audio no disponible */ }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().then(play).catch(() => {})
  } else {
    play()
  }
}
