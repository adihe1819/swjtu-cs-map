import { createAudio } from './audio.js'
import { createViewmodel } from './weapons.js'
import { createArena } from './arena.js'
import { createHud } from './hud.js'
import { createController } from './controller.js'

export function createCsMode({ scene, camera, canvas, world, nav, tex, life }) {
  const audio = createAudio()
  const viewmodel = createViewmodel(scene.environment, audio)
  const arena = createArena(scene, world, tex)
  let controller = null

  const hud = createHud({
    onResume: () => controller?.requestLock(),
    onZoneChange: zoneKey => controller?.spawnAt(zoneKey),
    onModeChange: roundMode => controller?.setRoundMode(roundMode),
    onReset: () => controller?.resetMatch(),
    onExit: () => exit(),
  })

  controller = createController({
    scene,
    camera,
    canvas,
    world,
    arena,
    viewmodel,
    audio,
    hud,
    life,
  })

  function enter(zoneKey = 'library') {
    if (controller.active) return
    nav.paused = true
    document.body.classList.add('cs-mode')
    arena.setVisible(true)
    controller.setActive(true, zoneKey)
  }

  function exit() {
    if (!controller.active) return
    controller.setActive(false)
    arena.setVisible(false)
    document.body.classList.remove('cs-mode')
    nav.paused = false
    nav.go(0, true, false, true)
  }

  function update(dt) {
    controller.update(dt)
  }

  function renderViewmodel(renderer) {
    if (!controller.active) return
    viewmodel.render(renderer)
  }

  function resize() {
    viewmodel.resize()
  }

  function setLighting(sunset) {
    viewmodel.setLighting(sunset)
  }

  return {
    get active() {
      return controller.active
    },
    enter,
    exit,
    update,
    renderViewmodel,
    resize,
    setLighting,
  }
}
