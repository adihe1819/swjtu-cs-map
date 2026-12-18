// Synthesized WebAudio sound effects for CS FPS mode (zero external asset dependencies).

export function createAudio() {
  let ctx = null
  let noiseBuf = null

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return ctx
    }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!AC) return null
    try {
      ctx = new AC()
      const len = Math.floor(ctx.sampleRate * 0.4)
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
      return ctx
    } catch {
      return null
    }
  }

  function noiseBurst({ duration = 0.08, freq = 1400, type = 'bandpass', q = 1.2, gain = 0.25, delay = 0 }) {
    const c = ensure()
    if (!c || !noiseBuf) return
    const t = c.currentTime + delay
    const src = c.createBufferSource()
    src.buffer = noiseBuf
    const filter = c.createBiquadFilter()
    filter.type = type
    filter.frequency.setValueAtTime(freq, t)
    filter.Q.setValueAtTime(q, t)
    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.connect(filter).connect(env).connect(c.destination)
    src.start(t)
    src.stop(t + duration + 0.01)
  }

  function tone({ freqStart = 200, freqEnd = 60, duration = 0.08, type = 'sine', gain = 0.22, delay = 0 }) {
    const c = ensure()
    if (!c) return
    const t = c.currentTime + delay
    const osc = c.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(freqStart, t)
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration)
    }
    const env = c.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, gain), t + 0.003)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(env).connect(c.destination)
    osc.start(t)
    osc.stop(t + duration + 0.01)
  }

  function playShot(weaponId) {
    if (weaponId === 'ak47') {
      noiseBurst({ duration: 0.14, freq: 1150, type: 'bandpass', q: 0.8, gain: 0.36 })
      noiseBurst({ duration: 0.06, freq: 3200, type: 'highpass', q: 0.7, gain: 0.18 })
      tone({ freqStart: 165, freqEnd: 46, duration: 0.1, type: 'triangle', gain: 0.32 })
    } else if (weaponId === 'usps') {
      noiseBurst({ duration: 0.075, freq: 2400, type: 'highpass', q: 0.9, gain: 0.2 })
      tone({ freqStart: 320, freqEnd: 110, duration: 0.055, type: 'sine', gain: 0.15 })
    } else {
      noiseBurst({ duration: 0.09, freq: 1800, type: 'bandpass', q: 1.5, gain: 0.14 })
    }
  }

  function playDryFire() {
    tone({ freqStart: 1200, freqEnd: 650, duration: 0.03, type: 'square', gain: 0.09 })
  }

  function playReload() {
    tone({ freqStart: 420, freqEnd: 260, duration: 0.06, type: 'triangle', gain: 0.12, delay: 0.04 })
    tone({ freqStart: 340, freqEnd: 560, duration: 0.07, type: 'triangle', gain: 0.14, delay: 0.55 })
    noiseBurst({ duration: 0.05, freq: 2200, type: 'bandpass', q: 2.2, gain: 0.14, delay: 1.05 })
    tone({ freqStart: 780, freqEnd: 460, duration: 0.05, type: 'square', gain: 0.08, delay: 1.12 })
  }

  function playHit(headshot) {
    if (headshot) {
      tone({ freqStart: 2250, freqEnd: 1680, duration: 0.11, type: 'sine', gain: 0.24 })
      tone({ freqStart: 3400, freqEnd: 2700, duration: 0.09, type: 'triangle', gain: 0.15, delay: 0.015 })
      noiseBurst({ duration: 0.04, freq: 4200, type: 'highpass', q: 1, gain: 0.12 })
    } else {
      tone({ freqStart: 240, freqEnd: 95, duration: 0.05, type: 'sine', gain: 0.15 })
      noiseBurst({ duration: 0.035, freq: 950, type: 'lowpass', q: 1, gain: 0.12 })
    }
  }

  function playKill() {
    tone({ freqStart: 660, freqEnd: 880, duration: 0.07, type: 'sine', gain: 0.12, delay: 0.03 })
    tone({ freqStart: 990, freqEnd: 1320, duration: 0.08, type: 'sine', gain: 0.1, delay: 0.08 })
  }

  function playFootstep(crouching) {
    if (crouching) return
    noiseBurst({ duration: 0.055, freq: 280, type: 'lowpass', q: 1.1, gain: 0.075 })
  }

  function playHurt() {
    tone({ freqStart: 130, freqEnd: 48, duration: 0.14, type: 'sawtooth', gain: 0.2 })
    noiseBurst({ duration: 0.08, freq: 600, type: 'lowpass', q: 1, gain: 0.18 })
  }

  return {
    playShot,
    playDryFire,
    playReload,
    playHit,
    playKill,
    playFootstep,
    playHurt,
  }
}
