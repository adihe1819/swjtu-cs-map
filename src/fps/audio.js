import ak47FireUrl from '../assets/sfx/ak47_fire.ogg?url'
import ak47Reload1Url from '../assets/sfx/ak47_reload_1.ogg?url'
import ak47Reload2Url from '../assets/sfx/ak47_reload_2.ogg?url'
import ak47Reload3Url from '../assets/sfx/ak47_reload_3.ogg?url'
import brass1Url from '../assets/sfx/brass_1.ogg?url'
import brass2Url from '../assets/sfx/brass_2.ogg?url'
import headshotUrl from '../assets/sfx/headshot.ogg?url'
import impactFleshUrl from '../assets/sfx/impact_flesh_1.ogg?url'
import impactConcrete1Url from '../assets/sfx/impact_concrete_1.ogg?url'
import impactConcrete2Url from '../assets/sfx/impact_concrete_2.ogg?url'
import knifeSwingUrl from '../assets/sfx/knife_swing.ogg?url'
import knifeWallUrl from '../assets/sfx/knife_wall.ogg?url'
import knifeFleshUrl from '../assets/sfx/knife_flesh_1.ogg?url'
import hurtUrl from '../assets/sfx/hurt.ogg?url'
import bodyfallUrl from '../assets/sfx/bodyfall.ogg?url'
import step1Url from '../assets/sfx/step_concrete_1.ogg?url'
import step2Url from '../assets/sfx/step_concrete_2.ogg?url'
import step3Url from '../assets/sfx/step_concrete_3.ogg?url'
import deagleShotUrl from '../assets/sfx/deagle_shot.ogg?url'
import deagleReloadUrl from '../assets/sfx/usp_reload.ogg?url'
import dryFireUrl from '../assets/sfx/dry_fire.ogg?url'
import c4KeyUrl from '../assets/sfx/c4_key_1.ogg?url'
import c4ExplodeUrl from '../assets/sfx/c4_explode.ogg?url'

const SFX_URLS = {
  ak47_fire: ak47FireUrl,
  ak47_reload_1: ak47Reload1Url,
  ak47_reload_2: ak47Reload2Url,
  ak47_reload_3: ak47Reload3Url,
  brass_1: brass1Url,
  brass_2: brass2Url,
  headshot: headshotUrl,
  impact_flesh: impactFleshUrl,
  impact_concrete_1: impactConcrete1Url,
  impact_concrete_2: impactConcrete2Url,
  knife_swing: knifeSwingUrl,
  knife_wall: knifeWallUrl,
  knife_flesh: knifeFleshUrl,
  hurt: hurtUrl,
  bodyfall: bodyfallUrl,
  step_1: step1Url,
  step_2: step2Url,
  step_3: step3Url,
  deagle_shot: deagleShotUrl,
  deagle_reload: deagleReloadUrl,
  dry_fire: dryFireUrl,
  c4_key: c4KeyUrl,
  c4_explode: c4ExplodeUrl,
}

