import * as T from 'three'

export const WEAPONS = {
  ak47: {
    id: 'ak47',
    slot: 1,
    name: 'AK-47',
    label: 'AK-47',
    mode: 'auto',
    rpm: 600,
    magSize: 30,
    reserveMax: 90,
    reloadTime: 2.05,
    damage: 36,
    headshotMult: 3.2,
    moveSpeed: 5.6,
    spreadBase: 0.0045,
    spreadMove: 0.032,
    spreadAir: 0.065,
    recoilPitch: 0.024,
    recoilYaw: 0.009,
    range: 220,
  },
  usps: {
    id: 'usps',
    slot: 2,
    name: 'USP-S',
    label: 'USP-S 消音',
    mode: 'semi',
    rpm: 380,
    magSize: 12,
    reserveMax: 48,
    reloadTime: 1.45,
    damage: 34,
    headshotMult: 3.1,
    moveSpeed: 6.3,
    spreadBase: 0.0022,
    spreadMove: 0.018,
    spreadAir: 0.045,
    recoilPitch: 0.015,
    recoilYaw: 0.005,
    range: 160,
  },
  knife: {
    id: 'knife',
    slot: 3,
    name: '战术匕首',
    label: '战术匕首',
    mode: 'melee',
    rpm: 140,
    magSize: 0,
    reserveMax: 0,
    reloadTime: 0,
    damage: 55,
    headshotMult: 2.0,
    moveSpeed: 7.4,
    spreadBase: 0,
    spreadMove: 0,
    spreadAir: 0,
    recoilPitch: 0,
    recoilYaw: 0,
    range: 3.2,
  },
}

const { clamp } = T.MathUtils

function box(w, h, d, material) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), material)
  return m
}

function cyl(rTop, rBot, len, seg, material) {
  const m = new T.Mesh(new T.CylinderGeometry(rTop, rBot, len, seg), material)
  m.rotation.x = Math.PI / 2
  return m
}

