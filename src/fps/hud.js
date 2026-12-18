export function createHud({ onResume, onZoneChange, onBotModeChange, onReset, onExit }) {
  const hud = document.getElementById('cs-hud')
  const overlay = document.getElementById('cs-overlay')
  const crosshair = document.getElementById('cs-crosshair')
  const hitmarker = document.getElementById('cs-hitmarker')
  const dmgFlash = document.getElementById('cs-dmg-flash')

  const zoneEl = document.getElementById('cs-zone-name')
  const killsEl = document.getElementById('cs-kills')
  const hsEl = document.getElementById('cs-hs')
  const accEl = document.getElementById('cs-acc')
  const botBadgeEl = document.getElementById('cs-bot-badge')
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

  const zoneBtns = Array.from(document.querySelectorAll('#cs-zone-select [data-zone]'))
  const botModeBtns = Array.from(document.querySelectorAll('#cs-bot-mode [data-bot-mode]'))
  const resumeBtn = document.getElementById('cs-resume')
  const resetBtn = document.getElementById('cs-reset')
  const exitBtn = document.getElementById('cs-exit')
  const deathEl = document.getElementById('cs-death-banner')

  let hitTimer = null
  let dmgTimer = null

  zoneBtns.forEach(btn => {
    btn.onclick = () => {
      zoneBtns.forEach(b => b.classList.toggle('active', b === btn))
      onZoneChange?.(btn.dataset.zone)
    }
  })

  botModeBtns.forEach(btn => {
    btn.onclick = () => {
      const combat = btn.dataset.botMode === 'combat'
      botModeBtns.forEach(b => b.classList.toggle('active', b === btn))
      botBadgeEl.textContent = combat ? '实战对抗（Bot 还击）' : '靶场巡逻'
      onBotModeChange?.(combat)
    }
  })

  resumeBtn.onclick = () => onResume?.()
  resetBtn.onclick = () => onReset?.()
  exitBtn.onclick = () => onExit?.()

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

  function setDeathBanner(show) {
    deathEl.hidden = !show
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

  function updateStats({ kills, headshots, shotsFired, shotsHit }) {
    killsEl.textContent = String(kills)
    hsEl.textContent = String(headshots)
    const acc = shotsFired > 0 ? Math.round((shotsHit / shotsFired) * 100) : 0
    accEl.textContent = `${acc}%`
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
    setDeathBanner,
    updateVitals,
    updateStats,
    updateWeapon,
    updateReload,
    pushKill,
    clearKillfeed,
  }
}
