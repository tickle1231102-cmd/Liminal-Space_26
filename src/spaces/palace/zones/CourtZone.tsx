import { useMemo } from 'react'
import type { InstanceXform } from '../../../core/world/GltfAsset'
import { getQuality } from '../../../core/world/quality'
import { Block, Box, ColumnCollider, Floor, LanternLight, ModelRow, PALETTE, Wall } from '../PalaceKit'
import { useHongsa } from '../PalaceProps'
import { CORRIDOR_BAY, CORRIDOR_BAYS, CORRIDOR_EAST, CORRIDOR_H, CORRIDOR_WEST, COURT } from '../layout'

const C = COURT
/** column.py의 기둥 높이 (hanok.COLUMN_TOP) */
const COLUMN_H = 2.85
/** 회랑 기둥 줄 (z) */
const COLUMN_Z = Array.from({ length: CORRIDOR_BAYS + 1 }, (_, i) => C.z[1] - i * CORRIDOR_BAY)
/** 품계석 줄 (z) */
const RANK_Z = [-4, -8, -12, -16, -20, -24]
const SIDES = [-1, 1] as const

const columns: InstanceXform[] = SIDES.flatMap((s) => COLUMN_Z.map((z) => ({ position: [s * C.x[1], 0, z] as [number, number, number] })))
/** corridor_bay.py: 길이 방향이 모델 X, 벽 쪽이 모델 +Z — 동쪽은 +90°, 서쪽은 -90°로 돌려 벽이 바깥을 향하게 */
const bays: InstanceXform[] = SIDES.flatMap((s) =>
  Array.from({ length: CORRIDOR_BAYS }, (_, i) => ({
    position: [s * (C.x[1] + 2), 0, C.z[1] - (i + 0.5) * CORRIDOR_BAY] as [number, number, number],
    rotationY: (s * Math.PI) / 2,
  })),
)
/** 빛을 내는 초롱의 기둥 번호 — 데스크톱은 회랑마다 셋, 모바일은 둘 (초롱 모델은 전부 걸려 있고 스스로 빛난다) */
const LIT = { high: [1, 5, 9], low: [2, 8] }
/** 초롱은 기둥마다 회랑 안쪽 들보에 걸린다 */
const lanterns = SIDES.flatMap((s) =>
  COLUMN_Z.map((z, i) => ({
    position: [s * (C.x[1] + 0.9), COLUMN_H, z] as [number, number, number],
    side: s,
    index: i,
  })),
)
/** 드므 — 마당 네 모서리 (고정) */
const DEUMEU: InstanceXform[] = [-13, 13].flatMap((x) => [-26, 0].map((z) => ({ position: [x, 0, z] as [number, number, number] })))

/**
 * 조정과 회랑 — 원작의 미드웨이. 박석 마당을 동·서 회랑이 두르고 어도가 대청을 가리킨다.
 * 조정 x[-16,16] · z[-30,4], 회랑 x[±16,±20]
 */
export function CourtZone() {
  // 홍사초롱이 걸린 칸만 재시드로 바뀐다 — 나머지는 전부 청사초롱
  const hongsa = useHongsa()
  const { blue, red } = useMemo(() => {
    const isRed = (l: (typeof lanterns)[number]) => l.side === hongsa.side && l.index === hongsa.index
    return { blue: lanterns.filter((l) => !isRed(l)), red: lanterns.filter(isRed) }
  }, [hongsa])
  return (
    <group name="palace-court">
      <Floor x={[CORRIDOR_WEST.x[0], CORRIDOR_EAST.x[1]]} z={C.z} />
      {/* 어도 — 보이기만 하는 낮은 길 */}
      <Block x={[-1.5, 1.5]} z={[C.z[0] + 2.4, C.z[1]]} y={[0, 0.04]} color="#a29e94" surface="Granite" solid={false} />

      {/* 품계석 두 줄 */}
      {RANK_Z.flatMap((z) =>
        [-3, 3].map((x) => (
          <Box key={`${x}:${z}`} position={[x, 0.3, z]} size={[0.28, 0.6, 0.22]} color={PALETTE.stone} surface="Granite" />
        )),
      )}
      {/* 드므 — 물이 가득 찬 무쇠 독. 겉모습은 모델, 콜라이더는 박스 */}
      <ModelRow name="deumeu" items={DEUMEU} />
      {DEUMEU.map(({ position: [x, , z] }) => (
        <Box key={`${x}:${z}`} position={[x, 0.4, z]} size={[0.9, 0.8, 0.9]} visible={false} />
      ))}

      {/* 회랑 — 바깥 회벽은 박스, 기둥·목구조·지붕·초롱은 모델 */}
      {SIDES.map((s) => (
        <group key={s}>
          <Wall axis="z" at={s * CORRIDOR_EAST.x[1]} from={C.z[0]} to={C.z[1]} height={CORRIDOR_H} color={PALETTE.plaster} surface="Plaster" />
          {COLUMN_Z.map((z) => (
            <ColumnCollider key={z} x={s * C.x[1]} z={z} height={COLUMN_H} />
          ))}
        </group>
      ))}
      <ModelRow name="column" items={columns} />
      <ModelRow name="corridor_bay" items={bays} />
      <ModelRow name="lantern_cheongsa" items={blue} />
      <ModelRow name="lantern_hongsa" items={red} />
      {lanterns
        .filter((l) => LIT[getQuality()].includes(l.index))
        .map((l) => (
          <LanternLight key={l.position.join()} position={[l.position[0], COLUMN_H - 0.4, l.position[2]]} />
        ))}
    </group>
  )
}
