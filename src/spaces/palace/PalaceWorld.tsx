import { CuboidCollider, RigidBody } from '@react-three/rapier'
import type { SpaceWorldProps } from '../types'
import { PalaceAtmosphere } from './PalaceAtmosphere'
import { GROUNDS } from './layout'

const BAKSEOK = '#8d8a82'

/**
 * 밤의 궁궐 — PRD 16절, docs/space-palace-plan.md.
 * 0단계: 공간 등록과 빈 박석 마당만 있다. 구역(궁문·조정·회랑·대청·뒤뜰)은 1단계 화이트박스에서 zones/에 채운다.
 */
export default function PalaceWorld(_props: SpaceWorldProps) {
  const w = GROUNDS.x[1] - GROUNDS.x[0]
  const d = GROUNDS.z[1] - GROUNDS.z[0]
  const cx = (GROUNDS.x[0] + GROUNDS.x[1]) / 2
  const cz = (GROUNDS.z[0] + GROUNDS.z[1]) / 2

  return (
    <>
      <PalaceAtmosphere />
      {/* 박석 바닥: 윗면이 y = 0 */}
      <RigidBody type="fixed" colliders={false} position={[cx, -0.1, cz]}>
        <CuboidCollider args={[w / 2, 0.1, d / 2]} />
        <mesh receiveShadow>
          <boxGeometry args={[w, 0.2, d]} />
          <meshStandardMaterial color={BAKSEOK} roughness={0.9} />
        </mesh>
      </RigidBody>
    </>
  )
}
