export function createHud({ onResume, onZoneChange, onModeChange, onReset, onExit }) {
  const hud = document.getElementById('cs-hud')
  const overlay = document.getElementById('cs-overlay')
  const crosshair = document.getElementById('cs-crosshair')
  const hitmarker = document.getElementById('cs-hitmarker')
  const dmgFlash = document.getElementById('cs-dmg-flash')

  const zoneEl = document.getElementById('cs-zone-name')
  const ctScoreEl = document.getElementById('cs-ct-score')
  const tScoreEl = document.getElementById('cs-t-score')
  const roundNumEl = document.getElementById('cs-round-num')
  const roundTimerEl = document.getElementById('cs-round-timer')
  const aliveBotsEl = document.getElementById('cs-alive-bots')
  const killsEl = document.getElementById('cs-kills')
  const hsEl = document.getElementById('cs-hs')
  const killfeedEl = document.getElementById('cs-killfeed')

  const hpEl = document.getElementById('cs-hp')
  const hpBarEl = document.getElementById('cs-hp-bar')
  const armorEl = document.getElementById('cs-armor')
  const armorBarEl = document.getElementById('cs-armor-bar')

  const weaponNameEl = document.getElementById('cs-weapon-name')
  const magEl = document.getElementById('cs-ammo-mag')
  const reserveEl = document.getElementById('cs-ammo-reserve')
  const reloadEl = document.getElementById('cs-reload-bar')
  const reloadFillEl = document.getElementById('cs-reload-fill')
  const slotEls = Array.from(document.querySelectorAll('#cs-slots [data-slot]'))

  const roundBannerEl = document.getElementById('cs-round-banner')
  const defuseBoxEl = document.getElementById('cs-defuse-box')
  const defuseTextEl = document.getElementById('cs-defuse-text')
  const defuseFillEl = document.getElementById('cs-defuse-fill')
  const matchResultEl = document.getElementById('cs-match-result')

  const zoneBtns = Array.from(document.querySelectorAll('#cs-zone-select [data-zone]'))
  const modeBtns = Array.from(document.querySelectorAll('#cs-bot-mode [data-bot-mode]'))
  const resumeBtn = document.getElementById('cs-resume')
  const resetBtn = document.getElementById('cs-reset')
  const exitBtn = document.getElementById('cs-exit')

  let hitTimer = null
  let dmgTimer = null

  overlay.addEventListener('click', e => {
    const zoneBtn = e.target.closest?.('#cs-zone-select [data-zone]')
    if (zoneBtn) {
      zoneBtns.forEach(b => b.classList.toggle('active', b === zoneBtn))
      onZoneChange?.(zoneBtn.dataset.zone)
      return
    }
    const modeBtn = e.target.closest?.('#cs-bot-mode [data-bot-mode]')
    if (modeBtn) {
      const roundMode = modeBtn.dataset.botMode === 'round'
      modeBtns.forEach(b => b.classList.toggle('active', b === modeBtn))
      onModeChange?.(roundMode)
      return
    }
    if (e.target.closest?.('#cs-resume')) onResume?.()
    else if (e.target.closest?.('#cs-reset')) onReset?.()
    else if (e.target.closest?.('#cs-exit')) onExit?.()
  })

  function setVisible(on) {
    hud.hidden = !on
    if (!on) overlay.hidden = true
  }

  function setOverlay(open) {
    overlay.hidden = !open
  }

  function setActiveZone(zoneKey, zoneName) {
    zoneEl.textContent = zoneName
    zoneBtns.forEach(b => b.classList.toggle('active', b.dataset.zone === zoneKey))
  }

  function setCrosshairSpread(px) {
    crosshair.style.setProperty('--gap', `${Math.round(px)}px`)
  }

  function flashHit(headshot) {
    hitmarker.classList.remove('active', 'head')
    void hitmarker.offsetWidth
    hitmarker.classList.add('active')
    if (headshot) hitmarker.classList.add('head')
    clearTimeout(hitTimer)
    hitTimer = setTimeout(() => hitmarker.classList.remove('active', 'head'), 140)
  }

  function flashDamage() {
    dmgFlash.classList.remove('active')
    void dmgFlash.offsetWidth
    dmgFlash.classList.add('active')
    clearTimeout(dmgTimer)
    dmgTimer = setTimeout(() => dmgFlash.classList.remove('active'), 240)
  }

  function updateRoundHud({ ctScore, tScore, roundNumber, seconds, c4Planted, aliveBots, totalBots, roundMode }) {
    ctScoreEl.textContent = String(ctScore)
    tScoreEl.textContent = String(tScore)
    roundNumEl.textContent = roundMode ? `第 ${roundNumber} 局` : '热身练习'
    aliveBotsEl.textContent = `${aliveBots}/${totalBots}`
    roundTimerEl.classList.toggle('c4', !!c4Planted)
    if (!roundMode) {
      roundTimerEl.textContent = '∞'
      return
    }
    if (c4Planted) {
      roundTimerEl.textContent = `C4 ${Math.ceil(seconds)}s`
      return
    }
    const s = Math.max(0, Math.ceil(seconds))
    const mm = String(Math.floor(s / 60)).padStart(2, '0')
    const ss = String(s % 60).padStart(2, '0')
    roundTimerEl.textContent = `${mm}:${ss}`
  }

  function setRoundBanner(text, tone = 'info') {
    if (!text) {
      roundBannerEl.hidden = true
      return
    }
    roundBannerEl.hidden = false
    roundBannerEl.textContent = text
    roundBannerEl.className = `cs-banner-${tone}`
  }

  function setDefusePrompt(show, progress = 0) {
    defuseBoxEl.hidden = !show
    if (!show) return
    defuseTextEl.textContent = progress > 0 ? '正在拆除 C4…' : '按住 E 拆除 C4'
    defuseFillEl.style.width = `${Math.round(Math.min(1, progress) * 100)}%`
  }

  function setMatchResult(text) {
    if (!text) {
      matchResultEl.hidden = true
      resumeBtn.textContent = '点击进入战斗（锁定鼠标）'
      return
    }
    matchResultEl.hidden = false
    matchResultEl.textContent = text
    resumeBtn.textContent = '再来一局（锁定鼠标）'
  }

  function updateVitals(hp, armor) {
    const clampedHp = Math.max(0, Math.round(hp))
    const clampedArmor = Math.max(0, Math.round(armor))
    hpEl.textContent = String(clampedHp)
    hpBarEl.style.width = `${clampedHp}%`
    hpEl.classList.toggle('low', clampedHp <= 30)
    armorEl.textContent = String(clampedArmor)
    armorBarEl.style.width = `${clampedArmor}%`
  }

  function updateStats({ kills, headshots }) {
    killsEl.textContent = String(kills)
    hsEl.textContent = String(headshots)
  }

  function updateWeapon(weapon, mag, reserve) {
    weaponNameEl.textContent = weapon.label
    if (weapon.mode === 'melee') {
      magEl.textContent = '∞'
      reserveEl.textContent = ''
    } else {
      magEl.textContent = String(mag)
      reserveEl.textContent = `/ ${reserve}`
    }
    magEl.classList.toggle('low', weapon.mode !== 'melee' && mag <= Math.ceil(weapon.magSize * 0.25))
    slotEls.forEach(el => el.classList.toggle('active', Number(el.dataset.slot) === weapon.slot))
  }

  function updateReload(progress) {
    if (progress <= 0 || progress >= 1) {
      reloadEl.hidden = true
      return
    }
    reloadEl.hidden = false
    reloadFillEl.style.width = `${Math.round(progress * 100)}%`
  }

  function pushKill({ weapon, botName, headshot }) {
    const row = document.createElement('div')
    row.className = 'cs-kf-item'
    const tag = headshot ? '<span class="cs-kf-hs">爆头</span>' : ''
    row.innerHTML = `<span class="cs-kf-you">你</span><span class="cs-kf-wpn">[${weapon}]</span>${tag}<span class="cs-kf-bot">${botName}</span>`
    killfeedEl.prepend(row)
    while (killfeedEl.children.length > 4) {
      killfeedEl.lastElementChild.remove()
    }
    setTimeout(() => {
      row.classList.add('fade')
      setTimeout(() => row.remove(), 350)
    }, 4500)
  }

  function clearKillfeed() {
    killfeedEl.innerHTML = ''
  }

  return {
    setVisible,
    setOverlay,
    setActiveZone,
    setCrosshairSpread,
    flashHit,
    flashDamage,
    updateRoundHud,
    setRoundBanner,
    setDefusePrompt,
    setMatchResult,
    updateVitals,
    updateStats,
    updateWeapon,
    updateReload,
    pushKill,
    clearKillfeed,
  }
}
