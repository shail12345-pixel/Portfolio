import type { Ref } from 'react'
import type { Group } from 'three'
import { OBJECTS, OBJECT_IDS } from './objects'

/**
 * Unseen stand-ins for everything in the room, for working out what's being
 * pointed at and which labels are covered. Real drums have thousands of
 * triangles each; these have a few dozen.
 */
export default function Targets({ ref }: { ref: Ref<Group> }) {
  return (
    <group ref={ref} visible={false}>
      {OBJECT_IDS.flatMap((id) =>
        OBJECTS[id].volumes.map((volume, i) =>
          'size' in volume ? (
            <mesh key={id + i} name={id} userData={{ piece: volume.piece }} position={volume.at} rotation-y={volume.turn ?? 0}>
              <boxGeometry args={volume.size} />
            </mesh>
          ) : (
            <mesh
              key={id + i}
              name={id} userData={{ piece: volume.piece }}
              position={volume.at}
              rotation-x={volume.onSide ? Math.PI / 2 : 0}
            >
              <cylinderGeometry args={[volume.radius, volume.radius, volume.height, 20]} />
            </mesh>
          ),
        ),
      )}
    </group>
  )
}
