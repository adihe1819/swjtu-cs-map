import * as T from 'three'
import { METRES } from '../scale.js'

export const ZONES = {
  library: {
    key: 'library',
    name: '图书馆广场 · A点',
    short: '图书馆 A点',
    siteMark: { x: 0, z: -54, text: 'A' },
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
      { name: 'T · 犀湖左翼', path: [[-14, -52], [-18, -42]], speed: 2.1 },
      { name: 'T · 犀湖右翼', path: [[14, -52], [18, -42]], speed: 2.1 },
      { name: 'T · 图书馆台阶', path: [[-10, -36], [10, -36]], speed: 2.3 },
      { name: 'T · 西侧包抄', path: [[-20, -58], [-12, -68]], speed: 1.9 },
      { name: 'T · 东侧架点', path: [[20, -58], [12, -68]], speed: 1.9 },
    ],
  },
  southgate: {
    key: 'southgate',
    name: '南门大道 · B点',
    short: '南门 B点',
    siteMark: { x: 506, z: -113, text: 'B' },
    spawn: { x: 526, z: -113, lookX: 490, lookZ: -113 },
    crates: [
      { x: 506, z: -108, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'B' },
      { x: 506, z: -118, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'B' },
      { x: 490, z: -113, w: 1.2, h: 1.2, d: 2.4, style: 'steel' },
      { x: 478, z: -106, w: 1.5, h: 1.6, d: 1.5, style: 'wood' },
      { x: 478, z: -120, w: 1.5, h: 1.6, d: 1.5, style: 'wood' },
    ],
    bots: [
      { name: 'T · 南门前点', path: [[504, -113], [496, -104]], speed: 2.0 },
      { name: 'T · B点右翼', path: [[496, -122], [490, -113]], speed: 2.1 },
      { name: 'T · 机车外侧', path: [[476, -113], [468, -102]], speed: 2.2 },
      { name: 'T · 南大道远端', path: [[468, -124], [476, -113]], speed: 2.0 },
      { name: 'T · B点协防', path: [[496, -104], [496, -122]], speed: 1.9 },
    ],
  },
  teaching2: {
    key: 'teaching2',
    name: '二教前广场 · 中路',
    short: '二教 中路',
    siteMark: { x: 210, z: -74, text: 'MID' },
    spawn: { x: 210, z: -82, lookX: 210, lookZ: -62 },
    crates: [
      { x: 204, z: -74, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'M' },
      { x: 216, z: -74, w: 1.5, h: 1.45, d: 1.5, style: 'wood', label: 'M' },
      { x: 210, z: -68, w: 2.2, h: 1.1, d: 1.1, style: 'steel' },
    ],
    bots: [
      { name: 'T · 二教西侧', path: [[198, -76], [196, -64]], speed: 2.1 },
      { name: 'T · 二教东侧', path: [[222, -76], [224, -64]], speed: 2.1 },
      { name: 'T · 门厅前横移', path: [[196, -64], [224, -64]], speed: 2.4 },
      { name: 'T · 连廊侦察', path: [[202, -62], [218, -62]], speed: 2.0 },
      { name: 'T · 中路前压', path: [[210, -72], [210, -62]], speed: 1.85 },
    ],
  },
}

function makeCrateTexture(style, label = '', tex = null) {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const g = canvas.getContext('2d')

  if (style === 'steel') {
    g.fillStyle = '#333f48'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#1b2228'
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
    g.fillStyle = '#475661'
    g.fillRect(22, 22, 212, 186)
    g.strokeStyle = '#253038'
    g.lineWidth = 4
    g.strokeRect(32, 32, 192, 166)
  } else {
    if (tex?.woodDiff?.image) {
      g.drawImage(tex.woodDiff.image, 0, 0, 256, 256)
      g.fillStyle = 'rgba(120, 82, 42, 0.25)'
      g.fillRect(0, 0, 256, 256)
    } else {
      g.fillStyle = '#b48752'
      g.fillRect(0, 0, 256, 256)
      g.fillStyle = '#a27441'
      for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 3)
    }
    g.strokeStyle = '#4c341d'
    g.lineWidth = 16
    g.strokeRect(8, 8, 240, 240)
    g.beginPath()
    g.moveTo(16, 16)
    g.lineTo(240, 240)
    g.stroke()

    if (label) {
      g.fillStyle = 'rgba(195, 42, 32, 0.92)'
      g.font = 'bold 118px Arial, sans-serif'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText(label, 128, 134)
    }
  }

  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}

