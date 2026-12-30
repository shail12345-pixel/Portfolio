import { CanvasTexture, RepeatWrapping } from 'three'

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

/** White in the middle, black at the rim. Used to dissolve edges into dark. */
export const radialFade = draw(256, 256, (ctx) => {
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.35, '#bbb')
  gradient.addColorStop(0.7, '#2a2a2a')
  gradient.addColorStop(1, '#000')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
})
