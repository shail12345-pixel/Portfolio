import { CanvasTexture, SRGBColorSpace } from 'three'
import { TOOLS } from '../data/stack'
import { color } from './tokens'

/** A picture with words on it, drawn again once the site's font has loaded */
function sign(width: number, height: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  paint(ctx)
  document.fonts.load('800 40px Archivo').then(() => {
    ctx.clearRect(0, 0, width, height)
    paint(ctx)
    texture.needsUpdate = true
  }, () => {})
  return texture
}

const font = (size: number, weight = 800) =>
  `${weight} ${size}px Archivo, system-ui, sans-serif`

/* ---------- The laptop's lid ---------- */

type Sticker = {
  name: string
  shape: 'pill' | 'round' | 'square' | 'hexagon'
  x: number
  y: number
  size: number
  tilt: number
}

/** Placed by hand on a 1024 by 700 lid. Later ones overlap earlier ones. */
const STICKERS: Sticker[] = [
  { name: 'Linux', shape: 'round', x: 150, y: 178, size: 118, tilt: -12 },
  { name: 'Supabase', shape: 'pill', x: 432, y: 118, size: 72, tilt: 5 },
  { name: 'Java', shape: 'square', x: 806, y: 150, size: 100, tilt: 9 },
  { name: 'React', shape: 'hexagon', x: 512, y: 340, size: 138, tilt: -6 },
  { name: 'TypeScript', shape: 'square', x: 262, y: 412, size: 112, tilt: -8 },
  { name: 'Python', shape: 'pill', x: 790, y: 372, size: 84, tilt: -11 },
  { name: 'Git', shape: 'round', x: 116, y: 566, size: 84, tilt: 10 },
  { name: 'Tailwind', shape: 'pill', x: 462, y: 584, size: 74, tilt: 7 },
  { name: 'C++', shape: 'hexagon', x: 826, y: 562, size: 108, tilt: 12 },
]

export const stickers = sign(1024, 700, (ctx) => {
  for (const { name, shape, x, y, size, tilt } of STICKERS) {
    const tool = TOOLS.find((each) => each.name === name)
    if (!tool) continue
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((tilt * Math.PI) / 180)

    ctx.font = font(40)
    const widest = shape === 'pill' ? size * 3.1 : size * 1.6
    const textSize = Math.min(size * 0.72, (40 * widest) / ctx.measureText(name).width)
    ctx.font = font(textSize)
    const halfWidth = ctx.measureText(name).width / 2 + size * 0.5

    ctx.beginPath()
    if (shape === 'round') ctx.arc(0, 0, size, 0, Math.PI * 2)
    if (shape === 'square') ctx.roundRect(-size, -size, size * 2, size * 2, size * 0.2)
    if (shape === 'pill') ctx.roundRect(-halfWidth, -size * 0.62, halfWidth * 2, size * 1.24, size)
    if (shape === 'hexagon') {
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + Math.PI / 6
        ctx.lineTo(Math.cos(angle) * size * 1.1, Math.sin(angle) * size * 1.1)
      }
      ctx.closePath()
    }
    // The border left around a sticker when it's cut out
    ctx.lineJoin = 'round'
    ctx.lineWidth = 16
    ctx.strokeStyle = color.paper
    ctx.stroke()
    ctx.fillStyle = tool.color
    ctx.fill()

    ctx.fillStyle = isLight(tool.color) ? color.night : color.paper
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(name, 0, textSize * 0.05)
    ctx.restore()
  }
})

function isLight(hex: string) {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
  return r * 0.3 + g * 0.59 + b * 0.11 > 125
}

/* ---------- Badges ---------- */

const BADGE_BANDS = [color.rugTrim, color.shell, color.brass, color.wallSlate]

/** A card with a colored band and the name of the program */
export const badge = (name: string, index: number) =>
  sign(360, 480, (ctx) => {
    ctx.fillStyle = color.paper
    ctx.fillRect(0, 0, 360, 480)
    ctx.fillStyle = BADGE_BANDS[index % BADGE_BANDS.length]
    ctx.fillRect(0, 0, 360, 150)
    // The slot the lanyard clips through
    ctx.fillStyle = color.night
    ctx.beginPath()
    ctx.roundRect(135, 34, 90, 20, 10)
    ctx.fill()

    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    const lines = name.split(' ')
    ctx.font = font(60)
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width))
    const size = Math.min(60, (60 * 300) / widest)
    ctx.font = font(size)
    lines.forEach((line, i) => ctx.fillText(line, 30, 238 + i * size * 1.12))
  })

/* ---------- The certificate ---------- */

export const certificate = sign(1050, 780, (ctx) => {
  ctx.fillStyle = color.paper
  ctx.fillRect(0, 0, 1050, 780)
  ctx.strokeStyle = color.brass
  ctx.lineWidth = 10
  ctx.strokeRect(50, 50, 950, 680)
  ctx.lineWidth = 3
  ctx.strokeRect(70, 70, 910, 640)

  ctx.fillStyle = color.night
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.font = font(104)
  ctx.fillText('Excelsior', 525, 300)
  ctx.fillText('Award', 525, 410)
  ctx.fillStyle = color.brass
  ctx.beginPath()
  ctx.arc(525, 560, 66, 0, Math.PI * 2)
  ctx.fill()
})
