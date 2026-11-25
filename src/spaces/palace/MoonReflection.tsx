import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { POND } from './layout'

/**
 * 하늘에는 달이 없고 물에만 달이 비친다(docs/space-palace-plan.md 2·6절).
 * 실제 반사가 아니라, "저 방향에 달이 있다면 수면 어디에 비칠까"를 매 프레임 계산해 그 자리에 밝은 원을 놓는다.
 * 그래서 걸으면 반사가 따라 움직이고, 고개를 들어 그 방향을 봐도 하늘은 비어 있다.
 */
const MOON_DIR = new THREE.Vector3(0.4, 0.34, -0.85).normalize()

type Pool = { y: number; radius: number; inside: (x: number, z: number) => boolean }

const POND_MID: [number, number] = [(POND.x[0] + POND.x[1]) / 2, (POND.z[0] + POND.z[1]) / 2]
/** 드므 수면 (deumeu.py: 높이 0.797, 반지름 0.43) — CourtZone의 DEUMEU와 같은 자리 */
const DRUMS: [number, number][] = [
  [-13, -26],
  [-13, 0],
  [13, -26],
  [13, 0],
]
const POOLS: Pool[] = [
  {
    y: POND.surface + 0.004,
    radius: 0.34,
    inside: (x, z) =>
      x > POND.x[0] + 0.5 && x < POND.x[1] - 0.5 && z > POND.z[0] + 0.4 && z < POND.z[1] - 0.4 && Math.hypot(x - POND_MID[0], z - POND_MID[1]) > POND.islandRadius + 0.35,
  },
  ...DRUMS.map(([dx, dz]) => ({ y: 0.8, radius: 0.1, inside: (x: number, z: number) => Math.hypot(x - dx, z - dz) < 0.3 })),
]

function moonTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,250,232,1)')
  grad.addColorStop(0.45, 'rgba(255,246,220,0.9)')
  grad.addColorStop(0.6, 'rgba(240,232,205,0.25)')
  grad.addColorStop(1, 'rgba(240,232,205,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

export function MoonReflection() {
  const map = useMemo(moonTexture, [])
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ camera }) => {
    POOLS.forEach((pool, i) => {
      const m = meshes.current[i]
      if (!m) return
      const h = camera.position.y - pool.y
      if (h <= 0) {
        m.visible = false
        return
      }
      // 눈에서 수면으로 내려간 시선을 뒤집으면 달 방향이 되는 점
      const t = h / MOON_DIR.y
      const x = camera.position.x + MOON_DIR.x * t
      const z = camera.position.z + MOON_DIR.z * t
      m.visible = pool.inside(x, z)
      if (m.visible) m.position.set(x, pool.y, z)
    })
  })
  return (
    <group name="palace-moon-reflection">
      {POOLS.map((pool, i) => (
        <mesh
          key={i}
          ref={(m) => {
            meshes.current[i] = m
          }}
          rotation={[-Math.PI / 2, 0, Math.atan2(MOON_DIR.x, -MOON_DIR.z)]}
          scale={[pool.radius * 2, pool.radius * 2 * 1.7, 1]}
          visible={false}
          renderOrder={4}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={map} transparent depthWrite={false} fog={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
