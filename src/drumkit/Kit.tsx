import type { ReactNode } from 'react'
import { MeshStandardMaterial } from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import type { PieceId } from './pieces'
import { Cymbal, Drum, HiHat, Rod, Stand, type Vec3 } from './parts'

export type KitProps = {
  /** How many times each piece has been hit. A change starts its animation. */
  hits: Record<PieceId, number>
  hovered: PieceId | null
  onHit: (id: PieceId) => void
  onHover: (id: PieceId) => void
  onUnhover: (id: PieceId) => void
}

const hickory = new MeshStandardMaterial({ color: '#d3a870', roughness: 0.6 })

/**
 * The whole kit, laid out from the drummer's seat. One unit is about a foot,
 * +X is the drummer's right and +Z points back towards the throne.
 */
export default function Kit({ hits, hovered, onHit, onHover, onUnhover }: KitProps) {
  const state = (id: PieceId) => ({ hits: hits[id], highlighted: hovered === id })

  /** Makes everything inside it count as one clickable piece */
  const piece = (id: PieceId, position: Vec3, children: ReactNode) => (
    <group
      position={position}
      // Pointer down rather than click, so the sound lands with the finger
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        if (event.button !== 0) return
        event.stopPropagation()
        onHit(id)
      }}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation()
        if (event.pointerType !== 'touch') onHover(id)
      }}
      onPointerOut={() => onUnhover(id)}
    >
      {children}
    </group>
  )

  return (
    <group>
      {piece(
        'hihat',
        [-2.5, 0, 0],
        <>
          <Stand height={3.05} />
          <group position-y={2.75}>
            <HiHat radius={0.6} {...state('hihat')} />
          </group>
        </>,
      )}

      {piece(
        'snare',
        [-1.25, 0, 0.55],
        <>
          <Stand height={1.7} spread={0.5} />
          <group position-y={1.92} rotation-x={0.06}>
            <Drum radius={0.6} depth={0.45} lugs={8} {...state('snare')} />
          </group>
        </>,
      )}

      {piece(
        'kick',
        [0, 0, -0.9],
        <>
          {/* Tipped on its side: the played head faces the drummer */}
          <group position-y={0.97} rotation-x={Math.PI / 2}>
            <Drum radius={0.92} depth={1.4} woodHoops lugs={8} {...state('kick')} />
          </group>
          <Rod from={[-0.8, 0.6, -0.4]} to={[-1.15, 0.03, -0.7]} />
          <Rod from={[0.8, 0.6, -0.4]} to={[1.15, 0.03, -0.7]} />
          {/* Pedal and beater */}
          <mesh position={[0, 0.1, 1.15]} rotation-x={0.16} castShadow>
            <boxGeometry args={[0.26, 0.04, 0.75]} />
            <meshStandardMaterial color="#8d8a86" metalness={0.9} roughness={0.4} />
          </mesh>
          <Rod from={[0, 0.15, 0.85]} to={[0, 0.85, 0.95]} radius={0.02} />
          <mesh position={[0, 0.88, 0.93]} castShadow>
            <sphereGeometry args={[0.09, 14, 10]} />
            <meshStandardMaterial color="#cfc7b8" roughness={0.9} />
          </mesh>
        </>,
      )}

      {/* Tom mount: a post out of the kick with an arm to each tom */}
      <Rod from={[0, 1.85, -1.05]} to={[0, 2.55, -1.05]} radius={0.045} />
      <Rod from={[0, 2.45, -1.05]} to={[-0.4, 2.5, -0.9]} />
      <Rod from={[0, 2.45, -1.05]} to={[0.4, 2.5, -0.9]} />

      {piece(
        'tom1',
        [-0.58, 2.55, -0.85],
        <group rotation={[0.36, 0, -0.08]}>
          <Drum radius={0.44} depth={0.6} {...state('tom1')} />
        </group>,
      )}

      {piece(
        'tom2',
        [0.58, 2.55, -0.85],
        <group rotation={[0.36, 0, 0.08]}>
          <Drum radius={0.5} depth={0.66} {...state('tom2')} />
        </group>,
      )}

      {piece(
        'floortom',
        [1.45, 0, 0.5],
        <>
          <group position-y={1.4}>
            <Drum radius={0.7} depth={1.3} headColor="#070708" lugs={8} {...state('floortom')} />
          </group>
          {[0.5, 2.6, 4.7].map((angle) => {
            const x = Math.cos(angle) * 0.77
            const z = Math.sin(angle) * 0.77
            return <Rod key={angle} from={[x, 1.5, z]} to={[x, 0.02, z]} />
          })}
          <Stick from={[-0.5, 2.12, 0.42]} to={[0.42, 2.12, -0.5]} />
          <Stick from={[-0.24, 2.12, 0.6]} to={[0.5, 2.12, -0.36]} />
        </>,
      )}

      {piece(
        'ride',
        [2.55, 0, -0.5],
        <>
          <Stand height={3.12} spread={0.75} />
          <group position-y={3} rotation={[0.3, 0, 0.16]}>
            <Cymbal radius={0.9} {...state('ride')} />
          </group>
        </>,
      )}
    </group>
  )
}

function Stick({ from, to }: { from: Vec3; to: Vec3 }) {
  return (
    <group>
      <Rod from={from} to={to} radius={0.026} material={hickory} />
      <mesh position={to} material={hickory} castShadow>
        <sphereGeometry args={[0.038, 10, 8]} />
      </mesh>
    </group>
  )
}
