import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import ak47ModelUrl from '../assets/models/ak47.glb?url'

function akSprayPattern() {
  const dy = [0, 0.30, 0.40, 0.55, 0.65, 0.65, 0.55, 0.40, 0.28, 0.22, 0.07, 0.06, 0.05, 0.04, 0.03, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01]
  const dx = [0, 0.03, -0.03, 0.03, 0.00, -0.03, 0.03, -0.03, -0.06, -0.11, -0.25, -0.28, -0.25, -0.19, -0.11, 0.14, 0.30, 0.39, 0.39, 0.33, 0.25, 0.11, -0.06, -0.22, -0.28, -0.25, -0.17, 0.06, 0.19, 0.22]
  const out = []
  let x = 0
  let y = 0
  for (let i = 0; i < 30; i++) {
    x += dx[i]
    y += dy[i]
    out.push([x, y])
  }
  return out
}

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
    reloadTime: 2.3,
    damage: 36,
    headshotMult: 3.2,
    moveSpeed: 5.6,
    spreadBase: 0.0045,
    spreadMove: 0.032,
    spreadAir: 0.065,
    recoilPitch: 0.021,
    recoilYaw: 0.0085,
    sprayPattern: akSprayPattern(),
    range: 220,
  },
  deagle: {
    id: 'deagle',
    slot: 2,
    name: '沙漠之鹰',
    label: '沙漠之鹰 · 银铬',
    mode: 'semi',
    rpm: 267,
    magSize: 7,
    reserveMax: 35,
    reloadTime: 2.1,
    damage: 53,
    headshotMult: 4.0,
    moveSpeed: 6.1,
    spreadBase: 0.0028,
    spreadMove: 0.028,
    spreadAir: 0.065,
    recoilPitch: 0.052,
    recoilYaw: 0.014,
    range: 200,
  },
  butterfly: {
    id: 'butterfly',
    slot: 3,
    name: '蝴蝶刀',
    label: '蝴蝶刀 · 渐变之色',
    mode: 'melee',
    rpm: 145,
    heavyRpm: 80,
    magSize: 0,
    reserveMax: 0,
    reloadTime: 0,
    damage: 55,
    heavyDamage: 90,
    headshotMult: 2.0,
    moveSpeed: 7.4,
    spreadBase: 0,
    spreadMove: 0,
    spreadAir: 0,
    recoilPitch: 0,
    recoilYaw: 0,
    range: 3.3,
  },
}

const { clamp } = T.MathUtils

function makeCanvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}

