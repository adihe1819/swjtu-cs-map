import * as T from 'three'
import { METRES } from '../scale.js'

export const ZONES = {
  library: {
    key: 'library',
    name: '图书馆广场 · A点',
    short: '图书馆 A点',
    spawn: { x: 0, z: -64, lookX: 0, lookZ: -34 },
    crates: [
      { x: -8, z: -54, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'A' },
      { x: 8, z: -54, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'A' },
      { x: 0, z: -48, w: 2.2, h: 1.15, d: 1.1, style: 'steel' },
      { x: -14, z: -44, w: 1.6, h: 1.85, d: 1.6, style: 'wood' },
      { x: 14, z: -44, w: 1.6, h: 1.85, d: 1.6, style: 'wood' },
      { x: -6, z: -60, w: 1.3, h: 1.05, d: 1.3, style: 'wood' },
      { x: 6, z: -60, w: 1.3, h: 1.05, d: 1.3, style: 'steel' },
    ],
    bots: [
      { name: 'Bot · 犀湖左翼', path: [[-14, -52], [-18, -42]], speed: 2.1 },
      { name: 'Bot · 犀湖右翼', path: [[14, -52], [18, -42]], speed: 2.1 },
      { name: 'Bot · 图书馆台阶', path: [[-10, -36], [10, -36]], speed: 2.3 },
      { name: 'Bot · 西侧广场', path: [[-20, -58], [-12, -68]], speed: 1.9 },
      { name: 'Bot · 东侧广场', path: [[20, -58], [12, -68]], speed: 1.9 },
      { name: 'Bot · 中路架点', path: [[-4, -42], [4, -42]], speed: 1.8 },
    ],
  },
  southgate: {
    key: 'southgate',
    name: '南门大道 · B点',
    short: '南门 B点',
    spawn: { x: 526, z: -113, lookX: 490, lookZ: -113 },
    crates: [
      { x: 506, z: -108, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'B' },
      { x: 506, z: -118, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'B' },
      { x: 490, z: -113, w: 1.2, h: 1.2, d: 2.4, style: 'steel' },
      { x: 478, z: -106, w: 1.5, h: 1.6, d: 1.5, style: 'wood' },
      { x: 478, z: -120, w: 1.5, h: 1.6, d: 1.5, style: 'wood' },
    ],
    bots: [
      { name: 'Bot · 南门前点', path: [[504, -113], [496, -104]], speed: 2.0 },
      { name: 'Bot · B点右翼', path: [[496, -122], [490, -113]], speed: 2.1 },
      { name: 'Bot · 机车外侧', path: [[476, -113], [468, -102]], speed: 2.2 },
      { name: 'Bot · 南大道远端', path: [[468, -124], [476, -113]], speed: 2.0 },
      { name: 'Bot · B点协防', path: [[496, -104], [496, -122]], speed: 1.9 },
    ],
  },
  teaching2: {
    key: 'teaching2',
    name: '二教前广场 · 中路',
    short: '二教 中路',
    spawn: { x: 210, z: -82, lookX: 210, lookZ: -62 },
    crates: [
      { x: 204, z: -74, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'M' },
      { x: 216, z: -74, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'M' },
      { x: 210, z: -68, w: 2.2, h: 1.1, d: 1.1, style: 'steel' },
    ],
    bots: [
      { name: 'Bot · 二教西侧', path: [[198, -76], [196, -64]], speed: 2.1 },
      { name: 'Bot · 二教东侧', path: [[222, -76], [224, -64]], speed: 2.1 },
      { name: 'Bot · 门厅前横移', path: [[196, -64], [224, -64]], speed: 2.4 },
      { name: 'Bot · 连廊侦察', path: [[202, -62], [218, -62]], speed: 2.0 },
      { name: 'Bot · 中路前压', path: [[210, -72], [210, -62]], speed: 1.85 },
    ],
  },
}

