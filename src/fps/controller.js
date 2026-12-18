import * as T from 'three'
import { METRES } from '../scale.js'
import { wet } from '../nature.js'
import { WEAPONS } from './weapons.js'

const { clamp } = T.MathUtils
const { sin, cos, hypot, abs } = Math

function collectWorldMeshes(scene) {
  const list = []
  scene.traverse(o => {
    if (!o.isMesh || o.userData.dynamic) return
    let p = o
    while (p) {
      if (p.name === '远景' || p.name === '高空树冠' || p.userData.dynamic) return
      p = p.parent
    }
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere()
    list.push(o)
  })
  return list
}

export function createController({ scene, camera, canvas, world, arena, viewmodel, audio, hud }) {
  const keys = new Set()
  const raycaster = new T.Raycaster()
  const groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const worldMeshes = collectWorldMeshes(scene)
  const playerRadius = 0.22 // world units (~0.39 m)

  let active = false
  let locked = false
  let mouseDown = false
  let pendingDx = 0
  let pendingDy = 0

  let x = 0
  let z = -64
  let feetH = 0
  let vy = 0
  let vx = 0
  let vz = 0
  let yaw = 0
  let pitch = 0
  let grounded = true
  let crouchBlend = 0

  let hp = 100
  let armor = 100
  let deadTimer = 0
  let kills = 0
  let headshots = 0
  let shotsFired = 0
  let shotsHit = 0

  let currentWeaponId = 'ak47'
  let lastWeaponId = 'usps'
  const ammo = {
    ak47: { mag: WEAPONS.ak47.magSize, reserve: WEAPONS.ak47.reserveMax },
    usps: { mag: WEAPONS.usps.magSize, reserve: WEAPONS.usps.reserveMax },
    butterfly: { mag: 0, reserve: 0 },
  }

  let fireCooldown = 0
  let reloadRemaining = 0
  let reloadTotal = 0
  let sprayHeat = 0
  let sprayShotIdx = 0
  let recoilKickPitch = 0
  let recoilKickYaw = 0
  let stepAccum = 0

  function currentWeapon() {
    return WEAPONS[currentWeaponId]
  }

  function syncHudAmmo() {
    const w = currentWeapon()
    const a = ammo[w.id]
    hud.updateWeapon(w, a.mag, a.reserve)
  }

  function syncHudStats() {
    hud.updateStats({ kills, headshots, shotsFired, shotsHit })
  }

  function resetWeapons() {
    ammo.ak47.mag = WEAPONS.ak47.magSize
    ammo.ak47.reserve = WEAPONS.ak47.reserveMax
    ammo.usps.mag = WEAPONS.usps.magSize
    ammo.usps.reserve = WEAPONS.usps.reserveMax
    reloadRemaining = 0
    fireCooldown = 0
    sprayHeat = 0
    sprayShotIdx = 0
    hud.updateReload(0)
    syncHudAmmo()
  }

  function selectWeapon(id) {
    if (!WEAPONS[id] || id === currentWeaponId) return
    lastWeaponId = currentWeaponId
    currentWeaponId = id
    reloadRemaining = 0
    fireCooldown = 0.22
    sprayHeat = 0
    sprayShotIdx = 0
    hud.updateReload(0)
    viewmodel.select(id)
    syncHudAmmo()
  }

  function spawnAt(zoneKey) {
    const zone = arena.setZone(zoneKey)
    x = zone.spawn.x
    z = zone.spawn.z
    feetH = world.height(x, z)
    vx = 0
    vz = 0
    vy = 0
    grounded = true
    crouchBlend = 0
    hp = 100
    armor = 100
    deadTimer = 0
    recoilKickPitch = 0
    recoilKickYaw = 0
    yaw = Math.atan2(x - zone.spawn.lookX, z - zone.spawn.lookZ)
    pitch = 0
    hud.setActiveZone(zone.key, zone.name)
    hud.setDeathBanner(false)
    hud.updateVitals(hp, armor)
    syncCamera()
  }

  function resetMatch(zoneKey) {
    kills = 0
    headshots = 0
    shotsFired = 0
    shotsHit = 0
    hud.clearKillfeed()
    syncHudStats()
    resetWeapons()
    selectWeapon('ak47')
    arena.resetBots()
    spawnAt(zoneKey || arena.getZone().key)
  }

  function syncCamera() {
    if (camera.parent) {
      camera.parent.position.set(0, 0, 0)
      camera.parent.updateMatrixWorld(true)
    }
    camera.rotation.order = 'YXZ'
    const eyeH = 1.68 - crouchBlend * 0.56
    camera.position.set(x, (feetH + eyeH) / METRES, z)
    camera.rotation.set(
      clamp(pitch + recoilKickPitch, -1.48, 1.48),
      yaw + recoilKickYaw,
      0,
    )
    camera.updateMatrixWorld(true)
  }

  function supportHeight(px, pz) {
    let h = world.height(px, pz)
    for (const c of arena.getCrateColliders()) {
      if (abs(px - c.x) <= c.halfW + playerRadius * 0.45 && abs(pz - c.z) <= c.halfD + playerRadius * 0.45) {
        if (feetH >= c.topMeters - 0.35) {
          h = Math.max(h, c.topMeters)
        }
      }
    }
    return h
  }

  function isBlocked(px, pz) {
    if (px < -692 || px > 581 || pz < -500 || pz > 358) return true
    if (world.blocked(px, pz)) return true
    const wh = world.height(px, pz)
    if (wh <= 0 && wet(px, pz)) return true
    if (grounded && wh - feetH > 0.55) return true
    if (!grounded && wh - feetH > 0.35) return true
    for (const c of arena.getCrateColliders()) {
      if (abs(px - c.x) < c.halfW + playerRadius && abs(pz - c.z) < c.halfD + playerRadius) {
        if (feetH < c.topMeters - 0.35) return true
      }
    }
    return false
  }

  function moveHoriz(dx, dz) {
    const steps = Math.max(1, Math.ceil(hypot(dx, dz) / 0.08))
    const sx = dx / steps
    const sz = dz / steps
    for (let i = 0; i < steps; i++) {
      if (sx && !isBlocked(x + sx, z)) x += sx
      if (sz && !isBlocked(x, z + sz)) z += sz
    }
  }

  function startReload() {
    const w = currentWeapon()
    if (w.mode === 'melee' || reloadRemaining > 0) return
    const a = ammo[w.id]
    if (a.mag >= w.magSize || a.reserve <= 0) return
    reloadTotal = w.reloadTime
    reloadRemaining = w.reloadTime
    audio.playReload(w.id)
    viewmodel.triggerReload(w.reloadTime)
  }

  function finishReload() {
    const w = currentWeapon()
    const a = ammo[w.id]
    const need = w.magSize - a.mag
    const take = Math.min(need, a.reserve)
    a.mag += take
    a.reserve -= take
    reloadRemaining = 0
    hud.updateReload(0)
    syncHudAmmo()
  }

  const tmpDir = new T.Vector3()
  const tmpRight = new T.Vector3()
  const tmpUp = new T.Vector3()
  const tmpMuzzle = new T.Vector3()
  const tmpFloorPt = new T.Vector3()
  const tmpWorldBox = new T.Vector3()

  function fireOnce(isHeavy = false) {
    const w = currentWeapon()
    const a = ammo[w.id]
    if (reloadRemaining > 0) return

    if (w.mode !== 'melee') {
      if (a.mag <= 0) {
        audio.playDryFire()
        fireCooldown = 0.25
        startReload()
        return
      }
      a.mag -= 1
      shotsFired += 1
      syncHudAmmo()
      syncHudStats()
    }

    const rpm = isHeavy && w.heavyRpm ? w.heavyRpm : w.rpm
    fireCooldown = 60 / rpm
    audio.playShot(w.id, isHeavy)
    viewmodel.triggerShot(w.id, isHeavy)

    const speed = hypot(vx, vz)
    const crouchFactor = 1 - crouchBlend * 0.42
    const spread =
      ((grounded ? w.spreadBase : w.spreadAir) +
        (speed > 0.35 ? w.spreadMove * Math.min(1, speed / w.moveSpeed) : 0) +
        sprayHeat * 0.018) *
      crouchFactor

    if (w.mode !== 'melee') {
      sprayHeat = Math.min(1, sprayHeat + (w.id === 'ak47' ? 0.16 : 0.2))
      if (w.sprayPattern) {
        const pat = w.sprayPattern[Math.min(sprayShotIdx, w.sprayPattern.length - 1)]
        const prev = sprayShotIdx > 0 ? w.sprayPattern[Math.min(sprayShotIdx - 1, w.sprayPattern.length - 1)] : [0, 0]
        const dPitch = ((pat[1] - prev[1]) * Math.PI) / 180
        const dYaw = ((pat[0] - prev[0]) * Math.PI) / 180
        recoilKickPitch = Math.min(0.16, recoilKickPitch + Math.max(w.recoilPitch * 0.45, dPitch * 1.4))
        recoilKickYaw = clamp(recoilKickYaw - dYaw * 1.4, -0.09, 0.09)
        sprayShotIdx = Math.min(w.sprayPattern.length - 1, sprayShotIdx + 1)
      } else {
        recoilKickPitch = Math.min(0.14, recoilKickPitch + w.recoilPitch)
        recoilKickYaw = clamp(recoilKickYaw + (Math.random() - 0.5) * 2 * w.recoilYaw, -0.08, 0.08)
      }
    }

    camera.getWorldDirection(tmpDir)
    if (spread > 0) {
      tmpRight.crossVectors(tmpDir, camera.up).normalize()
      tmpUp.crossVectors(tmpRight, tmpDir).normalize()
      const ang = Math.random() * Math.PI * 2
      const rad = Math.random() * spread
      tmpDir.addScaledVector(tmpRight, cos(ang) * rad).addScaledVector(tmpUp, sin(ang) * rad).normalize()
    }

    raycaster.set(camera.position, tmpDir)
    raycaster.far = w.range

    const botHits = raycaster.intersectObjects(arena.getBotHitMeshes(), false)
    const botHit = botHits[0] || null

    const maxEnvDist = botHit ? botHit.distance : Math.min(w.range, 140)
    raycaster.far = maxEnvDist

    const nearbyWorld = []
    for (const m of worldMeshes) {
      if (!m.visible) continue
      const bs = m.geometry.boundingSphere
      if (!bs) continue
      tmpWorldBox.copy(bs.center).applyMatrix4(m.matrixWorld)
      if (tmpWorldBox.distanceTo(camera.position) <= maxEnvDist + bs.radius * 1.25) {
        nearbyWorld.push(m)
      }
    }

    const envHits = raycaster.intersectObjects([...arena.getCrateMeshes(), ...nearbyWorld], false)
    let envHit = envHits[0] || null

    const floorHitVec = raycaster.ray.intersectPlane(groundPlane, tmpFloorPt)
    let floorDist = Infinity
    if (floorHitVec) {
      floorDist = camera.position.distanceTo(floorHitVec)
      if (floorDist <= maxEnvDist && (!envHit || floorDist < envHit.distance)) {
        envHit = { distance: floorDist, point: floorHitVec.clone(), face: { normal: new T.Vector3(0, 1, 0) } }
      }
    }

    let impactPoint = camera.position.clone().addScaledVector(tmpDir, Math.min(w.range, 120))
    const isMelee = w.mode === 'melee'
    if (botHit && (!envHit || botHit.distance < envHit.distance)) {
      impactPoint = botHit.point
      const { botId, hitZone } = botHit.object.userData
      const isHead = hitZone === 'head'
      const baseDmg = isHeavy && w.heavyDamage ? w.heavyDamage : w.damage
      const dmg = Math.round(baseDmg * (isHead ? w.headshotMult : 1))
      const res = arena.damageBot(botId, dmg, isHead)
      if (res.hit) {
        shotsHit += 1
        audio.playHit(isHead, isMelee)
        hud.flashHit(isHead)
        arena.spawnImpact(botHit.point, botHit.face?.normal, true)
        if (res.killed) {
          kills += 1
          if (isHead) headshots += 1
          audio.playKill()
          hud.pushKill({ weapon: w.name, botName: res.botName, headshot: isHead })
        }
        syncHudStats()
      }
    } else if (envHit) {
      impactPoint = envHit.point
      const normal = envHit.face?.normal
        ? envHit.face.normal.clone().transformDirection(envHit.object?.matrixWorld || new T.Matrix4())
        : new T.Vector3(0, 1, 0)
      audio.playWorldImpact(isMelee)
      arena.spawnImpact(impactPoint, normal, false)
      if (!isMelee) arena.spawnBulletHole(impactPoint, normal)
    }

    if (w.mode !== 'melee') {
      viewmodel.getMuzzleWorld(camera, tmpMuzzle)
      arena.spawnTracer(tmpMuzzle, impactPoint, w.id === 'ak47' ? 0xffe49e : 0xbde8ff)
    }
  }

  function onPlayerHit(dmg) {
    if (!active || deadTimer > 0) return
    const armorAbsorb = Math.min(armor, Math.round(dmg * 0.45))
    armor -= armorAbsorb
    hp = Math.max(0, hp - (dmg - armorAbsorb))
    hud.flashDamage()
    audio.playHurt()
    hud.updateVitals(hp, armor)
    if (hp <= 0) {
      deadTimer = 2.0
      mouseDown = false
      hud.setDeathBanner(true)
    }
  }

  function update(dt) {
    if (!active) return

    if (deadTimer > 0) {
      deadTimer -= dt
      arena.update(dt, camera.position, onPlayerHit)
      if (deadTimer <= 0) {
        spawnAt(arena.getZone().key)
      }
      return
    }

    if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt)
    if (reloadRemaining > 0) {
      reloadRemaining = Math.max(0, reloadRemaining - dt)
      hud.updateReload(1 - reloadRemaining / reloadTotal)
      if (reloadRemaining === 0) finishReload()
    }

    const w = currentWeapon()
    if (mouseDown && locked && fireCooldown <= 0 && w.mode === 'auto') {
      fireOnce()
    }

    const crouching = locked && (keys.has('ControlLeft') || keys.has('ControlRight') || keys.has('KeyC'))
    const walkingSlow = locked && (keys.has('ShiftLeft') || keys.has('ShiftRight'))
    crouchBlend += ((crouching ? 1 : 0) - crouchBlend) * Math.min(1, dt * 14)

    const fwdInput = locked ? (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) : 0
    const sideInput = locked ? (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) : 0
    const len = hypot(fwdInput, sideInput)
    const nf = len ? fwdInput / len : 0
    const ns = len ? sideInput / len : 0

    const maxSpeed = w.moveSpeed * (crouching ? 0.46 : walkingSlow ? 0.52 : 1)
    const dirX = -sin(yaw) * nf + cos(yaw) * ns
    const dirZ = -cos(yaw) * nf - sin(yaw) * ns
    const targetVx = dirX * maxSpeed
    const targetVz = dirZ * maxSpeed

    const accel = grounded ? (len ? 16 : 14) : 3.5
    vx += (targetVx - vx) * Math.min(1, dt * accel)
    vz += (targetVz - vz) * Math.min(1, dt * accel)

    if (locked && grounded && keys.has('Space')) {
      vy = 5.4
      grounded = false
    }

    vy -= 15.5 * dt
    feetH += vy * dt

    moveHoriz((vx * dt) / METRES, (vz * dt) / METRES)

    const floorH = supportHeight(x, z)
    if (feetH <= floorH) {
      feetH = floorH
      vy = 0
      grounded = true
    } else if (feetH - floorH > 0.08) {
      grounded = false
    }

    const horizSpeed = hypot(vx, vz)
    if (grounded && horizSpeed > 2.8 && !walkingSlow && !crouching) {
      stepAccum += horizSpeed * dt
      if (stepAccum >= 2.25) {
        stepAccum = 0
        audio.playFootstep(crouching)
      }
    } else {
      stepAccum = 0
    }

    sprayHeat = Math.max(0, sprayHeat - dt * 2.2)
    if (sprayHeat <= 0.05) sprayShotIdx = 0
    recoilKickPitch *= Math.exp(-dt * 12)
    recoilKickYaw *= Math.exp(-dt * 12)

    const spreadPx =
      6 +
      (horizSpeed / 6.5) * 14 +
      (grounded ? 0 : 18) +
      sprayHeat * 16 -
      crouchBlend * 3
    hud.setCrosshairSpread(clamp(spreadPx, 4, 38))

    syncCamera()
    viewmodel.update(dt, {
      speedRatio: Math.min(1, horizSpeed / 6.0),
      grounded,
      crouching,
      mouseDx: pendingDx,
      mouseDy: pendingDy,
    })
    pendingDx = 0
    pendingDy = 0

    arena.update(dt, camera.position, onPlayerHit)
  }

  function requestLock() {
    if (!active || deadTimer > 0) return
    audio.unlock?.()
    try {
      Promise.resolve(canvas.requestPointerLock?.()).catch(() => {})
    } catch {}
  }

  function onPointerLockChange() {
    locked = document.pointerLockElement === canvas
    if (!active) return
    hud.setOverlay(!locked)
    if (!locked) {
      keys.clear()
      mouseDown = false
    }
  }

  function onMouseMove(e) {
    if (!active || !locked) return
    const sens = 0.0021
    yaw -= e.movementX * sens
    pitch = clamp(pitch - e.movementY * sens, -1.48, 1.48)
    pendingDx += e.movementX
    pendingDy += e.movementY
  }

  function onMouseDown(e) {
    if (!active || !locked || deadTimer > 0) return
    audio.unlock?.()
    if (e.button === 0) {
      mouseDown = true
      if (fireCooldown <= 0) fireOnce(false)
    } else if (e.button === 2 && currentWeapon().mode === 'melee') {
      if (fireCooldown <= 0) fireOnce(true)
    }
  }

  function onMouseUp(e) {
    if (e.button === 0) mouseDown = false
  }

  function onWheel(e) {
    if (!active || !locked) return
    const order = ['ak47', 'usps', 'butterfly']
    const idx = order.indexOf(currentWeaponId)
    const next = order[(idx + (e.deltaY > 0 ? 1 : order.length - 1)) % order.length]
    selectWeapon(next)
  }

  function onKeyDown(e) {
    if (!active) return
    audio.unlock?.()
    if (e.code === 'Digit1') return selectWeapon('ak47')
    if (e.code === 'Digit2') return selectWeapon('usps')
    if (e.code === 'Digit3') return selectWeapon('butterfly')
    if (e.code === 'KeyQ' && !e.repeat) return selectWeapon(lastWeaponId)
    if (e.code === 'KeyR' && !e.repeat) return startReload()
    if (e.code === 'KeyF' && !e.repeat) return viewmodel.triggerInspect()
    if (/^(Key[WASDC]|Space|Shift(Left|Right)|Control(Left|Right))$/.test(e.code)) {
      keys.add(e.code)
      if (e.code === 'Space' || e.code.startsWith('Control')) e.preventDefault()
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code)
  }

  document.addEventListener('pointerlockchange', onPointerLockChange)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('wheel', onWheel, { passive: true })
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)

  function setActive(on, zoneKey) {
    active = !!on
    keys.clear()
    mouseDown = false
    if (active) {
      resetMatch(zoneKey || 'library')
      hud.setVisible(true)
      hud.setOverlay(true)
    } else {
      if (document.pointerLockElement === canvas) {
        document.exitPointerLock?.()
      }
      hud.setVisible(false)
    }
  }

  return {
    get active() {
      return active
    },
    setActive,
    spawnAt,
    resetMatch,
    requestLock,
    update,
  }
}