export function createViewmodel() {
  const vmScene = new T.Scene()
  const vmCamera = new T.PerspectiveCamera(62, innerWidth / innerHeight, 0.01, 10)
  vmScene.add(vmCamera)

  const hemi = new T.HemisphereLight(0xe5f3ff, 0x3b332b, 1.3)
  const key = new T.DirectionalLight(0xfff0da, 2.2)
  key.position.set(1.5, 2.4, 1.2)
  const rim = new T.DirectionalLight(0x9ed3ff, 0.85)
  rim.position.set(-2.0, 0.5, -1.5)
  vmScene.add(hemi, key, rim)

  const root = new T.Group()
  vmCamera.add(root)

  const mats = {
    gunmetal: new T.MeshStandardMaterial({ color: 0x262b30, metalness: 0.72, roughness: 0.34 }),
    darkSteel: new T.MeshStandardMaterial({ color: 0x16191c, metalness: 0.68, roughness: 0.44 }),
    wood: new T.MeshStandardMaterial({ color: 0x7b4927, metalness: 0.05, roughness: 0.68 }),
    woodDark: new T.MeshStandardMaterial({ color: 0x5c341b, metalness: 0.04, roughness: 0.74 }),
    polymer: new T.MeshStandardMaterial({ color: 0x1f2226, metalness: 0.15, roughness: 0.78 }),
    sleeve: new T.MeshStandardMaterial({ color: 0x2b363e, metalness: 0.05, roughness: 0.85 }),
    glove: new T.MeshStandardMaterial({ color: 0x1b1e21, metalness: 0.08, roughness: 0.8 }),
    blade: new T.MeshStandardMaterial({ color: 0xcfd8df, metalness: 0.9, roughness: 0.2 }),
    flash: new T.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.92, depthWrite: false }),
  }

  const flashLight = new T.PointLight(0xffb85c, 0, 2.5, 2)
  vmScene.add(flashLight)

  function buildFlashMesh(scale = 1) {
    const g = new T.Group()
    const p1 = new T.Mesh(new T.BoxGeometry(0.085 * scale, 0.014 * scale, 0.014 * scale), mats.flash)
    const p2 = new T.Mesh(new T.BoxGeometry(0.014 * scale, 0.085 * scale, 0.014 * scale), mats.flash)
    const p3 = new T.Mesh(new T.BoxGeometry(0.06 * scale, 0.012 * scale, 0.012 * scale), mats.flash)
    p3.rotation.z = Math.PI / 4
    const p4 = new T.Mesh(new T.BoxGeometry(0.06 * scale, 0.012 * scale, 0.012 * scale), mats.flash)
    p4.rotation.z = -Math.PI / 4
    g.add(p1, p2, p3, p4)
    g.visible = false
    return g
  }

  // --- AK-47 ---
  const ak = new T.Group()
  ak.position.set(0.23, -0.21, -0.44)
  const akReceiver = box(0.044, 0.068, 0.24, mats.gunmetal)
  const akDustCover = box(0.04, 0.022, 0.21, mats.darkSteel)
  akDustCover.position.set(0, 0.04, 0.01)
  const akStock = box(0.036, 0.072, 0.23, mats.wood)
  akStock.position.set(0, -0.016, 0.22)
  akStock.rotation.x = 0.08
  const akHandguard = box(0.046, 0.046, 0.19, mats.woodDark)
  akHandguard.position.set(0, 0.004, -0.21)
  const akBarrel = cyl(0.009, 0.009, 0.29, 10, mats.darkSteel)
  akBarrel.position.set(0, 0.012, -0.39)
  const akGasTube = cyl(0.007, 0.007, 0.17, 8, mats.gunmetal)
  akGasTube.position.set(0, 0.029, -0.24)
  const akFrontSight = box(0.01, 0.026, 0.014, mats.darkSteel)
  akFrontSight.position.set(0, 0.03, -0.48)
  const akRearSight = box(0.024, 0.014, 0.02, mats.darkSteel)
  akRearSight.position.set(0, 0.056, -0.08)
  const akGrip = box(0.03, 0.09, 0.038, mats.woodDark)
  akGrip.position.set(0, -0.066, 0.068)
  akGrip.rotation.x = -0.28
  const akMagTop = box(0.032, 0.085, 0.058, mats.darkSteel)
  akMagTop.position.set(0, -0.068, -0.055)
  akMagTop.rotation.x = 0.2
  const akMagBot = box(0.032, 0.08, 0.054, mats.darkSteel)
  akMagBot.position.set(0, -0.138, -0.08)
  akMagBot.rotation.x = 0.44
  const akArm = box(0.068, 0.068, 0.26, mats.sleeve)
  akArm.position.set(-0.12, -0.09, -0.05)
  akArm.rotation.set(0.24, -0.42, 0)
  const akHand = box(0.052, 0.048, 0.064, mats.glove)
  akHand.position.set(-0.015, -0.028, -0.19)
  const akMuzzle = new T.Object3D()
  akMuzzle.position.set(0, 0.012, -0.54)
  const akFlash = buildFlashMesh(1.15)
  akMuzzle.add(akFlash)
  ak.add(akReceiver, akDustCover, akStock, akHandguard, akBarrel, akGasTube, akFrontSight, akRearSight, akGrip, akMagTop, akMagBot, akArm, akHand, akMuzzle)

  // --- USP-S ---
  const usp = new T.Group()
  usp.position.set(0.2, -0.19, -0.38)
  const uspSlide = box(0.03, 0.032, 0.19, mats.gunmetal)
  uspSlide.position.set(0, 0.018, -0.02)
  const uspFrame = box(0.028, 0.022, 0.17, mats.polymer)
  uspFrame.position.set(0, -0.006, -0.01)
  const uspGrip = box(0.028, 0.09, 0.042, mats.polymer)
  uspGrip.position.set(0, -0.056, 0.045)
  uspGrip.rotation.x = -0.22
  const uspSup = cyl(0.016, 0.016, 0.17, 12, mats.darkSteel)
  uspSup.position.set(0, 0.014, -0.195)
  const uspSight = box(0.008, 0.009, 0.01, mats.darkSteel)
  uspSight.position.set(0, 0.038, -0.1)
  const uspHand = box(0.05, 0.055, 0.11, mats.glove)
  uspHand.position.set(0.01, -0.058, 0.085)
  const uspMuzzle = new T.Object3D()
  uspMuzzle.position.set(0, 0.014, -0.29)
  const uspFlash = buildFlashMesh(0.45)
  uspMuzzle.add(uspFlash)
  usp.add(uspSlide, uspFrame, uspGrip, uspSup, uspSight, uspHand, uspMuzzle)

  // --- Tactical Knife ---
  const knife = new T.Group()
  knife.position.set(0.22, -0.2, -0.34)
  knife.rotation.set(-0.15, 0.35, 0.28)
  const kHandle = cyl(0.015, 0.014, 0.11, 10, mats.polymer)
  kHandle.position.set(0, 0, 0.02)
  const kGuard = box(0.042, 0.014, 0.012, mats.darkSteel)
  kGuard.position.set(0, 0.004, -0.038)
  const kBlade = box(0.005, 0.028, 0.16, mats.blade)
  kBlade.position.set(0, 0.006, -0.12)
  const kTip = new T.Mesh(new T.ConeGeometry(0.014, 0.045, 4), mats.blade)
  kTip.rotation.x = -Math.PI / 2
  kTip.scale.set(0.32, 1, 1)
  kTip.position.set(0, 0.006, -0.215)
  const kHand = box(0.052, 0.054, 0.11, mats.glove)
  kHand.position.set(0.01, -0.01, 0.05)
  const kMuzzle = new T.Object3D()
  kMuzzle.position.set(0, 0, -0.22)
  knife.add(kHandle, kGuard, kBlade, kTip, kHand, kMuzzle)

  const models = {
    ak47: { group: ak, basePos: ak.position.clone(), baseRot: ak.rotation.clone(), muzzle: akMuzzle, flash: akFlash },
    usps: { group: usp, basePos: usp.position.clone(), baseRot: usp.rotation.clone(), muzzle: uspMuzzle, flash: uspFlash },
    knife: { group: knife, basePos: knife.position.clone(), baseRot: knife.rotation.clone(), muzzle: kMuzzle, flash: null },
  }

  for (const m of Object.values(models)) {
    m.group.visible = false
    root.add(m.group)
  }

  let currentId = 'ak47'
  let bobPhase = 0
  let kickZ = 0
  let kickPitch = 0
  let flashTimer = 0
  let slashTimer = 0
  let reloadTimer = 0
  let reloadDuration = 1.5
  let inspectTimer = 0
  let swayX = 0
  let swayY = 0
  let equipDrop = 0

  function select(id) {
    if (!models[id]) return
    currentId = id
    for (const [k, m] of Object.entries(models)) {
      m.group.visible = k === id
      if (m.flash) m.flash.visible = false
    }
    equipDrop = 0.14
    reloadTimer = 0
    inspectTimer = 0
    slashTimer = 0
    kickZ = 0
    kickPitch = 0
  }

  select('ak47')

  function triggerShot(id) {
    if (id === 'knife') {
      slashTimer = 0.24
    } else {
      kickZ = id === 'ak47' ? 0.052 : 0.036
      kickPitch = id === 'ak47' ? 0.12 : 0.09
      flashTimer = id === 'ak47' ? 0.048 : 0.03
      const m = models[currentId]
      if (m.flash) {
        m.flash.visible = true
        m.flash.rotation.z = Math.random() * Math.PI
      }
      flashLight.intensity = id === 'ak47' ? 2.4 : 0.7
    }
  }

  function triggerReload(duration) {
    reloadDuration = Math.max(0.4, duration)
    reloadTimer = reloadDuration
    inspectTimer = 0
  }

  function triggerInspect() {
    if (reloadTimer > 0) return
    inspectTimer = 1.35
  }

  function setLighting(sunset) {
    key.color.set(sunset ? 0xffb36c : 0xfff0da)
    key.intensity = sunset ? 2.4 : 2.1
    hemi.intensity = sunset ? 1.05 : 1.3
  }

  function resize() {
    vmCamera.aspect = innerWidth / innerHeight
    vmCamera.updateProjectionMatrix()
  }

  function update(dt, state = {}) {
    const { speedRatio = 0, grounded = true, crouching = false, mouseDx = 0, mouseDy = 0 } = state
    const m = models[currentId]

    if (flashTimer > 0) {
      flashTimer -= dt
      if (flashTimer <= 0) {
        if (m.flash) m.flash.visible = false
        flashLight.intensity = 0
      } else {
        flashLight.position.set(m.basePos.x, m.basePos.y + 0.02, m.basePos.z - 0.4)
      }
    }

    kickZ *= Math.exp(-dt * 24)
    kickPitch *= Math.exp(-dt * 20)
    equipDrop *= Math.exp(-dt * 15)

    swayX += (clamp(-mouseDx * 0.00055, -0.028, 0.028) - swayX) * Math.min(1, dt * 16)
    swayY += (clamp(mouseDy * 0.00055, -0.028, 0.028) - swayY) * Math.min(1, dt * 16)

    if (grounded && speedRatio > 0.06) {
      bobPhase += dt * (6.2 + speedRatio * 5.2)
    } else {
      bobPhase += dt * 1.4
    }

    const bobAmp = grounded ? (0.002 + speedRatio * 0.011) : 0.002
    const bobX = Math.cos(bobPhase) * bobAmp
    const bobY = Math.abs(Math.sin(bobPhase)) * bobAmp * -1.1

    let reloadY = 0
    let reloadRotX = 0
    let reloadRotZ = 0
    if (reloadTimer > 0) {
      reloadTimer = Math.max(0, reloadTimer - dt)
      const p = 1 - reloadTimer / reloadDuration
      const dip = Math.sin(p * Math.PI)
      reloadY = -0.14 * dip
      reloadRotX = -0.52 * dip
      reloadRotZ = 0.25 * dip
    }

    let inspectRotY = 0
    let inspectRotZ = 0
    if (inspectTimer > 0) {
      inspectTimer = Math.max(0, inspectTimer - dt)
      const s = Math.sin((1 - inspectTimer / 1.35) * Math.PI)
      inspectRotY = 0.65 * s
      inspectRotZ = -0.24 * s
    }

    let slashZ = 0
    let slashRotX = 0
    let slashRotY = 0
    if (slashTimer > 0) {
      slashTimer = Math.max(0, slashTimer - dt)
      const s = Math.sin((1 - slashTimer / 0.24) * Math.PI)
      slashZ = -0.18 * s
      slashRotX = -0.65 * s
      slashRotY = 0.72 * s
    }

    m.group.position.set(
      m.basePos.x + bobX + swayX,
      m.basePos.y + bobY + swayY - equipDrop + reloadY - (crouching ? 0.012 : 0),
      m.basePos.z + kickZ + slashZ,
    )
    m.group.rotation.set(
      m.baseRot.x + kickPitch + reloadRotX + slashRotX,
      m.baseRot.y + inspectRotY + slashRotY,
      m.baseRot.z + reloadRotZ + inspectRotZ - swayX * 1.4,
    )
    vmCamera.updateMatrixWorld(true)
  }

  function render(renderer) {
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(vmScene, vmCamera)
    renderer.autoClear = true
  }

  const tmpLocal = new T.Vector3()
  function getMuzzleWorld(mainCamera, out = new T.Vector3()) {
    const m = models[currentId]
    m.group.updateMatrixWorld(true)
    m.muzzle.getWorldPosition(tmpLocal)
    out.copy(tmpLocal).applyMatrix4(mainCamera.matrixWorld)
    return out
  }

  return {
    select,
    triggerShot,
    triggerReload,
    triggerInspect,
    setLighting,
    resize,
    update,
    render,
    getMuzzleWorld,
  }
}