function makeCrateTexture(style, label = '') {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const g = canvas.getContext('2d')

  if (style === 'steel') {
    g.fillStyle = '#38444d'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#20282e'
    g.lineWidth = 10
    g.strokeRect(5, 5, 246, 246)
    g.fillStyle = '#d99b26'
    for (let x = -256; x < 280; x += 36) {
      g.beginPath()
      g.moveTo(x, 226)
      g.lineTo(x + 18, 226)
      g.lineTo(x + 42, 250)
      g.lineTo(x + 24, 250)
      g.closePath()
      g.fill()
    }
    g.fillStyle = '#4e5d68'
    g.fillRect(22, 22, 212, 186)
  } else {
    g.fillStyle = '#b48752'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#a27441'
    for (let y = 0; y < 256; y += 32) {
      g.fillRect(0, y, 256, 3)
    }
    g.strokeStyle = '#7e552c'
    g.lineWidth = 18
    g.strokeRect(9, 9, 238, 238)
    g.beginPath()
    g.moveTo(18, 18)
    g.lineTo(238, 238)
    g.stroke()

    if (label) {
      g.fillStyle = 'rgba(185, 42, 34, 0.88)'
      g.font = 'bold 116px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(label, 128, 134)
    }
  }

  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}

export function createArena(scene, world) {
  const csGroup = new T.Group()
  csGroup.name = 'CS对战层'
  csGroup.userData.dynamic = true
  csGroup.visible = false
  scene.add(csGroup)

  const crateLayer = new T.Group()
  const botLayer = new T.Group()
  const fxLayer = new T.Group()
  csGroup.add(crateLayer, botLayer, fxLayer)

  const texCache = new Map()
  function crateMaterial(style, label = '') {
    const key = `${style}:${label}`
    if (!texCache.has(key)) {
      const map = makeCrateTexture(style, label)
      texCache.set(
        key,
        new T.MeshStandardMaterial({
          map,
          roughness: style === 'steel' ? 0.45 : 0.86,
          metalness: style === 'steel' ? 0.55 : 0.05,
        }),
      )
    }
    return texCache.get(key)
  }

  const botMats = {
    body: new T.MeshStandardMaterial({ color: 0x3b4d3f, roughness: 0.78 }),
    armor: new T.MeshStandardMaterial({ color: 0x242a2e, roughness: 0.65 }),
    head: new T.MeshStandardMaterial({ color: 0xd5a988, roughness: 0.72 }),
    helmet: new T.MeshStandardMaterial({ color: 0x2d353b, roughness: 0.5, metalness: 0.2 }),
    gun: new T.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.4, metalness: 0.6 }),
    hit: new T.MeshStandardMaterial({ color: 0xff5a4e, emissive: 0xaa1c14, roughness: 0.4 }),
  }

  const sparkGeo = new T.BoxGeometry(0.045, 0.045, 0.045)
  const holeGeo = new T.CircleGeometry(0.04, 8)
  const holeMat = new T.MeshBasicMaterial({
    color: 0x151515,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    depthWrite: false,
  })

  let currentZoneKey = 'library'
  let combatBots = false
  let crateColliders = []
  let crateMeshes = []
  let bots = []
  let botHitMeshes = []
  const tracers = []
  const sparks = []
  const holes = []
  const losRay = new T.Raycaster()

  function clearGroup(g) {
    while (g.children.length) {
      g.remove(g.children[0])
    }
  }

  function buildBot(cfg, idx) {
    const group = new T.Group()
    const pivot = new T.Group()
    group.add(pivot)

    const torso = new T.Mesh(new T.BoxGeometry(0.26, 0.34, 0.16), botMats.armor.clone())
    torso.position.y = 0.62
    torso.castShadow = true
    torso.receiveShadow = true
    torso.userData = { botId: idx, hitZone: 'body' }

    const head = new T.Mesh(new T.SphereGeometry(0.095, 12, 10), botMats.head.clone())
    head.position.y = 0.89
    head.castShadow = true
    head.userData = { botId: idx, hitZone: 'head' }

    const helmet = new T.Mesh(
      new T.SphereGeometry(0.106, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
      botMats.helmet,
    )
    helmet.position.y = 0.9
    helmet.userData = { botId: idx, hitZone: 'head' }

    const legL = new T.Mesh(new T.BoxGeometry(0.095, 0.44, 0.1), botMats.body)
    legL.position.set(-0.07, 0.22, 0)
    legL.castShadow = true
    legL.userData = { botId: idx, hitZone: 'body' }

    const legR = new T.Mesh(new T.BoxGeometry(0.095, 0.44, 0.1), botMats.body)
    legR.position.set(0.07, 0.22, 0)
    legR.castShadow = true
    legR.userData = { botId: idx, hitZone: 'body' }

    const armL = new T.Mesh(new T.BoxGeometry(0.075, 0.3, 0.075), botMats.body)
    armL.position.set(-0.17, 0.62, -0.07)
    armL.rotation.x = 0.72
    armL.userData = { botId: idx, hitZone: 'body' }

    const armR = new T.Mesh(new T.BoxGeometry(0.075, 0.3, 0.075), botMats.body)
    armR.position.set(0.17, 0.62, -0.07)
    armR.rotation.x = 0.72
    armR.userData = { botId: idx, hitZone: 'body' }

    const gun = new T.Mesh(new T.BoxGeometry(0.04, 0.05, 0.38), botMats.gun)
    gun.position.set(0.06, 0.64, -0.24)

    // Minimal floating HP bar above bot (visible when damaged)
    const hpBg = new T.Mesh(
      new T.PlaneGeometry(0.38, 0.045),
      new T.MeshBasicMaterial({ color: 0x0b1116, transparent: true, opacity: 0.7, side: T.DoubleSide }),
    )
    hpBg.position.set(0, 1.12, 0)
    const hpFill = new T.Mesh(
      new T.PlaneGeometry(0.36, 0.03),
      new T.MeshBasicMaterial({ color: 0x45e585, side: T.DoubleSide }),
    )
    hpFill.position.set(0, 1.12, 0.002)
    hpBg.visible = false
    hpFill.visible = false

    pivot.add(torso, head, helmet, legL, legR, armL, armR, gun)
    group.add(hpBg, hpFill)
    botLayer.add(group)

    const [sx, sz] = cfg.path[0]
    const sy = world.height(sx, sz) / METRES
    group.position.set(sx, sy, sz)

    const hitMeshes = [torso, head, helmet, legL, legR, armL, armR]
    return {
      id: idx,
      name: cfg.name,
      path: cfg.path,
      speed: cfg.speed,
      group,
      pivot,
      torso,
      head,
      legL,
      legR,
      hpBg,
      hpFill,
      hitMeshes,
      hp: 100,
      maxHp: 100,
      alive: true,
      respawnTimer: 0,
      flashTimer: 0,
      walkPhase: Math.random() * Math.PI * 2,
      targetIdx: 1 % cfg.path.length,
      fireCooldown: 1.0 + Math.random() * 1.4,
      fallAngle: 0,
    }
  }

  function setZone(zoneKey) {
    const zone = ZONES[zoneKey] || ZONES.library
    currentZoneKey = zone.key

    clearGroup(crateLayer)
    clearGroup(botLayer)
    crateColliders = []
    crateMeshes = []
    bots = []
    botHitMeshes = []

    for (const c of zone.crates) {
      const baseH = world.height(c.x, c.z)
      const hWorld = c.h / METRES
      const mesh = new T.Mesh(
        new T.BoxGeometry(c.w, hWorld, c.d),
        crateMaterial(c.style, c.label || ''),
      )
      mesh.position.set(c.x, baseH / METRES + hWorld * 0.5, c.z)
      mesh.castShadow = true
      mesh.receiveShadow = true
      crateLayer.add(mesh)
      crateMeshes.push(mesh)
      crateColliders.push({
        x: c.x,
        z: c.z,
        halfW: c.w * 0.5,
        halfD: c.d * 0.5,
        baseMeters: baseH,
        topMeters: baseH + c.h,
      })
    }

    zone.bots.forEach((cfg, idx) => {
      const bot = buildBot(cfg, idx)
      bots.push(bot)
      botHitMeshes.push(...bot.hitMeshes)
    })

    return zone
  }

  function spawnTracer(from, to, color = 0xffe49e) {
    const dist = from.distanceTo(to)
    if (dist < 0.05) return
    const geo = new T.BufferGeometry().setFromPoints([from.clone(), to.clone()])
    const mat = new T.LineBasicMaterial({ color, transparent: true, opacity: 0.85 })
    const line = new T.Line(geo, mat)
    fxLayer.add(line)
    tracers.push({ line, life: 0.075, maxLife: 0.075 })
  }

  function spawnImpact(point, normal, isBlood = false) {
    const count = isBlood ? 5 : 4
    const color = isBlood ? 0xd93025 : 0xffcf70
    const n = normal ? normal.clone().normalize() : new T.Vector3(0, 1, 0)
    for (let i = 0; i < count; i++) {
      const mat = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
      const m = new T.Mesh(sparkGeo, mat)
      m.position.copy(point)
      const vel = new T.Vector3(
        n.x + (Math.random() - 0.5) * 1.4,
        n.y + Math.random() * 1.1,
        n.z + (Math.random() - 0.5) * 1.4,
      ).multiplyScalar(1.6 + Math.random() * 1.8)
      fxLayer.add(m)
      sparks.push({ mesh: m, vel, life: 0.22 })
    }
  }

  function spawnBulletHole(point, normal) {
    if (!normal) return
    const m = new T.Mesh(holeGeo, holeMat)
    m.position.copy(point).addScaledVector(normal, 0.008)
    const look = point.clone().add(normal)
    m.lookAt(look)
    fxLayer.add(m)
    holes.push(m)
    if (holes.length > 40) {
      const old = holes.shift()
      old.removeFromParent()
    }
  }

  function damageBot(botId, amount, isHeadshot) {
    const bot = bots[botId]
    if (!bot || !bot.alive) return { hit: false, killed: false, botName: '' }

    bot.hp = Math.max(0, bot.hp - amount)
    bot.flashTimer = 0.09
    bot.torso.material.emissive.setHex(isHeadshot ? 0xff4433 : 0x882211)
    bot.head.material.emissive.setHex(isHeadshot ? 0xff5533 : 0x661111)

    const ratio = bot.hp / bot.maxHp
    bot.hpBg.visible = bot.hp > 0 && bot.hp < bot.maxHp
    bot.hpFill.visible = bot.hpBg.visible
    bot.hpFill.scale.x = Math.max(0.01, ratio)
    bot.hpFill.position.x = -0.18 * (1 - ratio)
    bot.hpFill.material.color.setHex(ratio > 0.5 ? 0x45e585 : ratio > 0.25 ? 0xf5b83d : 0xef4444)

    if (bot.hp <= 0) {
      bot.alive = false
      bot.respawnTimer = 3.5
      bot.fallAngle = 0
      bot.hpBg.visible = false
      bot.hpFill.visible = false
      for (const hm of bot.hitMeshes) hm.visible = false
      // Keep pivot visible briefly during fall-over by toggling only raycastability?
      // Better: keep meshes visible for fall animation, ignore !bot.alive in getBotHitMeshes().
      for (const hm of bot.hitMeshes) hm.visible = true
      return { hit: true, killed: true, botName: bot.name }
    }
    return { hit: true, killed: false, botName: bot.name }
  }

  function resetBots() {
    for (const bot of bots) {
      const [sx, sz] = bot.path[0]
      bot.hp = bot.maxHp
      bot.alive = true
      bot.respawnTimer = 0
      bot.flashTimer = 0
      bot.fallAngle = 0
      bot.pivot.rotation.x = 0
      bot.group.visible = true
      bot.group.position.set(sx, world.height(sx, sz) / METRES, sz)
      bot.hpBg.visible = false
      bot.hpFill.visible = false
      bot.torso.material.emissive.setHex(0)
      bot.head.material.emissive.setHex(0)
      bot.targetIdx = 1 % bot.path.length
    }
  }

  function getBotHitMeshes() {
    const out = []
    for (const b of bots) {
      if (b.alive) out.push(...b.hitMeshes)
    }
    return out
  }

  const eyeTmp = new T.Vector3()
  const dirTmp = new T.Vector3()

  function update(dt, playerPos, onPlayerHit) {
    // Update FX
    for (let i = tracers.length - 1; i >= 0; i--) {
      const tr = tracers[i]
      tr.life -= dt
      if (tr.life <= 0) {
        tr.line.removeFromParent()
        tr.line.geometry.dispose()
        tr.line.material.dispose()
        tracers.splice(i, 1)
      } else {
        tr.line.material.opacity = (tr.life / tr.maxLife) * 0.85
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i]
      sp.life -= dt
      if (sp.life <= 0) {
        sp.mesh.removeFromParent()
        sp.mesh.material.dispose()
        sparks.splice(i, 1)
      } else {
        sp.vel.y -= 9.8 * dt
        sp.mesh.position.addScaledVector(sp.vel, dt)
        sp.mesh.material.opacity = sp.life / 0.22
      }
    }

    // Update bots
    for (const bot of bots) {
      if (bot.flashTimer > 0) {
        bot.flashTimer -= dt
        if (bot.flashTimer <= 0) {
          bot.torso.material.emissive.setHex(0)
          bot.head.material.emissive.setHex(0)
        }
      }

      if (!bot.alive) {
        bot.fallAngle = Math.min(Math.PI * 0.48, bot.fallAngle + dt * 5.2)
        bot.pivot.rotation.x = -bot.fallAngle
        bot.respawnTimer -= dt
        if (bot.respawnTimer <= 0) {
          const [sx, sz] = bot.path[0]
          bot.hp = bot.maxHp
          bot.alive = true
          bot.fallAngle = 0
          bot.pivot.rotation.x = 0
          bot.group.position.set(sx, world.height(sx, sz) / METRES, sz)
          bot.targetIdx = 1 % bot.path.length
        }
        continue
      }

      const [tx, tz] = bot.path[bot.targetIdx]
      const dx = tx - bot.group.position.x
      const dz = tz - bot.group.position.z
      const dist = Math.hypot(dx, dz)

      if (dist < 0.25) {
        bot.targetIdx = (bot.targetIdx + 1) % bot.path.length
      } else {
        const step = Math.min(dist, bot.speed * dt)
        bot.group.position.x += (dx / dist) * step
        bot.group.position.z += (dz / dist) * step
        bot.group.position.y = world.height(bot.group.position.x, bot.group.position.z) / METRES
      }

      bot.walkPhase += dt * 7.5
      const swing = Math.sin(bot.walkPhase) * 0.38
      bot.legL.rotation.x = swing
      bot.legR.rotation.x = -swing

      if (playerPos) {
        bot.hpBg.lookAt(playerPos)
        bot.hpFill.lookAt(playerPos)
        const pdx = playerPos.x - bot.group.position.x
        const pdz = playerPos.z - bot.group.position.z
        const pDist = Math.hypot(pdx, pdz)

        if (combatBots && pDist < 55) {
          bot.pivot.rotation.y = Math.atan2(-pdx, -pdz)
          bot.fireCooldown -= dt
          if (bot.fireCooldown <= 0) {
            bot.fireCooldown = 0.85 + Math.random() * 0.9
            eyeTmp.set(bot.group.position.x, bot.group.position.y + 0.72, bot.group.position.z)
            dirTmp.subVectors(playerPos, eyeTmp)
            const targetDist = dirTmp.length()
            if (targetDist > 0.5) {
              dirTmp.normalize()
              losRay.set(eyeTmp, dirTmp)
              losRay.far = targetDist
              const blockedByCrate = losRay.intersectObjects(crateMeshes, false).length > 0
              if (!blockedByCrate) {
                const spread = 0.08
                const aim = dirTmp
                  .clone()
                  .add(new T.Vector3((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread * 0.6, (Math.random() - 0.5) * spread))
                  .normalize()
                const end = eyeTmp.clone().addScaledVector(aim, targetDist)
                spawnTracer(eyeTmp, end, 0xff5e4d)
                const hitChance = Math.max(0.18, 0.55 - targetDist * 0.008)
                if (Math.random() < hitChance) {
                  onPlayerHit?.(8 + Math.floor(Math.random() * 6))
                }
              }
            }
          }
        } else if (dist > 0.05) {
          bot.pivot.rotation.y = Math.atan2(-dx, -dz)
        }
      }
    }
  }

  function setVisible(on) {
    csGroup.visible = !!on
  }

  function setCombatBots(on) {
    combatBots = !!on
  }

  function getZone() {
    return ZONES[currentZoneKey]
  }

  function getCrateColliders() {
    return crateColliders
  }

  function getCrateMeshes() {
    return crateMeshes
  }

  return {
    group: csGroup,
    setZone,
    setVisible,
    setCombatBots,
    getZone,
    getCrateColliders,
    getBotHitMeshes,
    getCrateMeshes,
    damageBot,
    resetBots,
    spawnTracer,
    spawnImpact,
    spawnBulletHole,
    update,
  }
}
