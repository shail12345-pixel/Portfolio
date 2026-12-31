import { useEffect, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { projects } from '../data/projects'
import { useReducedMotion } from './hooks'
import { DESK, MONITOR } from './layout'
import { darkPlastic } from './materials'
import { BEAT_S, color } from './tokens'

const WIDTH = 1280
const HEIGHT = 720

/** What the screen shows, sliding between projects like a deck of slides */
class Screen {
  readonly texture: CanvasTexture
  /** Where it is in the list. Between whole numbers, it's mid-slide. */
  position = 0
  private readonly ctx: CanvasRenderingContext2D
  private readonly images = new Map<number, HTMLImageElement>()

  constructor() {
    const canvas = document.createElement('canvas')
    canvas.width = WIDTH
    canvas.height = HEIGHT
    this.ctx = canvas.getContext('2d')!
    this.texture = new CanvasTexture(canvas)
    this.texture.colorSpace = SRGBColorSpace
    this.texture.anisotropy = 8
    this.draw()
  }

  load(onLoad: () => void) {
    projects.forEach(({ image }, i) => {
      if (!image || this.images.has(i)) return
      const element = new Image()
      element.onload = () => {
        this.images.set(i, element)
        this.draw()
        onLoad()
      }
      element.src = image
    })
  }

  show(position: number) {
    this.position = position
    this.draw()
  }

  private draw() {
    const { ctx, position } = this
    ctx.fillStyle = color.night
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    for (const i of new Set([Math.floor(position), Math.ceil(position)])) {
      this.drawSlide(i, (i - position) * WIDTH)
    }
    this.texture.needsUpdate = true
  }

  private drawSlide(index: number, left: number) {
    const image = this.images.get(index)
    if (!image) {
      // No screenshot, or not here yet
      this.ctx.fillStyle = color.paper
      this.ctx.font = '800 72px Archivo, system-ui, sans-serif'
      this.ctx.textAlign = 'center'
      this.ctx.fillText(projects[index]?.name ?? '', left + WIDTH / 2, HEIGHT / 2)
      return
    }
    // As large as fits without cropping
    const scale = Math.min(WIDTH / image.width, HEIGHT / image.height)
    const width = image.width * scale
    const height = image.height * scale
    this.ctx.drawImage(image, left + (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height)
  }
}

export default function Monitor({ project }: { project: number }) {
  const { x, y, z, width, height } = MONITOR
  const invalidate = useThree((state) => state.invalidate)
  const reducedMotion = useReducedMotion()
  const [screen] = useState(() => new Screen())
  const slide = useRef({ from: 0, to: 0, progress: 1 })

  useEffect(() => screen.load(invalidate), [screen, invalidate])

  useEffect(() => {
    if (slide.current.to === project) return
    slide.current = { from: screen.position, to: project, progress: 0 }
    invalidate()
  }, [project, screen, invalidate])

  useFrame((_, delta) => {
    const now = slide.current
    if (now.progress === 1) return
    now.progress = reducedMotion
      ? 1
      : Math.min(1, now.progress + Math.min(delta, 1 / 20) / (BEAT_S / 2))
    const eased = 1 - (1 - now.progress) ** 3
    screen.show(now.from + (now.to - now.from) * eased)
    invalidate()
  })

  return (
    <group position={[x, y, z]}>
      <mesh material={darkPlastic} castShadow>
        <boxGeometry args={[width + 0.1, height + 0.1, 0.09]} />
      </mesh>
      <mesh position-z={0.05}>
        <planeGeometry args={[width, height]} />
        {/* Held below 1, so a white page can't glow like the cymbals do */}
        <meshBasicMaterial map={screen.texture} color="#e4e4e4" fog={false} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.28, -0.06]} material={darkPlastic}>
        <boxGeometry args={[0.2, 0.6, 0.06]} />
      </mesh>
      <mesh position={[0, DESK.height - y + 0.025, 0]} material={darkPlastic}>
        <boxGeometry args={[0.85, 0.05, 0.55]} />
      </mesh>
    </group>
  )
}
