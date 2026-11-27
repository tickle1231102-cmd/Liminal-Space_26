import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { useMemo } from 'react'
import { DistanceLod } from '../../../core/world/DistanceLod'
import { Steam } from '../../../core/world/Steam'
import { Water } from '../../../core/world/WaterSurface'
import { Block, Box, Floor, Model, ModelRow, PALETTE, PalaceLight, Ramp, Wall } from '../PalaceKit'
import { useOpenJar } from '../PalaceProps'
import { ALLEY, BACKYARD, CORRIDOR_H, COURT, JANGDOK, POND, WALL_H } from '../layout'

const B = BACKYARD
const P = POND
const J = JANGDOK
const A = ALLEY
const POND_MID: [number, number] = [(P.x[0] + P.x[1]) / 2, (P.z[0] + P.z[1]) / 2]

/** 장독 — 줄마다 크기가 다르다 (지름, 높이) */
const JAR_ROWS: { z: number; d: number; h: number }[] = [
  { z: -53, d: 0.9, h: 1.0 },
  { z: -51, d: 0.7, h: 0.8 },
  { z: -49, d: 0.55, h: 0.6 },
  { z: -47, d: 0.4, h: 0.45 },
]
const JAR_X = [-15.2, -13.8, -12.4, -11]
/** jangdok.py의 기준 치수: 지름 0.7, 높이 0.87 */
const JARS = JAR_ROWS.flatMap((row) =>
  JAR_X.map((x) => ({
    position: [x, J.top, row.z] as [number, number, number],
    scale: [row.d / 0.7, row.h / 0.87, row.d / 0.7] as [number, number, number],
    row,
  })),
)
const CHIMNEY: [number, number] = [17, -42.2]
const SMOKE_X: [number, number] = [CHIMNEY[0] - 0.15, CHIMNEY[0] + 0.15]
/** 이 거리 밖에서는 뒤뜰의 장식을 그리지 않는다 (조정 북쪽 절반부터 보인다) */
const LOD_NEAR = 52
const SMOKE_Z: [number, number] = [CHIMNEY[1] - 0.15, CHIMNEY[1] + 0.15]

/**
 * 뒤뜰 — 원작의 백스테이지. 방지, 장독대, 담장 사이로 ㄱ자로 꺾이는 행랑 골목.
 * x[-20,20] · z[-58,-40]. 바깥 담장(x=±20, z=-58)도 여기서 세운다.
 */