export function createAudio() {
  let ctx = null
  let master = null
  let noiseBuf = null
  let loadStarted = false
  const buffers = new Map()

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return ctx
    }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!AC) return null
    try {
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.85
      master.connect(ctx.destination)

      const len = Math.floor(ctx.sampleRate * 0.4)
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1

      if (!loadStarted && typeof fetch === 'function') {
        loadStarted = true
        preloadAll(ctx)
      }
      return ctx
    } catch {
      return null
    }
  }

  function preloadAll(c) {
    for (const [key, url] of Object.entries(SFX_URLS)) {
      fetch(url)
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(ab => (ab ? c.decodeAudioData(ab) : null))
        .then(decoded => {
          if (decoded) buffers.set(key, decoded)
        })
        .catch(() => {})
    }
  }

  function playBuf(key, { gain = 0.7, rate = 1.0, rateJitter = 0.04, delay = 0, duration = 0, offset = 0 } = {}) {
    const c = ensure()
    if (!c) return false
    const buf = buffers.get(key)
    if (!buf) return false
    const src = c.createBufferSource()
    src.buffer = buf
    const jitter = 1 + (Math.random() * 2 - 1) * rateJitter
    src.playbackRate.value = Math.max(0.25, rate * jitter)
    const g = c.createGain()
    g.gain.value = gain
    src.connect(g).connect(master)
    const startAt = c.currentTime + delay
    if (duration > 0) {
      src.start(startAt, offset, duration)
    } else {
      src.start(startAt, offset)
    }
    return true
  }

  function noiseBurst({ duration = 0.08, freq = 1400, type = 'bandpass', q = 1.2, gain = 0.22, delay = 0 }) {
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
    src.connect(filter).connect(env).connect(master)
    src.start(t)
    src.stop(t + duration + 0.01)
  }

  function tone({ freqStart = 200, freqEnd = 60, duration = 0.08, type = 'sine', gain = 0.2, delay = 0 }) {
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
    osc.connect(env).connect(master)
    osc.start(t)
    osc.stop(t + duration + 0.01)
  }

  function playShot(weaponId, isHeavy = false) {
    if (weaponId === 'ak47') {
      const ok = playBuf('ak47_fire', { gain: 0.72, rate: 1.0, rateJitter: 0.035 })
      if (!ok) {
        noiseBurst({ duration: 0.14, freq: 1150, type: 'bandpass', q: 0.8, gain: 0.34 })
        tone({ freqStart: 165, freqEnd: 46, duration: 0.1, type: 'triangle', gain: 0.3 })
      }
      const brassKey = Math.random() < 0.5 ? 'brass_1' : 'brass_2'
      playBuf(brassKey, { gain: 0.22, rate: 1.05, delay: 0.38 })
    } else if (weaponId === 'deagle') {
      const ok = playBuf('deagle_shot', { gain: 0.78, rate: 1.0, rateJitter: 0.03 })
      if (!ok) {
        noiseBurst({ duration: 0.16, freq: 920, type: 'bandpass', q: 0.7, gain: 0.38 })
        tone({ freqStart: 150, freqEnd: 40, duration: 0.12, type: 'sawtooth', gain: 0.28 })
      }
      const brassKey = Math.random() < 0.5 ? 'brass_1' : 'brass_2'
      playBuf(brassKey, { gain: 0.24, rate: 0.96, delay: 0.34 })
    } else {
      const ok = playBuf('knife_swing', { gain: isHeavy ? 0.65 : 0.48, rate: isHeavy ? 0.82 : 1.08 })
      if (!ok) {
        noiseBurst({ duration: 0.09, freq: isHeavy ? 1200 : 1800, type: 'bandpass', q: 1.4, gain: 0.16 })
      }
    }
  }

  function playDryFire() {
    if (!playBuf('dry_fire', { gain: 0.42, rate: 1.1 })) {
      tone({ freqStart: 1200, freqEnd: 650, duration: 0.03, type: 'square', gain: 0.08 })
    }
  }

  function playReload(weaponId = 'ak47') {
    if (weaponId === 'deagle') {
      if (playBuf('deagle_reload', { gain: 0.62, rate: 0.96 })) return
    } else if (buffers.has('ak47_reload_1')) {
      playBuf('ak47_reload_1', { gain: 0.56, delay: 0.05 })
      playBuf('ak47_reload_2', { gain: 0.6, delay: 0.85 })
      playBuf('ak47_reload_3', { gain: 0.64, delay: 1.55 })
      return
    }
    tone({ freqStart: 420, freqEnd: 260, duration: 0.06, type: 'triangle', gain: 0.12, delay: 0.04 })
    tone({ freqStart: 340, freqEnd: 560, duration: 0.07, type: 'triangle', gain: 0.14, delay: 0.55 })
    noiseBurst({ duration: 0.05, freq: 2200, type: 'bandpass', q: 2.2, gain: 0.14, delay: 1.05 })
  }

  function playButterflyClack(accent = false) {
    const rate = accent ? 1.65 : 2.05
    const gain = accent ? 0.34 : 0.24
    const played = playBuf('knife_wall', { gain, rate, rateJitter: 0.06, duration: 0.08 })
    if (played) {
      tone({ freqStart: accent ? 2900 : 3400, freqEnd: 1850, duration: 0.035, type: 'sine', gain: accent ? 0.07 : 0.045 })
    } else {
      tone({ freqStart: accent ? 2400 : 3100, freqEnd: 1200, duration: 0.035, type: 'triangle', gain: 0.09 })
      noiseBurst({ duration: 0.025, freq: 3800, type: 'highpass', q: 1.6, gain: 0.08 })
    }
  }

  function playHit(headshot, isMelee = false) {
    if (headshot) {
      const ok = playBuf('headshot', { gain: 0.72, rate: 1.0, rateJitter: 0.02 })
      playBuf('impact_flesh', { gain: 0.45 })
      if (!ok) {
        tone({ freqStart: 2250, freqEnd: 1680, duration: 0.11, type: 'sine', gain: 0.24 })
        tone({ freqStart: 3400, freqEnd: 2700, duration: 0.09, type: 'triangle', gain: 0.15, delay: 0.015 })
      }
      return
    }
    const key = isMelee ? 'knife_flesh' : 'impact_flesh'
    if (!playBuf(key, { gain: 0.55 })) {
      tone({ freqStart: 240, freqEnd: 95, duration: 0.05, type: 'sine', gain: 0.15 })
    }
  }

  function playWorldImpact(isMelee = false) {
    if (isMelee) {
      if (!playBuf('knife_wall', { gain: 0.55 })) {
        tone({ freqStart: 1800, freqEnd: 700, duration: 0.05, type: 'triangle', gain: 0.14 })
      }
      return
    }
    const key = Math.random() < 0.5 ? 'impact_concrete_1' : 'impact_concrete_2'
    playBuf(key, { gain: 0.36, rate: 1.0, rateJitter: 0.08 })
  }

  function playKill() {
    if (!playBuf('bodyfall', { gain: 0.42, delay: 0.08 })) {
      tone({ freqStart: 660, freqEnd: 880, duration: 0.07, type: 'sine', gain: 0.12, delay: 0.03 })
    }
  }

  function playFootstep(crouching) {
    if (crouching) return
    const key = `step_${1 + Math.floor(Math.random() * 3)}`
    if (!playBuf(key, { gain: 0.26, rate: 1.0, rateJitter: 0.06 })) {
      noiseBurst({ duration: 0.055, freq: 280, type: 'lowpass', q: 1.1, gain: 0.075 })
    }
  }

  function playHurt() {
    if (!playBuf('hurt', { gain: 0.55 })) {
      tone({ freqStart: 130, freqEnd: 48, duration: 0.14, type: 'sawtooth', gain: 0.2 })
    }
  }

  function playC4Beep(urgent = false) {
    tone({
      freqStart: urgent ? 2900 : 2550,
      freqEnd: urgent ? 2850 : 2500,
      duration: urgent ? 0.06 : 0.075,
      type: 'sine',
      gain: urgent ? 0.2 : 0.16,
    })
  }

  function playC4Plant() {
    if (!playBuf('c4_key', { gain: 0.55, rate: 1.0 })) {
      tone({ freqStart: 1800, freqEnd: 1800, duration: 0.05, type: 'square', gain: 0.1 })
    }
  }

  function playC4DefuseTick() {
    if (!playBuf('c4_key', { gain: 0.45, rate: 1.25 })) {
      tone({ freqStart: 2200, freqEnd: 2200, duration: 0.04, type: 'square', gain: 0.08 })
    }
  }

  function playC4Explode() {
    if (!playBuf('c4_explode', { gain: 0.85, rate: 1.0 })) {
      noiseBurst({ duration: 0.35, freq: 260, type: 'lowpass', q: 0.7, gain: 0.5 })
      tone({ freqStart: 110, freqEnd: 28, duration: 0.4, type: 'sawtooth', gain: 0.4 })
    }
  }

  function playRoundResult(won) {
    if (won) {
      tone({ freqStart: 523, freqEnd: 523, duration: 0.09, type: 'triangle', gain: 0.12, delay: 0.02 })
      tone({ freqStart: 659, freqEnd: 659, duration: 0.11, type: 'triangle', gain: 0.12, delay: 0.12 })
      tone({ freqStart: 784, freqEnd: 784, duration: 0.18, type: 'triangle', gain: 0.14, delay: 0.23 })
    } else {
      tone({ freqStart: 392, freqEnd: 349, duration: 0.14, type: 'triangle', gain: 0.12, delay: 0.02 })
      tone({ freqStart: 311, freqEnd: 262, duration: 0.24, type: 'triangle', gain: 0.12, delay: 0.18 })
    }
  }

  function unlock() {
    ensure()
  }

  return {
    unlock,
    playShot,
    playDryFire,
    playReload,
    playButterflyClack,
    playHit,
    playWorldImpact,
    playKill,
    playFootstep,
    playHurt,
    playC4Beep,
    playC4Plant,
    playC4DefuseTick,
    playC4Explode,
    playRoundResult,
  }
}