function makeWeaponTextures() {
  const wood = makeCanvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6e3a1c'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 3) {
      const v = Math.sin(y * 0.25) * 18 + (Math.random() - 0.5) * 12
      g.fillStyle = `rgb(${112 + v}, ${58 + v * 0.6}, ${26 + v * 0.3})`
      g.fillRect(0, y, w, 3)
    }
  })
  const bakelite = makeCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#7e3015'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 400; i++) {
      g.fillStyle = i % 2 ? 'rgba(40,12,4,0.18)' : 'rgba(180,82,36,0.16)'
      g.fillRect(Math.random() * w, Math.random() * h, 6, 2)
    }
  })
  const steel = makeCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#60666d'
    g.fillRect(0, 0, w, h)
    for (let y = 0; y < h; y += 2) {
      const n = (Math.random() - 0.5) * 20
      g.fillStyle = `rgb(${95 + n},${100 + n},${108 + n})`
      g.fillRect(0, y, w, 2)
    }
  })
  const chrome = makeCanvasTex(128, 128, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#eef2f6')
    grad.addColorStop(0.5, '#cbd3dc')
    grad.addColorStop(1, '#aeb8c2')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`
      g.fillRect(x, 0, 1, h)
    }
  })
  const fabric = makeCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#2b2e31'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#383c40'
    for (let y = 0; y < h; y += 4) {
      for (let x = (y % 8 === 0 ? 0 : 2); x < w; x += 4) g.fillRect(x, y, 2, 2)
    }
  })
  const leather = makeCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#3b3532'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 500; i++) {
      const v = 48 + Math.random() * 24
      g.fillStyle = `rgb(${v + 4},${v},${v - 2})`
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3)
    }
  })
  const ripstop = makeCanvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#484d45'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = 'rgba(255,255,255,0.08)'
    g.lineWidth = 1
    for (let i = 0; i < w; i += 8) {
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i, h)
      g.moveTo(0, i)
      g.lineTo(w, i)
      g.stroke()
    }
  })
  const fadeBlade = makeCanvasTex(256, 64, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, w, 0)
    grad.addColorStop(0.0, '#d8dee6')
    grad.addColorStop(0.28, '#f6a844')
    grad.addColorStop(0.62, '#e2467c')
    grad.addColorStop(1.0, '#6c5ce7')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
  })
  fadeBlade.wrapS = fadeBlade.wrapT = T.ClampToEdgeWrapping

  const flashTex = makeCanvasTex(128, 128, (g, w, h) => {
    const cx = w / 2
    const cy = h / 2
    const rad = g.createRadialGradient(cx, cy, 2, cx, cy, 62)
    rad.addColorStop(0, 'rgba(255,252,228,1)')
    rad.addColorStop(0.32, 'rgba(255,205,98,0.92)')
    rad.addColorStop(0.7, 'rgba(255,128,36,0.35)')
    rad.addColorStop(1, 'rgba(255,90,0,0)')
    g.fillStyle = rad
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,240,195,0.85)'
    for (let i = 0; i < 6; i++) {
      g.save()
      g.translate(cx, cy)
      g.rotate((i * Math.PI) / 3)
      g.beginPath()
      g.moveTo(-4, 0)
      g.lineTo(0, -58)
      g.lineTo(4, 0)
      g.closePath()
      g.fill()
      g.restore()
    }
  })
  flashTex.wrapS = flashTex.wrapT = T.ClampToEdgeWrapping

  return { wood, bakelite, steel, chrome, fabric, leather, ripstop, fadeBlade, flashTex }
}

function box(w, h, d, material) {
  return new T.Mesh(new T.BoxGeometry(w, h, d), material)
}

function cyl(rTop, rBot, len, seg, material) {
  const m = new T.Mesh(new T.CylinderGeometry(rTop, rBot, len, seg), material)
  m.rotation.x = Math.PI / 2
  return m
}

export function createViewmodel(envMap = null, audio = null) {
  const vmScene = new T.Scene()
  const vmCamera = new T.PerspectiveCamera(66, innerWidth / innerHeight, 0.01, 10)
  vmScene.add(vmCamera)
  if (envMap) {
    vmScene.environment = envMap
    vmScene.environmentIntensity = 0.78
  }

  const hemi = new T.HemisphereLight(0xe5f3ff, 0x3b332b, 1.45)
  const key = new T.DirectionalLight(0xfff0da, 2.2)
  key.position.set(1.5, 2.4, 1.2)
  const rim = new T.DirectionalLight(0x9ed3ff, 0.95)
  rim.position.set(-2.0, 0.5, -1.5)
  vmScene.add(hemi, key, rim)

  const root = new T.Group()
  vmCamera.add(root)

  const tex = makeWeaponTextures()

  const mats = {
    gunmetal: new T.MeshStandardMaterial({ color: 0x262b30, map: tex.steel, metalness: 0.82, roughness: 0.36 }),
    darkSteel: new T.MeshStandardMaterial({ color: 0x16191d, map: tex.steel, metalness: 0.78, roughness: 0.44 }),
    chrome: new T.MeshStandardMaterial({ color: 0xe6ecf2, map: tex.chrome, metalness: 0.94, roughness: 0.16 }),
    polymer: new T.MeshStandardMaterial({ color: 0x181a1d, metalness: 0.1, roughness: 0.84 }),
    sleeve: new T.MeshStandardMaterial({ map: tex.ripstop, roughness: 0.86, metalness: 0.04 }),
    glove: new T.MeshStandardMaterial({ map: tex.fabric, roughness: 0.8, metalness: 0.06 }),
    palm: new T.MeshStandardMaterial({ map: tex.leather, roughness: 0.72, metalness: 0.05 }),
    tritium: new T.MeshBasicMaterial({ color: 0x7eff9b }),
    titanium: new T.MeshStandardMaterial({ color: 0x2a313a, map: tex.steel, metalness: 0.85, roughness: 0.3 }),
    titaniumAccent: new T.MeshStandardMaterial({ color: 0x7252d6, metalness: 0.88, roughness: 0.24 }),
    fadeBlade: new T.MeshStandardMaterial({ map: tex.fadeBlade, metalness: 0.92, roughness: 0.18 }),
    bladeEdge: new T.MeshStandardMaterial({ color: 0xf0f4f8, metalness: 0.96, roughness: 0.09 }),
  }

  const flashSprite = new T.Sprite(
    new T.SpriteMaterial({
      map: tex.flashTex,
      color: 0xffe4b5,
      transparent: true,
      blending: T.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
    }),
  )
  flashSprite.visible = false
  flashSprite.scale.setScalar(0.18)
  vmScene.add(flashSprite)

  const flashLight = new T.PointLight(0xffb85c, 0, 2.5, 2)
  vmScene.add(flashLight)

  // --- 1. AK-47 (Real Blender GLB) ---
  const akRoot = new T.Group()
  akRoot.position.set(0.29, -0.14, -0.36)
  akRoot.rotation.set(0.02, 0.02, 0.03)

  const akMuzzle = new T.Object3D()
  akMuzzle.position.set(0, 0.015, -0.62)
  akRoot.add(akMuzzle)

  const akPlaceholder = box(0.04, 0.06, 0.35, mats.gunmetal)
  akRoot.add(akPlaceholder)

  const akState = {
    mag: null,
    handL: null,
    magHome: null,
    handLHome: null,
    handLRotHome: null,
    muzzle: akMuzzle,
  }

  function dressAkMaterial(m) {
    m.vertexColors = false
    const n = m.name || ''
    if (/^glove_palm/.test(n)) {
      m.map = tex.leather
      m.color.setRGB(1, 1, 1)
      m.roughness = 0.72
      m.metalness = 0.05
    } else if (/^glove/.test(n)) {
      m.map = tex.fabric
      m.color.setRGB(1, 1, 1)
      m.roughness = 0.8
      m.metalness = 0.06
    } else if (/^sleeve/.test(n)) {
      m.map = tex.ripstop
      m.color.setRGB(1, 1, 1)
      m.roughness = 0.86
      m.metalness = 0.04
    } else if (/^gun_wood/.test(n)) {
      m.map = tex.wood
      m.color.setRGB(1, 1, 1)
      m.roughness = 0.58
      m.metalness = 0.04
    } else if (/^gun_bakelite/.test(n)) {
      m.map = tex.bakelite
      m.color.setRGB(1, 1, 1)
      m.roughness = 0.32
      m.metalness = 0.08
    } else if (/^gun_steel_light/.test(n)) {
      m.map = tex.steel
      m.color.setRGB(0.22, 0.24, 0.27)
      m.roughness = 0.44
      m.metalness = 0.88
    } else if (/^gun_steel/.test(n)) {
      m.map = tex.steel
      m.color.setRGB(0.14, 0.16, 0.19)
      m.roughness = 0.38
      m.metalness = 0.9
    } else if (/^gun_black/.test(n)) {
      m.map = tex.steel
      m.color.setRGB(0.08, 0.09, 0.1)
      m.roughness = 0.46
      m.metalness = 0.85
    }
    m.needsUpdate = true
  }

  new GLTFLoader().load(
    ak47ModelUrl,
    gltf => {
      akPlaceholder.removeFromParent()
      const nodes = {}
      gltf.scene.traverse(o => {
        nodes[o.name] = o
        if (o.isMesh) {
          o.frustumCulled = false
          o.castShadow = false
          o.receiveShadow = false
          if (Array.isArray(o.material)) o.material.forEach(dressAkMaterial)
          else if (o.material) dressAkMaterial(o.material)
        }
      })
      for (const name of ['HandL', 'Mag']) {
        const node = nodes[name]
        if (!node || node.position.lengthSq() > 1e-10 || !node.children.length) continue
        const bb = new T.Box3()
        for (const c of node.children) {
          if (!c.isMesh) continue
          c.updateMatrix()
          if (!c.geometry.boundingBox) c.geometry.computeBoundingBox()
          bb.union(new T.Box3().copy(c.geometry.boundingBox).applyMatrix4(c.matrix))
        }
        if (bb.isEmpty()) continue
        const ctr = bb.getCenter(new T.Vector3())
        node.position.copy(ctr)
        for (const c of node.children) c.position.sub(ctr)
      }
      akRoot.add(gltf.scene)
      akState.mag = nodes.Mag || null
      akState.handL = nodes.HandL || null
      akState.magHome = nodes.Mag?.position.clone() || null
      akState.handLHome = nodes.HandL?.position.clone() || null
      akState.handLRotHome = nodes.HandL?.rotation.clone() || null
      if (nodes.Muzzle) akState.muzzle = nodes.Muzzle
    },
    undefined,
    () => {},
  )

  // --- 2. 沙漠之鹰 (Brushed Chrome Desert Eagle · Blowback + Dual Muzzle Brake + Wrist Spin Inspect) ---
  const deagleRoot = new T.Group()
  deagleRoot.position.set(0.22, -0.185, -0.36)
  deagleRoot.rotation.set(0.02, 0.03, 0.02)

  const deagleGun = new T.Group()
  deagleRoot.add(deagleGun)

  // Triangular barrel shroud + top picatinny rail
  const shroudShape = new T.Shape()
  shroudShape.moveTo(-0.017, -0.012)
  shroudShape.lineTo(0.017, -0.012)
  shroudShape.lineTo(0.012, 0.024)
  shroudShape.lineTo(-0.012, 0.024)
  shroudShape.closePath()
  const shroudGeo = new T.ExtrudeGeometry(shroudShape, { depth: 0.145, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1 })
  shroudGeo.translate(0, 0.018, -0.195)
  const deagleBarrel = new T.Mesh(shroudGeo, mats.chrome)
  const deagleRail = box(0.021, 0.006, 0.135, mats.darkSteel)
  deagleRail.position.set(0, 0.044, -0.125)
  const deagleBore = cyl(0.0075, 0.0075, 0.02, 12, mats.darkSteel)
  deagleBore.position.set(0, 0.024, -0.19)
  // Muzzle brake slots on top
  const port1 = box(0.014, 0.004, 0.012, mats.darkSteel)
  port1.position.set(0, 0.043, -0.175)
  const port2 = box(0.014, 0.004, 0.012, mats.darkSteel)
  port2.position.set(0, 0.043, -0.155)

  // Heavy reciprocating chrome slide
  const deagleSlide = new T.Group()
  const slideMain = box(0.036, 0.032, 0.165, mats.chrome)
  slideMain.position.set(0, 0.023, -0.015)
  const slideTop = box(0.026, 0.009, 0.16, mats.chrome)
  slideTop.position.set(0, 0.041, -0.015)
  const hammer = box(0.008, 0.016, 0.016, mats.darkSteel)
  hammer.position.set(0, 0.02, 0.072)
  hammer.rotation.x = 0.38
  deagleSlide.add(slideMain, slideTop, hammer)
  for (let i = 0; i < 6; i++) {
    const ser = box(0.0375, 0.022, 0.004, mats.gunmetal)
    ser.position.set(0, 0.023, 0.026 + i * 0.0075)
    deagleSlide.add(ser)
  }

  // Tritium 3-dot combat sights
  const fPost = box(0.0055, 0.01, 0.01, mats.darkSteel)
  fPost.position.set(0, 0.048, -0.185)
  const fDot = box(0.003, 0.003, 0.002, mats.tritium)
  fDot.position.set(0, 0.049, -0.179)
  const rSightL = box(0.008, 0.009, 0.009, mats.darkSteel)
  rSightL.position.set(-0.009, 0.047, 0.056)
  const rSightR = box(0.008, 0.009, 0.009, mats.darkSteel)
  rSightR.position.set(0.009, 0.047, 0.056)
  const rDotL = box(0.0025, 0.0025, 0.002, mats.tritium)
  rDotL.position.set(-0.009, 0.048, 0.061)
  const rDotR = box(0.0025, 0.0025, 0.002, mats.tritium)
  rDotR.position.set(0.009, 0.048, 0.061)
  deagleSlide.add(rSightL, rSightR, rDotL, rDotR)

  // Frame, oversized trigger guard, ergonomic rubber grip, 7-round mag
  const deagleFrame = box(0.035, 0.02, 0.175, mats.chrome)
  deagleFrame.position.set(0, -0.002, -0.022)
  const deagleGuard = box(0.014, 0.028, 0.054, mats.chrome)
  deagleGuard.position.set(0, -0.024, -0.016)
  const deagleTrigger = box(0.004, 0.018, 0.008, mats.darkSteel)
  deagleTrigger.position.set(0, -0.018, -0.004)
  deagleTrigger.rotation.x = 0.25
  const deagleGrip = box(0.034, 0.105, 0.052, mats.polymer)
  deagleGrip.position.set(0, -0.058, 0.048)
  deagleGrip.rotation.x = -0.24
  const deagleMag = box(0.024, 0.098, 0.038, mats.darkSteel)
  deagleMag.position.set(0, -0.062, 0.048)
  deagleMag.rotation.x = -0.24
  const deagleMagBase = box(0.032, 0.014, 0.048, mats.chrome)
  deagleMagBase.position.set(0, -0.05, 0)
  deagleMag.add(deagleMagBase)

  const deagleMuzzle = new T.Object3D()
  deagleMuzzle.position.set(0, 0.024, -0.215)

  deagleGun.add(
    deagleBarrel,
    deagleRail,
    deagleBore,
    port1,
    port2,
    deagleSlide,
    fPost,
    fDot,
    deagleFrame,
    deagleGuard,
    deagleTrigger,
    deagleGrip,
    deagleMag,
    deagleMuzzle,
  )

  const dHandR = box(0.054, 0.062, 0.078, mats.glove)
  dHandR.position.set(0.006, -0.054, 0.054)
  const dPalmR = box(0.05, 0.052, 0.07, mats.palm)
  dPalmR.position.set(-0.004, -0.054, 0.046)
  const dArmR = box(0.07, 0.068, 0.26, mats.sleeve)
  dArmR.position.set(0.046, -0.118, 0.18)
  dArmR.rotation.set(0.35, -0.18, 0)

  const dHandL = box(0.052, 0.056, 0.072, mats.glove)
  dHandL.position.set(-0.014, -0.07, 0.048)
  const dArmL = box(0.066, 0.064, 0.26, mats.sleeve)
  dArmL.position.set(-0.145, -0.138, 0.14)
  dArmL.rotation.set(0.38, 0.48, 0)

  deagleRoot.add(dHandR, dPalmR, dArmR, dHandL, dArmL)

  // --- 3. 蝴蝶刀 (Articulated Twin-Pivot Butterfly Knife · Fade) ---
  const bfkRoot = new T.Group()
  bfkRoot.position.set(0.22, -0.19, -0.33)
  bfkRoot.rotation.set(-0.12, 0.28, 0.2)

  const bfkArm = box(0.068, 0.066, 0.26, mats.sleeve)
  bfkArm.position.set(0.055, -0.085, 0.185)
  bfkArm.rotation.set(0.35, -0.25, 0)
  const bfkHand = box(0.054, 0.056, 0.085, mats.glove)
  bfkHand.position.set(0.008, -0.012, 0.048)
  const bfkPalm = box(0.048, 0.044, 0.072, mats.palm)
  bfkPalm.position.set(-0.005, -0.008, 0.044)
  bfkRoot.add(bfkArm, bfkHand, bfkPalm)

  const bfkAssembly = new T.Group()
  bfkRoot.add(bfkAssembly)

  const bladePivot = new T.Group()
  bfkAssembly.add(bladePivot)

  const bladeShape = new T.Shape()
  bladeShape.moveTo(0, -0.01)
  bladeShape.lineTo(0.025, -0.011)
  bladeShape.quadraticCurveTo(0.085, -0.013, 0.135, -0.004)
  bladeShape.quadraticCurveTo(0.156, 0.002, 0.165, 0.011)
  bladeShape.quadraticCurveTo(0.12, 0.019, 0.055, 0.017)
  bladeShape.lineTo(0, 0.012)
  bladeShape.closePath()
  const bladeGeo = new T.ExtrudeGeometry(bladeShape, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 })
  bladeGeo.translate(0, 0, -0.002)
  bladeGeo.rotateY(Math.PI / 2)
  const bladeMesh = new T.Mesh(bladeGeo, mats.fadeBlade)
  const edgeMesh = box(0.0025, 0.004, 0.135, mats.bladeEdge)
  edgeMesh.position.set(0, -0.011, -0.082)
  edgeMesh.rotation.x = 0.04
  const fuller = box(0.0065, 0.0045, 0.095, mats.darkSteel)
  fuller.position.set(0, 0.004, -0.068)
  const tangGuard = box(0.007, 0.028, 0.014, mats.titaniumAccent)
  tangGuard.position.set(0, 0.001, -0.004)
  bladePivot.add(bladeMesh, edgeMesh, fuller, tangGuard)

  function buildBfkHandle(isBite) {
    const pivot = new T.Group()
    pivot.position.set(0, isBite ? -0.009 : 0.009, 0.004)
    const dir = isBite ? -1 : 1
    const rail1 = box(0.004, 0.006, 0.125, mats.titanium)
    rail1.position.set(-0.005, dir * 0.002, 0.064)
    const rail2 = box(0.004, 0.006, 0.125, mats.titanium)
    rail2.position.set(0.005, dir * 0.002, 0.064)
    const spine = box(0.013, 0.0045, 0.125, mats.titaniumAccent)
    spine.position.set(0, dir * 0.0065, 0.064)
    const spacer = box(0.014, 0.012, 0.016, mats.titaniumAccent)
    spacer.position.set(0, dir * 0.002, 0.122)
    const pin = cyl(0.0032, 0.0032, 0.016, 8, mats.bladeEdge)
    pin.rotation.y = Math.PI / 2
    pin.position.set(0, dir * 0.002, 0.004)
    pivot.add(rail1, rail2, spine, spacer, pin)
    if (isBite) {
      const latch = box(0.006, 0.01, 0.024, mats.bladeEdge)
      latch.position.set(0, -0.006, 0.132)
      pivot.add(latch)
    }
    return pivot
  }

  const safeHandlePivot = buildBfkHandle(false)
  const biteHandlePivot = buildBfkHandle(true)
  bfkAssembly.add(safeHandlePivot, biteHandlePivot)

  const bfkMuzzle = new T.Object3D()
  bfkMuzzle.position.set(0, 0, -0.18)
  bfkRoot.add(bfkMuzzle)

  const models = {
    ak47: { group: akRoot, basePos: akRoot.position.clone(), baseRot: akRoot.rotation.clone(), muzzle: akMuzzle },
    deagle: { group: deagleRoot, basePos: deagleRoot.position.clone(), baseRot: deagleRoot.rotation.clone(), muzzle: deagleMuzzle },
    butterfly: { group: bfkRoot, basePos: bfkRoot.position.clone(), baseRot: bfkRoot.rotation.clone(), muzzle: bfkMuzzle },
  }

  for (const m of Object.values(models)) {
    m.group.visible = false
    root.add(m.group)
  }

  let currentId = 'ak47'
  let bobPhase = 0
  let kickZ = 0
  let kickPitch = 0
  let kickRoll = 0
  let kickYaw = 0
  let slideKick = 0
  let flashTimer = 0
  let slashTimer = 0
  let slashHeavy = false
  let reloadTimer = 0
  let reloadDuration = 1.5
  let drawTimer = 0
  let drawDuration = 0.78
  let inspectTimer = 0
  let inspectDuration = 1.55
  let inspectVariant = 0
  let clackStage = 0
  let swayX = 0
  let swayY = 0
  let equipDrop = 0

  function resetSubParts() {
    if (akState.mag && akState.magHome) {
      akState.mag.position.copy(akState.magHome)
      akState.mag.rotation.set(0, 0, 0)
      akState.mag.visible = true
    }
    if (akState.handL && akState.handLHome) {
      akState.handL.position.copy(akState.handLHome)
      akState.handL.rotation.copy(akState.handLRotHome)
    }
    deagleSlide.position.z = 0
    deagleMag.position.set(0, -0.062, 0.048)
    deagleMag.visible = true
    deagleGun.rotation.set(0, 0, 0)
    deagleGun.position.set(0, 0, 0)
    bfkAssembly.position.set(0, 0, 0)
    bfkAssembly.rotation.set(0, 0, 0)
    bladePivot.rotation.set(0, 0, 0)
    safeHandlePivot.rotation.set(0, 0, 0)
    biteHandlePivot.rotation.set(0, 0, 0)
  }

  function select(id) {
    if (!models[id]) return
    currentId = id
    for (const [k, m] of Object.entries(models)) {
      m.group.visible = k === id
    }
    flashSprite.visible = false
    flashLight.intensity = 0
    equipDrop = 0.14
    reloadTimer = 0
    inspectTimer = 0
    slashTimer = 0
    kickZ = kickPitch = kickRoll = kickYaw = slideKick = 0
    clackStage = 0
    resetSubParts()
    if (id === 'butterfly') {
      drawDuration = 0.82
      drawTimer = drawDuration
      audio?.playButterflyClack(false)
    } else {
      drawTimer = 0
    }
  }

  select('ak47')

  function triggerShot(id, isHeavy = false) {
    if (id === 'butterfly') {
      slashHeavy = isHeavy
      slashTimer = isHeavy ? 0.34 : 0.23
      inspectTimer = 0
      drawTimer = 0
      resetSubParts()
      return
    }
    kickZ = id === 'ak47' ? 0.042 : 0.058
    kickPitch = id === 'ak47' ? 0.095 : 0.22
    kickRoll = (Math.random() < 0.5 ? -1 : 1) * (id === 'ak47' ? 0.025 : 0.04)
    kickYaw = (Math.random() * 2 - 1) * (id === 'ak47' ? 0.015 : 0.02)
    if (id === 'deagle') slideKick = 0.056
    flashTimer = id === 'ak47' ? 0.048 : 0.062
    flashSprite.visible = true
    flashSprite.material.rotation = Math.random() * Math.PI * 2
    flashSprite.scale.setScalar((id === 'ak47' ? 0.2 : 0.26) * (0.88 + Math.random() * 0.32))
    flashLight.intensity = id === 'ak47' ? 2.4 : 2.85
  }

  function triggerReload(duration) {
    reloadDuration = Math.max(0.4, duration)
    reloadTimer = reloadDuration
    inspectTimer = 0
  }

  function triggerInspect() {
    if (reloadTimer > 0) return
    if (currentId === 'butterfly') {
      inspectVariant = (inspectVariant + 1) % 2
      inspectDuration = inspectVariant === 0 ? 1.55 : 1.65
      inspectTimer = inspectDuration
      drawTimer = 0
      clackStage = 0
      audio?.playButterflyClack(false)
    } else if (currentId === 'deagle') {
      inspectDuration = 1.5
      inspectTimer = inspectDuration
    } else {
      inspectDuration = 1.35
      inspectTimer = inspectDuration
    }
  }

  function setLighting(sunset) {
    key.color.set(sunset ? 0xffb36c : 0xfff0da)
    key.intensity = sunset ? 2.4 : 2.1
    hemi.intensity = sunset ? 1.05 : 1.45
  }

  function resize() {
    vmCamera.aspect = innerWidth / innerHeight
    vmCamera.updateProjectionMatrix()
  }

  const tmpMuzzlePos = new T.Vector3()

  function update(dt, state = {}) {
    const { speedRatio = 0, grounded = true, crouching = false, mouseDx = 0, mouseDy = 0 } = state
    const m = models[currentId]

    if (flashTimer > 0) {
      flashTimer -= dt
      if (flashTimer <= 0) {
        flashSprite.visible = false
        flashLight.intensity = 0
      } else {
        const muzzleNode = currentId === 'ak47' ? akState.muzzle : m.muzzle
        m.group.updateMatrixWorld(true)
        muzzleNode.getWorldPosition(tmpMuzzlePos)
        flashSprite.position.copy(tmpMuzzlePos)
        flashLight.position.copy(tmpMuzzlePos)
      }
    }

    kickZ *= Math.exp(-dt * 24)
    kickPitch *= Math.exp(-dt * 19)
    kickRoll *= Math.exp(-dt * 20)
    kickYaw *= Math.exp(-dt * 20)
    slideKick *= Math.exp(-dt * 24)
    equipDrop *= Math.exp(-dt * 15)

    swayX += (clamp(-mouseDx * 0.00055, -0.028, 0.028) - swayX) * Math.min(1, dt * 16)
    swayY += (clamp(mouseDy * 0.00055, -0.028, 0.028) - swayY) * Math.min(1, dt * 16)

    if (grounded && speedRatio > 0.06) {
      bobPhase += dt * (6.2 + speedRatio * 5.2)
    } else {
      bobPhase += dt * 1.4
    }

    const bobAmp = grounded ? 0.002 + speedRatio * 0.011 : 0.002
    const bobX = Math.cos(bobPhase) * bobAmp
    const bobY = Math.abs(Math.sin(bobPhase)) * bobAmp * -1.1

    let reloadY = 0
    let reloadRotX = 0
    let reloadRotZ = 0
    if (reloadTimer > 0) {
      reloadTimer = Math.max(0, reloadTimer - dt)
      const p = 1 - reloadTimer / reloadDuration
      const dip = Math.sin(p * Math.PI)
      reloadY = -0.11 * dip
      reloadRotX = -0.35 * dip
      reloadRotZ = 0.22 * dip

      if (currentId === 'ak47' && akState.mag && akState.magHome) {
        const drop = Math.sin(clamp((p - 0.12) / 0.56, 0, 1) * Math.PI)
        akState.mag.position.set(akState.magHome.x, akState.magHome.y - drop * 0.22, akState.magHome.z + drop * 0.04)
        akState.mag.rotation.x = drop * 0.45
        if (akState.handL && akState.handLHome) {
          akState.handL.position.set(akState.handLHome.x, akState.handLHome.y - drop * 0.12, akState.handLHome.z + drop * 0.05)
          akState.handL.rotation.x = akState.handLRotHome.x - drop * 0.45
        }
      } else if (currentId === 'deagle') {
        const drop = Math.sin(clamp((p - 0.12) / 0.62, 0, 1) * Math.PI)
        deagleMag.position.set(0, -0.062 - drop * 0.16, 0.048 + drop * 0.03)
      }
      if (reloadTimer === 0) resetSubParts()
    }

    if (currentId === 'deagle') {
      deagleSlide.position.z = slideKick
    }

    let inspectRotY = 0
    let inspectRotZ = 0
    if (inspectTimer > 0) {
      inspectTimer = Math.max(0, inspectTimer - dt)
      const p = 1 - inspectTimer / inspectDuration
      if (currentId === 'butterfly') {
        if (inspectVariant === 0) {
          if (p > 0.34 && clackStage < 1) { clackStage = 1; audio?.playButterflyClack(false) }
          if (p > 0.72 && clackStage < 2) { clackStage = 2; audio?.playButterflyClack(true) }
          bfkAssembly.position.set(-0.02 * Math.sin(p * Math.PI), 0.045 * Math.sin(p * Math.PI), -0.03 * Math.sin(p * Math.PI))
          bfkAssembly.rotation.set(0.28 * Math.sin(p * Math.PI), p * Math.PI * 2, Math.sin(p * Math.PI * 2) * 0.75)
          biteHandlePivot.rotation.x = Math.sin(p * Math.PI * 2) * 2.7
          safeHandlePivot.rotation.x = -Math.sin(p * Math.PI) * 1.1
          bladePivot.rotation.z = Math.sin(p * Math.PI * 2) * 0.35
        } else {
          if (p > 0.28 && clackStage < 1) { clackStage = 1; audio?.playButterflyClack(false) }
          if (p > 0.58 && clackStage < 2) { clackStage = 2; audio?.playButterflyClack(false) }
          if (p > 0.85 && clackStage < 3) { clackStage = 3; audio?.playButterflyClack(true) }
          const env = Math.sin(p * Math.PI)
          bfkAssembly.position.set(-0.03 * env, 0.035 * env, -0.02 * env)
          bfkAssembly.rotation.set(0.35 * env, 0, p * Math.PI * 4)
          biteHandlePivot.rotation.x = env * 2.95
          safeHandlePivot.rotation.x = -env * 2.75
          bladePivot.rotation.x = Math.sin(p * Math.PI * 4) * 0.4
        }
        if (inspectTimer === 0) resetSubParts()
      } else if (currentId === 'deagle') {
        const env = Math.sin(p * Math.PI)
        deagleGun.position.set(-0.035 * env, 0.03 * env, -0.02 * env)
        deagleGun.rotation.set(0.25 * env, 0.55 * env, p * Math.PI * 2)
        if (inspectTimer === 0) resetSubParts()
      } else {
        const s = Math.sin(p * Math.PI)
        inspectRotY = 0.62 * s
        inspectRotZ = -0.22 * s
      }
    }

    if (drawTimer > 0 && currentId === 'butterfly') {
      drawTimer = Math.max(0, drawTimer - dt)
      const p = 1 - drawTimer / drawDuration
      if (p > 0.42 && clackStage < 1) { clackStage = 1; audio?.playButterflyClack(false) }
      if (p > 0.84 && clackStage < 2) { clackStage = 2; audio?.playButterflyClack(true) }
      const open = 1 - Math.pow(1 - p, 2)
      bfkAssembly.rotation.set((1 - open) * 0.8, (1 - open) * -Math.PI * 2, (1 - open) * 1.4)
      biteHandlePivot.rotation.x = (1 - open) * Math.PI * 1.95
      safeHandlePivot.rotation.x = -(1 - open) * 1.2
      if (drawTimer === 0) resetSubParts()
    }

    let slashZ = 0
    let slashRotX = 0
    let slashRotY = 0
    if (slashTimer > 0) {
      slashTimer = Math.max(0, slashTimer - dt)
      const dur = slashHeavy ? 0.34 : 0.23
      const s = Math.sin((1 - slashTimer / dur) * Math.PI)
      if (slashHeavy) {
        slashZ = -0.26 * s
        slashRotX = -0.35 * s
        slashRotY = 0.22 * s
      } else {
        slashZ = -0.17 * s
        slashRotX = -0.68 * s
        slashRotY = 0.85 * s
      }
    }

    m.group.position.set(
      m.basePos.x + bobX + swayX,
      m.basePos.y + bobY + swayY - equipDrop + reloadY - (crouching ? 0.012 : 0),
      m.basePos.z + kickZ + slashZ,
    )
    m.group.rotation.set(
      m.baseRot.x + kickPitch + reloadRotX + slashRotX,
      m.baseRot.y + kickYaw + inspectRotY + slashRotY,
      m.baseRot.z + kickRoll + reloadRotZ + inspectRotZ - swayX * 1.4,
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
    const muzzleNode = currentId === 'ak47' ? akState.muzzle : m.muzzle
    m.group.updateMatrixWorld(true)
    muzzleNode.getWorldPosition(tmpLocal)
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
