import { Block, Box, ColumnCollider, Floor, LIGHT, Model, ModelRow, PALETTE, PalaceLight, Wall } from '../PalaceKit'
import { CORRIDOR_BAY, CORRIDOR_H, FORECOURT, GATE, GATE_OPEN, SOUTH_RANGE, WALL_H } from '../layout'

const F = FORECOURT
const S = SOUTH_RANGE
const GATE_MID_Z = (GATE.z[0] + GATE.z[1]) / 2
const DOOR_H = 3
/** 궁문 모델(gate.py)의 기둥 높이와 줄 간격 */
const GATE_COLUMN_H = 4.6
const GATE_ROW = 2.7

/** 남행각 칸 (range_bay.py, 한 칸 3.4 m) — 궁문 양옆으로 다섯 칸씩 */
const RANGE_BAYS = [-1, 1].flatMap((s) =>
  Array.from({ length: 5 }, (_, i) => ({
    position: [s * (GATE.x[1] + (i + 0.5) * CORRIDOR_BAY), 0, GATE_MID_Z] as [number, number, number],
  })),
)

/**
 * 매표소 앞마당과 궁문 — 원작의 정문 광장. 아스팔트에서 삼문 가운데 칸을 지나면 박석이 시작된다.
 * 앞마당 x[-12,12] · z[10,26], 남행각 x[-20,20] · z[4,10]
 */
export function GateZone() {
  return (
    <group name="palace-gate">
      <Floor x={F.x} z={F.z} color={PALETTE.asphalt} surface="Asphalt" />
      <Floor x={GATE.x} z={GATE.z} />

      {/* 앞마당 담장 */}
      <Wall axis="z" at={F.x[0]} from={F.z[0]} to={F.z[1]} height={WALL_H} />
      <Wall axis="z" at={F.x[1]} from={F.z[0]} to={F.z[1]} height={WALL_H} />
      <Wall axis="x" at={F.z[1]} from={F.x[0]} to={F.x[1]} height={WALL_H} />

      {/* 매표소 — 유리창만 켜져 있다 */}
      <Block x={[-9, -6]} z={[13, 15.5]} y={[0, 2.6]} color="#c9c6bd" />
      <Box position={[-7.5, 1.5, 15.53]} size={[2.2, 0.9, 0.04]} color="#101418" emissive={LIGHT.booth} emissiveIntensity={1.2} solid={false} />
      <PalaceLight position={[-7.5, 2, 17]} color={LIGHT.booth} intensity={8} distance={12} />
      {/* 야간 개장 입간판, 관람 안내판 */}
      <Block x={[-4.6, -3.8]} z={[12.4, 12.6]} y={[0, 1.6]} color="#1b1d22" />
      <Block x={[6.2, 8.2]} z={[13, 13.2]} y={[0, 1.9]} color="#3a3d44" />

      {/* 남행각 — 회벽 몸체는 박스, 목구조와 지붕은 칸 모델 */}
      <Block x={[S.x[0], GATE.x[0]]} z={S.z} y={[0, CORRIDOR_H]} color={PALETTE.plaster} surface="Plaster" />
      <Block x={[GATE.x[1], S.x[1]]} z={S.z} y={[0, CORRIDOR_H]} color={PALETTE.plaster} surface="Plaster" />
      <ModelRow name="range_bay" items={RANGE_BAYS} />

      {/* 삼문 — 겉모습은 gate 모델. 닫힌 양옆 칸, 열린 문짝, 길가 기둥만 콜라이더로 둔다 */}
      <Model name="gate" position={[0, 0, GATE_MID_Z]} />
      <Block x={[GATE.x[0], GATE_OPEN[0]]} z={[GATE_MID_Z - 0.15, GATE_MID_Z + 0.15]} y={[0, DOOR_H]} visible={false} />
      <Block x={[GATE_OPEN[1], GATE.x[1]]} z={[GATE_MID_Z - 0.15, GATE_MID_Z + 0.15]} y={[0, DOOR_H]} visible={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box position={[s * 1.12, DOOR_H / 2, GATE_MID_Z - 0.62]} size={[0.1, DOOR_H, 1.12]} visible={false} />
          <ColumnCollider x={s * 1.2} z={GATE_MID_Z - GATE_ROW} height={GATE_COLUMN_H} />
          <ColumnCollider x={s * 1.2} z={GATE_MID_Z + GATE_ROW} height={GATE_COLUMN_H} />
        </group>
      ))}
    </group>
  )
}
