import * as T from 'three'

// Authentic Southwest Jiaotong University (SWJTU) shield crest:
// 交大蓝 shield border, central "T" ("西南交通大学" + "交大"), 地质锤, 唐山+铁轨, 双松, 水准仪, and 1896.
export function crest(ground = '#e8e5d8') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 576
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = ground
  ctx.fillRect(0, 0, 512, 576)

  const jiaodaBlue = '#0b3d7a'
  const goldTrim = '#c9a252'
  const creamFill = '#f7f3e8'

  function traceShield(inset = 0) {
    const l = 34 + inset
    const r = 478 - inset
    const t = 34 + inset * 0.85
    const b = 540 - inset * 1.15
    const midY = 330
    ctx.beginPath()
    ctx.moveTo(l, t + 16)
    ctx.quadraticCurveTo(256, t - 12, r, t + 16)
    ctx.lineTo(r, midY)
    ctx.quadraticCurveTo(r - 12, 466, 256, b)
    ctx.quadraticCurveTo(l + 12, 466, l, midY)
    ctx.closePath()
  }

  // Outer shield fill & concentric gold/blue borders
  traceShield(0)
  ctx.fillStyle = jiaodaBlue
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = goldTrim
  ctx.stroke()

  traceShield(16)
  ctx.fillStyle = creamFill
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = jiaodaBlue
  ctx.stroke()

  // Prominent central "T" in 交大蓝
  ctx.fillStyle = jiaodaBlue
  ctx.fillRect(68, 84, 376, 60)
  ctx.fillRect(216, 140, 80, 296)
  ctx.strokeStyle = goldTrim
  ctx.lineWidth = 3
  ctx.strokeRect(68, 84, 376, 60)
  ctx.strokeRect(216, 140, 80, 296)

  // Top bar text: 西南交通大学
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 40px STXingkai, KaiTi, STKaiti, "Microsoft YaHei", serif'
  ctx.fillText('西南交通大学', 256, 115)

  // Vertical stem seal characters: 交 / 大
  ctx.font = 'bold 46px KaiTi, STKaiti, "Microsoft YaHei", serif'
  ctx.fillStyle = '#ffffff'
  ctx.fillText('交', 256, 224)
  ctx.fillText('大', 256, 316)

  // 1) Top-left quadrant: 地质锤 (geology hammer)
  ctx.save()
  ctx.translate(142, 228)
  ctx.rotate(-0.55)
  ctx.fillStyle = '#5a3a22'
  ctx.fillRect(-5, -28, 10, 82)
  ctx.fillStyle = jiaodaBlue
  ctx.fillRect(-26, -34, 52, 16)
  ctx.beginPath()
  ctx.moveTo(26, -34)
  ctx.lineTo(40, -26)
  ctx.lineTo(26, -18)
  ctx.closePath()
  ctx.fill()
  ctx.restore()

  // 2) Top-right quadrant: 唐山 + railway I-beam rail section
  ctx.fillStyle = jiaodaBlue
  ctx.font = 'bold 28px KaiTi, STKaiti, serif'
  ctx.fillText('唐山', 370, 190)
  ctx.fillStyle = '#25394f'
  // Rail cross-section (head, web, foot)
  ctx.fillRect(348, 214, 44, 11)
  ctx.fillRect(364, 225, 12, 30)
  ctx.fillRect(340, 255, 60, 10)

  // 3) Bottom-left quadrant: 两棵青松 (twin pines)
  function drawPine(px, py, s) {
    ctx.save()
    ctx.translate(px, py)
    ctx.scale(s, s)
    ctx.fillStyle = '#5a3e28'
    ctx.fillRect(-4, 18, 8, 24)
    ctx.fillStyle = '#1b5e3a'
    for (let layer = 0; layer < 3; layer++) {
      const y0 = -28 + layer * 16
      const w = 16 + layer * 7
      ctx.beginPath()
      ctx.moveTo(0, y0)
      ctx.lineTo(-w, y0 + 22)
      ctx.lineTo(w, y0 + 22)
      ctx.closePath()
      ctx.fill()
    }
    ctx.restore()
  }
  drawPine(118, 344, 0.85)
  drawPine(160, 352, 0.78)

  // 4) Bottom-right quadrant: 水准仪 (surveying level on tripod)
  ctx.save()
  ctx.translate(370, 344)
  ctx.strokeStyle = jiaodaBlue
  ctx.lineWidth = 4.5
  ctx.beginPath()
  ctx.moveTo(0, -4)
  ctx.lineTo(-22, 34)
  ctx.moveTo(0, -4)
  ctx.lineTo(0, 36)
  ctx.moveTo(0, -4)
  ctx.lineTo(22, 34)
  ctx.stroke()
  ctx.fillStyle = jiaodaBlue
  ctx.fillRect(-26, -18, 52, 14)
  ctx.fillStyle = goldTrim
  ctx.fillRect(26, -16, 8, 10)
  ctx.restore()

  // Founding year at bottom tip: 1896
  ctx.fillStyle = jiaodaBlue
  ctx.font = 'bold 34px Georgia, serif'
  ctx.fillText('1896', 256, 474)

  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.55,
    metalness: 0.12,
    emissiveMap: map,
    emissive: 0x262626,
  })
}