function makeSiteDecalTexture(text) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  g.clearRect(0, 0, 256, 256)
  g.strokeStyle = 'rgba(218, 56, 44, 0.72)'
  g.lineWidth = 10
  g.setLineDash([24, 12])
  g.strokeRect(14, 14, 228, 228)
  g.setLineDash([])
  g.fillStyle = 'rgba(218, 56, 44, 0.78)'
  g.font = `bold ${text.length > 1 ? 82 : 136}px Arial, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(text, 128, 134)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

export function createArena(scene, world, tex = null) {
  const csGroup = new T.Group()
  csGroup.name = 'CS对战层'
  csGroup.userData.dynamic = true
  csGroup.visible = false
  scene.add(csGroup)

  const crateLayer = new T.Group()
  const botLayer = new T.Group()
  const fxLayer = new T.Group()
  csGroup.add(crateLayer, botLayer, fxLayer)

  // Planted C4 prop
  const c4Group = new T.Group()
  const c4Body = new T.Mesh(
    new T.BoxGeometry(0.18, 0.08, 0.13),
    new T.MeshStandardMaterial({ color: 0x3f4c36, roughness: 0.7 }),
  )
  const c4Pad = new T.Mesh(
    new T.BoxGeometry(0.08, 0.015, 0.06),
    new T.MeshStandardMaterial({ color: 0x1e242a, roughness: 0.4 }),
  )
  c4Pad.position.set(0, 0.045, 0)
  const c4LedMat = new T.MeshBasicMaterial({ color: 0xff2222 })
  const c4Led = new T.Mesh(new T.SphereGeometry(0.018, 8, 8), c4LedMat)
  c4Led.position.set(0.055, 0.055, -0.025)
  c4Group.add(c4Body, c4Pad, c4Led)
  c4Group.visible = false
  csGroup.add(c4Group)

  const texCache = new Map()
  const ironFrameMat = new T.MeshStandardMaterial({ color: 0x24292e, roughness: 0.45, metalness: 0.7 })

  function crateMaterial(style, label = '') {
    const key = `${style}:${label}`
    if (!texCache.has(key)) {
      const map = makeCrateTexture(style, label, tex)
      const mat = new T.MeshStandardMaterial({
        map,
        roughness: style === 'steel' ? 0.4 : 0.82,
        metalness: style === 'steel' ? 0.65 : 0.06,
      })
      if (style === 'wood' && tex?.woodNorm) {
        mat.normalMap = tex.woodNorm
        mat.normalScale = new T.Vector2(0.75, 0.75)
      }
      texCache.set(key, mat)
    }
    return texCache.get(key)
  }

  const botMats = {
    body: new T.MeshStandardMaterial({ color: 0x454138, roughness: 0.8 }),
    armor: new T.MeshStandardMaterial({ color: 0x22262a, roughness: 0.6, metalness: 0.12 }),
    pouch: new T.MeshStandardMaterial({ color: 0x5c4c36, roughness: 0.82 }),
    head: new T.MeshStandardMaterial({ color: 0xd5a988, roughness: 0.7 }),
    helmet: new T.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.5, metalness: 0.2 }),
    visor: new T.MeshStandardMaterial({ color: 0x16242f, roughness: 0.16, metalness: 0.85 }),
    gun: new T.MeshStandardMaterial({ color: 0x171a1d, roughness: 0.36, metalness: 0.72 }),
    gunWood: new T.MeshStandardMaterial({ color: 0x6f3c1e, roughness: 0.62 }),
    muzzle: new T.MeshBasicMaterial({ color: 0xffd27a }),
    c4Pack: new T.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }),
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
  let roundMode = true
  let crateColliders = []
  let crateMeshes = []
  let bots = []
  const tracers = []
  const sparks = []
  const holes = []
  const losRay = new T.Raycaster()

  let liveElapsed = 0
  const c4 = {
    planted: false,
    defused: false,
    exploded: false,
    pos: new T.Vector3(),
    timer: 35.0,
    beepAccum: 0,
    plantHold: 0,
  }

  function clearGroup(g) {
    while (g.children.length) {
      g.remove(g.children[0])
    }
  }

  function buildBot(cfg, idx) {
    const group = new T.Group()
    const pivot = new T.Group()
    group.add(pivot)

    const torso = new T.Mesh(new T.BoxGeometry(0.26, 0.34, 0.17), botMats.armor.clone())
    torso.position.y = 0.62
    torso.castShadow = true
    torso.receiveShadow = true
    torso.userData = { botId: idx, hitZone: 'body' }

    const pouchL = new T.Mesh(new T.BoxGeometry(0.075, 0.09, 0.04), botMats.pouch)
    pouchL.position.set(-0.07, 0.56, -0.095)
    const pouchR = new T.Mesh(new T.BoxGeometry(0.075, 0.09, 0.04), botMats.pouch)
    pouchR.position.set(0.07, 0.56, -0.095)

    const padL = new T.Mesh(new T.BoxGeometry(0.08, 0.07, 0.12), botMats.armor)
    padL.position.set(-0.165, 0.75, 0)
    const padR = new T.Mesh(new T.BoxGeometry(0.08, 0.07, 0.12), botMats.armor)
    padR.position.set(0.165, 0.75, 0)

    const c4Pack = new T.Mesh(new T.BoxGeometry(0.16, 0.18, 0.07), botMats.c4Pack)
    c4Pack.position.set(0, 0.63, 0.12)
    c4Pack.visible = false

    const head = new T.Mesh(new T.SphereGeometry(0.095, 12, 10), botMats.head.clone())
    head.position.y = 0.89
    head.castShadow = true
    head.userData = { botId: idx, hitZone: 'head' }

    const helmet = new T.Mesh(
      new T.SphereGeometry(0.107, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      botMats.helmet,
    )
    helmet.position.y = 0.9
    helmet.userData = { botId: idx, hitZone: 'head' }

    const visor = new T.Mesh(new T.BoxGeometry(0.135, 0.042, 0.04), botMats.visor)
    visor.position.set(0, 0.895, -0.085)
    visor.userData = { botId: idx, hitZone: 'head' }

    const legL = new T.Mesh(new T.BoxGeometry(0.095, 0.44, 0.105), botMats.body)
    legL.position.set(-0.07, 0.22, 0)
    legL.castShadow = true
    legL.userData = { botId: idx, hitZone: 'body' }

    const legR = new T.Mesh(new T.BoxGeometry(0.095, 0.44, 0.105), botMats.body)
    legR.position.set(0.07, 0.22, 0)
    legR.castShadow = true
    legR.userData = { botId: idx, hitZone: 'body' }

    const kneeL = new T.Mesh(new T.BoxGeometry(0.102, 0.07, 0.04), botMats.armor)
    kneeL.position.set(0, 0.02, -0.05)
    legL.add(kneeL)
    const kneeR = new T.Mesh(new T.BoxGeometry(0.102, 0.07, 0.04), botMats.armor)
    kneeR.position.set(0, 0.02, -0.05)
    legR.add(kneeR)

    const armL = new T.Mesh(new T.BoxGeometry(0.075, 0.3, 0.075), botMats.body)
    armL.position.set(-0.17, 0.62, -0.07)
    armL.rotation.x = 0.72
    armL.userData = { botId: idx, hitZone: 'body' }

    const armR = new T.Mesh(new T.BoxGeometry(0.075, 0.3, 0.075), botMats.body)
    armR.position.set(0.17, 0.62, -0.07)
    armR.rotation.x = 0.72
    armR.userData = { botId: idx, hitZone: 'body' }

    const gunGroup = new T.Group()
    gunGroup.position.set(0.06, 0.64, -0.22)
    const gunBody = new T.Mesh(new T.BoxGeometry(0.036, 0.048, 0.26), botMats.gun)
    const gunHandguard = new T.Mesh(new T.BoxGeometry(0.04, 0.04, 0.14), botMats.gunWood)
    gunHandguard.position.set(0, 0, -0.15)
    const gunBarrel = new T.Mesh(new T.BoxGeometry(0.016, 0.016, 0.2), botMats.gun)
    gunBarrel.position.set(0, 0.012, -0.27)
    const gunMag = new T.Mesh(new T.BoxGeometry(0.026, 0.1, 0.045), botMats.gun)
    gunMag.position.set(0, -0.06, -0.04)
    gunMag.rotation.x = 0.24
    const botFlash = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.06), botMats.muzzle)
    botFlash.position.set(0, 0.012, -0.38)
    botFlash.visible = false
    gunGroup.add(gunBody, gunHandguard, gunBarrel, gunMag, botFlash)

    const hpBg = new T.Mesh(
      new T.PlaneGeometry(0.38, 0.045),
      new T.MeshBasicMaterial({ color: 0x0b1116, transparent: true, opacity: 0.7, side: T.DoubleSide }),
    )
    hpBg.position.set(0, 1.14, 0)
    const hpFill = new T.Mesh(
      new T.PlaneGeometry(0.36, 0.03),
      new T.MeshBasicMaterial({ color: 0x45e585, side: T.DoubleSide }),
    )
    hpFill.position.set(0, 1.14, 0.002)
    hpBg.visible = false
    hpFill.visible = false

    pivot.add(torso, pouchL, pouchR, padL, padR, c4Pack, head, helmet, visor, legL, legR, armL, armR, gunGroup)
    group.add(hpBg, hpFill)
    botLayer.add(group)

    const [sx, sz] = cfg.path[0]
    const sy = world.height(sx, sz) / METRES
    group.position.set(sx, sy, sz)

    const hitMeshes = [torso, head, helmet, visor, legL, legR, armL, armR]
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
      c4Pack,
      botFlash,
      hpBg,
      hpFill,
      hitMeshes,
      hp: 100,
      maxHp: 100,
      alive: true,
      isCarrier: false,
      respawnTimer: 0,
      flashTimer: 0,
      muzzleTimer: 0,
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

    if (zone.siteMark) {
      const m = zone.siteMark
      const decalMat = new T.MeshBasicMaterial({
        map: makeSiteDecalTexture(m.text),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
      const decal = new T.Mesh(new T.PlaneGeometry(4.2, 4.2), decalMat)
      decal.rotation.x = -Math.PI / 2
      decal.position.set(m.x, world.height(m.x, m.z) / METRES + 0.012, m.z)
      crateLayer.add(decal)
    }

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

      if (c.style === 'wood') {
        const cap = new T.Mesh(new T.BoxGeometry(c.w + 0.03, 0.05, c.d + 0.03), ironFrameMat)
        cap.position.set(c.x, baseH / METRES + hWorld - 0.025, c.z)
        crateLayer.add(cap)
      }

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
      bots.push(buildBot(cfg, idx))
    })

    resetC4()
    return zone
  }

  function resetC4() {
    c4.planted = false
    c4.defused = false
    c4.exploded = false
    c4.timer = 35.0
    c4.beepAccum = 0
    c4.plantHold = 0
    liveElapsed = 0
    c4Group.visible = false
  }

  function startRound(zoneKey, isRoundMode) {
    roundMode = !!isRoundMode
    if (zoneKey && zoneKey !== currentZoneKey) {
      setZone(zoneKey)
    } else {
      resetBots()
      resetC4()
    }
    bots.forEach((b, i) => {
      b.isCarrier = roundMode && i === 0
      b.c4Pack.visible = b.isCarrier
    })
  }

  function plantC4AtSite() {
    const zone = ZONES[currentZoneKey] || ZONES.library
    const mark = zone.siteMark || { x: zone.spawn.x, z: zone.spawn.z }
    const py = world.height(mark.x, mark.z) / METRES
    c4.planted = true
    c4.defused = false
    c4.exploded = false
    c4.timer = 35.0
    c4.beepAccum = 0
    c4.pos.set(mark.x, py + 0.04, mark.z)
    c4Group.position.copy(c4.pos)
    c4Group.visible = true
    for (const b of bots) {
      b.isCarrier = false
      b.c4Pack.visible = false
    }
  }

  function defuseC4() {
    if (!c4.planted || c4.defused) return false
    c4.defused = true
    c4LedMat.color.setHex(0x38bdf8)
    return true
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
      bot.respawnTimer = 3.0
      bot.fallAngle = 0
      bot.botFlash.visible = false
      bot.hpBg.visible = false
      bot.hpFill.visible = false
      return { hit: true, killed: true, botName: bot.name }
    }
    return { hit: true, killed: false, botName: bot.name }
  }

  function resetBots() {
    for (let i = 0; i < bots.length; i++) {
      const bot = bots[i]
      const [sx, sz] = bot.path[0]
      bot.hp = bot.maxHp
      bot.alive = true
      bot.respawnTimer = 0
      bot.flashTimer = 0
      bot.muzzleTimer = 0
      bot.botFlash.visible = false
      bot.fallAngle = 0
      bot.pivot.rotation.x = 0
      bot.group.visible = true
      bot.group.position.set(sx, world.height(sx, sz) / METRES, sz)
      bot.hpBg.visible = false
      bot.hpFill.visible = false
      bot.torso.material.emissive.setHex(0)
      bot.head.material.emissive.setHex(0)
      bot.targetIdx = 1 % bot.path.length
      bot.fireCooldown = 0.9 + Math.random() * 1.1
    }
  }

  function getBotHitMeshes() {
    const out = []
    for (const b of bots) {
      if (b.alive) out.push(...b.hitMeshes)
    }
    return out
  }

  function getAliveBotCount() {
    let n = 0
    for (const b of bots) if (b.alive) n++
    return n
  }

  function getTotalBotCount() {
    return bots.length
  }

  function getC4State() {
    return {
      planted: c4.planted,
      defused: c4.defused,
      exploded: c4.exploded,
      pos: c4.pos,
      timer: c4.timer,
      carrierAlive: bots.some(b => b.alive && b.isCarrier),
    }
  }

  const eyeTmp = new T.Vector3()
  const dirTmp = new T.Vector3()

  function update(dt, playerPos, callbacks = {}) {
    const { canFight = true, onPlayerHit, onC4Planted, onC4Beep, onC4Explode } = callbacks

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

    if (canFight && roundMode) {
      liveElapsed += dt
    }

    // Planted C4 countdown & accelerating beep
    if (c4.planted && !c4.defused && !c4.exploded) {
      c4.timer = Math.max(0, c4.timer - dt)
      const interval = Math.max(0.18, Math.min(1.0, 0.18 + (c4.timer / 35.0) * 0.82))
      c4.beepAccum += dt
      c4LedMat.color.setHex(c4.beepAccum < interval * 0.28 ? 0xff2a2a : 0x450a0a)
      if (c4.beepAccum >= interval) {
        c4.beepAccum = 0
        onC4Beep?.(c4.timer < 10)
      }
      if (c4.timer <= 0) {
        c4.exploded = true
        c4Group.visible = false
        onC4Explode?.(c4.pos)
      }
    }

    const zone = ZONES[currentZoneKey] || ZONES.library
    const siteX = zone.siteMark?.x ?? zone.spawn.x
    const siteZ = zone.siteMark?.z ?? zone.spawn.z

    for (const bot of bots) {
      if (bot.flashTimer > 0) {
        bot.flashTimer -= dt
        if (bot.flashTimer <= 0) {
          bot.torso.material.emissive.setHex(0)
          bot.head.material.emissive.setHex(0)
        }
      }
      if (bot.muzzleTimer > 0) {
        bot.muzzleTimer -= dt
        if (bot.muzzleTimer <= 0) bot.botFlash.visible = false
      }

      if (!bot.alive) {
        bot.fallAngle = Math.min(Math.PI * 0.48, bot.fallAngle + dt * 5.2)
        bot.pivot.rotation.x = -bot.fallAngle
        if (!roundMode) {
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
        }
        continue
      }

      if (canFight) {
        let tx
        let tz
        let plantingHere = false
        if (roundMode && bot.isCarrier && !c4.planted && liveElapsed > 8.0) {
          tx = siteX
          tz = siteZ
          if (Math.hypot(tx - bot.group.position.x, tz - bot.group.position.z) < 2.2) {
            plantingHere = true
          }
        } else {
          ;[tx, tz] = bot.path[bot.targetIdx]
        }

        if (plantingHere) {
          bot.legL.rotation.x = 0
          bot.legR.rotation.x = 0
          c4.plantHold += dt
          if (c4.plantHold >= 2.4) {
            plantC4AtSite()
            onC4Planted?.()
          }
        } else {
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

          if (dist > 0.05 && (!roundMode || !playerPos)) {
            bot.pivot.rotation.y = Math.atan2(-dx, -dz)
          }
        }
      }

      if (playerPos) {
        bot.hpBg.lookAt(playerPos)
        bot.hpFill.lookAt(playerPos)
        const pdx = playerPos.x - bot.group.position.x
        const pdz = playerPos.z - bot.group.position.z
        const pDist = Math.hypot(pdx, pdz)

        if (canFight && roundMode && pDist < 55) {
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
                bot.botFlash.visible = true
                bot.muzzleTimer = 0.06
                const spread = 0.08
                const aim = dirTmp
                  .clone()
                  .add(new T.Vector3((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread * 0.6, (Math.random() - 0.5) * spread))
                  .normalize()
                const end = eyeTmp.clone().addScaledVector(aim, targetDist)
                spawnTracer(eyeTmp, end, 0xff5e4d)
                const hitChance = Math.max(0.16, 0.48 - targetDist * 0.007)
                if (Math.random() < hitChance) {
                  onPlayerHit?.(8 + Math.floor(Math.random() * 6))
                }
              }
            }
          }
        }
      }
    }
  }

  function setVisible(on) {
    csGroup.visible = !!on
  }

  function setRoundMode(on) {
    roundMode = !!on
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
    setRoundMode,
    startRound,
    defuseC4,
    getZone,
    getCrateColliders,
    getBotHitMeshes,
    getCrateMeshes,
    getAliveBotCount,
    getTotalBotCount,
    getC4State,
    damageBot,
    resetBots,
    spawnTracer,
    spawnImpact,
    spawnBulletHole,
    update,
  }
}