export function BackyardZone({ reduceMotion, quality }: { reduceMotion: boolean; quality: 'high' | 'low' }) {
  // 뚜껑이 열린 장독 하나만 재시드로 바뀐다
  const open = useOpenJar(JARS.length)
  const { closed, opened } = useMemo(() => ({ closed: JARS.filter((_, i) => i !== open), opened: JARS.filter((_, i) => i === open) }), [open])
  return (
    <group name="palace-backyard">
      {/* 방지 구멍을 남기고 바닥을 네 조각으로 */}
      <Floor x={[B.x[0], P.x[0]]} z={B.z} color={PALETTE.earth} surface="Earth" />
      <Floor x={[P.x[1], B.x[1]]} z={B.z} color={PALETTE.earth} surface="Earth" />
      <Floor x={P.x} z={[P.z[1], B.z[1]]} color={PALETTE.earth} surface="Earth" />
      <Floor x={P.x} z={[B.z[0], P.z[0]]} color={PALETTE.earth} surface="Earth" />

      {/* 바깥 담장 — 기단 옆 통로(z[-40,-30])까지 이어져 회랑 바깥벽과 만난다 */}
      <Wall axis="x" at={B.z[0]} from={B.x[0]} to={B.x[1]} height={WALL_H} />
      <Wall axis="z" at={B.x[0]} from={B.z[0]} to={COURT.z[0]} height={WALL_H} />
      <Wall axis="z" at={B.x[1]} from={B.z[0]} to={COURT.z[0]} height={WALL_H} />
      {/* 담장과 회랑 바깥벽의 높이 차를 메우는 마구리 */}
      <Block x={[B.x[0] - 0.2, B.x[0] + 0.2]} z={[COURT.z[0] - 0.2, COURT.z[0]]} y={[WALL_H, CORRIDOR_H]} color={PALETTE.plaster} surface="Plaster" solid={false} />
      <Block x={[B.x[1] - 0.2, B.x[1] + 0.2]} z={[COURT.z[0] - 0.2, COURT.z[0]]} y={[WALL_H, CORRIDOR_H]} color={PALETTE.plaster} surface="Plaster" solid={false} />

      {/* 방지 — 평평한 바닥, 동·서 경사, 남·북 석축 */}
      <Block x={[P.x[0] + P.run, P.x[1] - P.run]} z={P.z} y={[P.bottom - 0.2, P.bottom]} color={PALETTE.stone} roughness={0.5} surface="Granite" />
      <Ramp x={[P.x[0], P.x[0] + P.run]} z={P.z} from={P.bottom} to={0} toward="-x" />
      <Ramp x={[P.x[1] - P.run, P.x[1]]} z={P.z} from={P.bottom} to={0} toward="+x" />
      <Block x={P.x} z={[P.z[0] - 0.2, P.z[0]]} y={[-0.6, 0]} color={PALETTE.stone} surface="Granite" />
      <Block x={P.x} z={[P.z[1], P.z[1] + 0.2]} y={[-0.6, 0]} color={PALETTE.stone} surface="Granite" />
      {/* 가운데 둥근 섬 */}
      <RigidBody type="fixed" colliders={false} position={[POND_MID[0], (P.bottom + 0.15) / 2, POND_MID[1]]}>
        <CuboidCollider args={[P.islandRadius * 0.8, (0.15 - P.bottom) / 2, P.islandRadius * 0.8]} />
        <mesh receiveShadow>
          <cylinderGeometry args={[P.islandRadius, P.islandRadius, 0.15 - P.bottom, 20]} />
          <meshStandardMaterial color={PALETTE.earth} roughness={0.9} />
        </mesh>
      </RigidBody>
      <Water id="palace-pond" x={P.x} z={P.z} y={P.surface} floor={P.bottom} color="#3d5a63" reduceMotion={reduceMotion} />

      {/* 장독대 */}
      <Block x={J.x} z={J.z} y={[0, J.top]} color={PALETTE.stone} surface="Granite" />
      <Ramp x={J.ramp.x} z={J.ramp.z} from={0} to={J.top} toward="-x" />
      {/* 장독 콜라이더 (겉모습은 아래 LOD 묶음의 모델) */}
      {JARS.map(({ position: [x, , z], row }) => (
        <Box key={`${x}:${z}`} position={[x, J.top + row.h / 2, z]} size={[row.d * 0.8, row.h, row.d * 0.8]} visible={false} />
      ))}

      {/* 행랑 골목 안담 — 북쪽 줄(열린 협문 하나)과 서쪽 줄 */}
      <Wall axis="x" at={A.northZ} from={A.westX} to={A.eastEnd} height={WALL_H} gaps={[A.openGate]} />
      <Wall axis="z" at={A.westX} from={A.northZ} to={A.southEnd} height={WALL_H} />
      {/* 굴뚝 */}
      <Block x={[CHIMNEY[0] - 0.4, CHIMNEY[0] + 0.4]} z={[CHIMNEY[1] - 0.4, CHIMNEY[1] + 0.4]} y={[0, 3]} color="#6e6a62" surface="WallStone" />
      {/* 보이기만 하는 것들 — 대청 채에 가려 조정 남쪽에서는 보이지 않으므로 멀면 그리지 않는다. 콜라이더와 조명은 밖에 둔다 */}
      <DistanceLod center={[0, 0, -49]} near={LOD_NEAR}>
        <Model name="pine" position={[POND_MID[0], 0.15, POND_MID[1]]} rotationY={0.8} />
        {/* 장독 — 줄마다 크기만 다르다. 하나만 뚜껑이 열려 물이 차 있다 */}
        <ModelRow name="jangdok" items={closed} />
        <ModelRow name="jangdok_open" items={opened} />
        {/* 닫힌 협문 — 안담에 붙은 문짝 */}
        {A.closedGates.map((x) => (
          <Box key={x} position={[x, 0.95, A.northZ - 0.22]} size={[1.1, 1.9, 0.06]} color={PALETTE.wood} solid={false} />
        ))}
        <Box position={[A.westX - 0.22, 0.95, -50]} size={[0.06, 1.9, 1.1]} color={PALETTE.wood} solid={false} />
        {/* 굴뚝 연기 — 아주 느리게 오른다 */}
        <Steam x={SMOKE_X} z={SMOKE_Z} y={3.05} count={quality === 'low' ? 6 : 14} opacity={0.035} color="#8f9096" rise={5} reduceMotion={reduceMotion} />
      </DistanceLod>

      <PalaceLight position={[POND_MID[0], 2.4, P.z[1] + 1.5]} intensity={6} distance={14} />
      <PalaceLight position={[-12, 2.4, -44.5]} intensity={6} distance={14} only="high" />
      <PalaceLight position={[-18.7, 2, -50]} intensity={4} distance={10} only="high" />
      {/* 모바일은 장독대 등 하나가 골목 어귀까지 맡는다 */}
      <PalaceLight position={[-14, 2.4, -46]} intensity={7} distance={17} only="low" />
    </group>
  )
}
