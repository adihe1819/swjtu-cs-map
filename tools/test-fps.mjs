import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { registerHooks } from 'node:module'
import * as T from 'three'

registerHooks({
  load(url, context, next) {
    if (!/\.(jpe?g|webp|png|glb|ogg|wav|mp3)(\?.*)?$/i.test(url)) return next(url, context)
    const cleanPath = url.split('?')[0]
    assert(statSync(new URL(cleanPath)).size > 0, 'Missing asset ' + cleanPath)
    return { format: 'module', source: `export default ${JSON.stringify(cleanPath)}`, shortCircuit: true }
  },
})

const noop = () => {}
const gradient = () => ({ addColorStop: noop })
function context2d() {
  const ctx = {
    createLinearGradient: gradient,
    createRadialGradient: gradient,
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  }
  for (const key of (
    'clearRect setTransform drawImage roundRect bezierCurveTo arc beginPath closePath ellipse fill fillRect fillText lineTo moveTo putImageData ' +
    'quadraticCurveTo restore rotate save scale stroke strokeRect translate'
  ).split(' ')) {
    ctx[key] = noop
  }
  return ctx
}

globalThis.window = new EventTarget()
globalThis.document = {
  querySelector: () => null,
  createElement(tag) {
    assert.equal(tag, 'canvas')
    return { getContext: context2d }
  },
}
globalThis.matchMedia = () => ({ matches: false })
T.TextureLoader.prototype.loadAsync = async url => new T.Texture({ src: url })

const { makeWorld } = await import('../src/kit.js')
const { assets, landscape, wet } = await import('../src/nature.js')
const { campus } = await import('../src/campus.js')
const { addLife } = await import('../src/life.js')
const { ZONES } = await import('../src/fps/arena.js')
const { WEAPONS } = await import('../src/fps/weapons.js')

const scene = new T.Scene()
const world = makeWorld(scene)
const textures = await assets()
landscape(scene, textures)
campus(scene, world, textures)
const life = addLife(scene, world)
const testCam = new T.PerspectiveCamera(56, 16 / 9, 0.1, 1800)
testCam.position.set(0, 2, -64)
testCam.updateMatrixWorld(true)
life.update(0.1, testCam)
const vehicleColliders = life.getColliders()
assert(vehicleColliders.length > 0, 'Expected live vehicle colliders from addLife')
for (const vc of vehicleColliders) {
  assert(Number.isFinite(vc.x) && Number.isFinite(vc.z) && vc.halfW > 0 && vc.halfL > 0, 'Invalid vehicle collider')
}

function checkPoint(label, x, z) {
  const h = world.height(x, z)
  assert(Number.isFinite(h), `${label} height is not finite at (${x}, ${z})`)
  assert(!world.blocked(x, z), `${label} is inside building/obstacle at (${x}, ${z})`)
  assert(h > 0 || !wet(x, z), `${label} is in water at (${x}, ${z})`)
}

let zoneCount = 0
let crateCount = 0
let waypointCount = 0

for (const zone of Object.values(ZONES)) {
  zoneCount++
  checkPoint(`${zone.key} spawn`, zone.spawn.x, zone.spawn.z)
  assert(zone.crates.length > 0, `${zone.key} has no crates`)
  assert(zone.bots.length > 0, `${zone.key} has no bots`)

  for (let i = 0; i < zone.crates.length; i++) {
    const c = zone.crates[i]
    crateCount++
    checkPoint(`${zone.key} crate #${i}`, c.x, c.z)
    assert(c.w > 0 && c.h > 0 && c.d > 0, `${zone.key} crate #${i} invalid dimensions`)
  }

  for (const bot of zone.bots) {
    assert(bot.path.length >= 2, `${zone.key} ${bot.name} needs >= 2 waypoints`)
    for (let i = 0; i < bot.path.length; i++) {
      const [wx, wz] = bot.path[i]
      waypointCount++
      checkPoint(`${zone.key} ${bot.name} wp #${i}`, wx, wz)
    }
  }
}

for (const id of ['ak47', 'deagle', 'butterfly']) {
  const w = WEAPONS[id]
  assert(w, `Missing weapon ${id}`)
  assert(w.damage > 0 && w.rpm > 0 && w.moveSpeed > 0 && w.range > 0, `Invalid stats on ${id}`)
}
assert(WEAPONS.ak47.damage * WEAPONS.ak47.headshotMult >= 100, 'AK-47 headshot should one-tap 100 HP')
assert(WEAPONS.deagle.damage * WEAPONS.deagle.headshotMult >= 150 && WEAPONS.deagle.magSize === 7, 'Desert Eagle stats invalid')
assert(WEAPONS.butterfly.heavyDamage >= 85, 'Butterfly knife heavy stab should deal >= 85 damage')

console.log(`PASS fps: ${zoneCount} zones, ${crateCount} crates, ${waypointCount} bot waypoints, ${vehicleColliders.length} vehicle colliders, 3 weapons`)
