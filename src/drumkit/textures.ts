import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { color } from './tokens'

function draw(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d')!)
  return new CanvasTexture(canvas)
}

/** Fine random speckle: the grain of a coated drum head, or rug fibres */
function speckle(repeat: number) {
  const texture = draw(256, 256, (ctx) => {
    const image = ctx.createImageData(256, 256)
    for (let i = 0; i < image.data.length; i += 4) {
      const value = 110 + Math.random() * 90
      image.data.set([value, value, value, 255], i)
    }
    ctx.putImageData(image, 0, 0)
  })
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.repeat.set(repeat, repeat)
  return texture
}

export const headGrain = speckle(1.5)
export const rugGrain = speckle(0.8)

/** Random rows that wrap around a cymbal as its machined grooves */
export const grooves = draw(4, 512, (ctx) => {
  for (let y = 0; y < 512; y++) {
    const value = 90 + Math.random() * 110
    ctx.fillStyle = `rgb(${value} ${value} ${value})`
    ctx.fillRect(0, y, 4, 1)
  }
})
grooves.anisotropy = 8

/** Darkens every edge of a surface, so the corners of the room fall away */
function shadeEdges(ctx: CanvasRenderingContext2D, size: number) {
  ctx.globalCompositeOperation = 'multiply'
  for (const [x, y] of [[1, 0], [0, 1]]) {
    const gradient = ctx.createLinearGradient(0, 0, x * size, y * size)
    gradient.addColorStop(0, '#5a5a5a')
    gradient.addColorStop(0.22, '#d8d8d8')
    gradient.addColorStop(0.5, '#fff')
    gradient.addColorStop(0.78, '#d8d8d8')
    gradient.addColorStop(1, '#5a5a5a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
}

export const wallShade = draw(256, 256, (ctx) => {
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 256, 256)
  shadeEdges(ctx, 256)
})
wallShade.colorSpace = SRGBColorSpace

/** Floorboards, barely darker or lighter than each other */
export const floorboards = draw(1024, 1024, (ctx) => {
  const board = 1024 / 22
  for (let i = 0; i < 22; i++) {
    const value = 185 + Math.random() * 70
    ctx.fillStyle = `rgb(${value} ${value} ${value})`
    ctx.fillRect(i * board, 0, board, 1024)
    ctx.fillStyle = '#6a6a6a'
    ctx.fillRect(i * board, 0, 1.5, 1024)
    ctx.fillRect(i * board, Math.random() * 1024, board, 1.5)
  }
  shadeEdges(ctx, 1024)
})
floorboards.colorSpace = SRGBColorSpace
floorboards.anisotropy = 8

/** What the window lets through: four soft-edged panes */
export const windowPanes = draw(256, 256, (ctx) => {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, 256, 256)
  ctx.filter = 'blur(4px)'
  ctx.fillStyle = '#fff'
  for (const x of [66, 132]) {
    for (const y of [44, 132]) ctx.fillRect(x, y, 58, 80)
  }
})
windowPanes.colorSpace = SRGBColorSpace

/** Outside the window: a dark sky, a little lighter towards the ground */
export const nightSky = draw(512, 416, (ctx) => {
  const sky = ctx.createLinearGradient(0, 0, 0, 416)
  sky.addColorStop(0, color.night)
  sky.addColorStop(1, color.sky)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 512, 416)
  ctx.fillStyle = color.windowLight
  for (let i = 0; i < 45; i++) {
    ctx.globalAlpha = 0.25 + Math.random() * 0.5
    const size = 0.6 + Math.random() * 1.1
    ctx.beginPath()
    ctx.arc(Math.random() * 512, Math.random() * 300, size, 0, Math.PI * 2)
    ctx.fill()
  }
})
nightSky.colorSpace = SRGBColorSpace

/** A soft round speck */
export const softDot = draw(64, 64, (ctx) => {
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
})
