import { Block, ColumnCollider, Floor, LIGHT, Model, PALETTE, PalaceLight, Ramp, Wall } from '../PalaceKit'
import { DAECHEONG, DOORS, HALL_COLUMN_TOP, HALL_RANGE, MARU, NUMARU, NUMARU_TOP, ONDOL, ONDOL_H, RAMP_RUN } from '../layout'

const H = HALL_RANGE
const D = DAECHEONG
const N = NUMARU
const O = ONDOL
const RAIL = 0.5
const THIN = 0.12
const MID_Z = (H.z[0] + H.z[1]) / 2
/** hall.py의 기둥 줄: 기단 가장자리에서 0.15 안쪽 */
const ROWS = [H.z[0] + 0.15, H.z[1] - 0.15]
const HANJI_GLOW = { color: LIGHT.hanji, intensity: 0.4 }

/**
 * 대청·누마루·온돌방 — 원작의 먹거리 골목. 기단 위 살림집으로, 대청은 남북이 트여 조정과 뒤뜰을 잇는다.
 * 기단 x[-18,18] · z[-40,-30]. 마루로 오르는 길은 전부 경사로다(layout.ts RAMP_RUN).
 * 기둥·목구조·지붕은 hall 모델, 기단·마루·난간·한지 벽은 박스다.
 */
export function DaecheongZone() {
  return (
    <group name="palace-daecheong">
      <Floor x={[-20, 20]} z={H.z} />
      {/* 기단과 마루 */}
      <Block x={H.x} z={H.z} y={[0, MARU - 0.08]} color={PALETTE.stone} surface="Granite" />
      <Block x={H.x} z={H.z} y={[MARU - 0.08, MARU]} color={PALETTE.maru} surface="Maru" />
      <Block x={N.x} z={N.z} y={[MARU, NUMARU_TOP]} color={PALETTE.maru} surface="Maru" />

      {/* 조정 → 대청, 조정 → 온돌방, 대청 → 뒤뜰 */}
      <Ramp x={[-3, 3]} z={[H.z[1], H.z[1] + RAMP_RUN]} from={0} to={MARU} toward="-z" />
      <Ramp x={DOORS.ondolSouth} z={[H.z[1], H.z[1] + RAMP_RUN]} from={0} to={MARU} toward="-z" />
      <Ramp x={[-3, 3]} z={[H.z[0] - RAMP_RUN, H.z[0]]} from={0} to={MARU} toward="+z" />
      {/* 대청 → 누마루 */}
      <Ramp x={[N.x[1], N.x[1] + 1.6]} z={DOORS.numaru} from={MARU} to={NUMARU_TOP} toward="-x" color={PALETTE.maru} surface="Maru" />

      <Model name="hall" position={[0, 0, MID_Z]} />
      {/* 대청과 누마루의 기둥 콜라이더 (온돌방 기둥은 벽에 묻힌다) */}
      {[D.x[0], -2.4, 2.4, D.x[1]].flatMap((x) =>
        ROWS.map((z) => <ColumnCollider key={`${x}:${z}`} x={x} z={z} base={MARU} height={HALL_COLUMN_TOP - MARU} />),
      )}
      {[N.x[0] + 0.15, -12.5].flatMap((x) =>
        ROWS.map((z) => <ColumnCollider key={`${x}:${z}`} x={x} z={z} base={NUMARU_TOP} height={HALL_COLUMN_TOP - NUMARU_TOP} />),
      )}

      {/* 누마루 — 난간만 두른 높은 마루 */}
      <Wall axis="x" at={N.z[1] - THIN / 2} from={N.x[0]} to={N.x[1]} base={NUMARU_TOP} height={RAIL} thickness={THIN} color={PALETTE.woodNew} surface="WoodBare" />
      <Wall axis="x" at={N.z[0] + THIN / 2} from={N.x[0]} to={N.x[1]} base={NUMARU_TOP} height={RAIL} thickness={THIN} color={PALETTE.woodNew} surface="WoodBare" />
      <Wall axis="z" at={N.x[0] + THIN / 2} from={N.z[0]} to={N.z[1]} base={NUMARU_TOP} height={RAIL} thickness={THIN} color={PALETTE.woodNew} surface="WoodBare" />
      <Wall axis="z" at={N.x[1]} from={N.z[0]} to={N.z[1]} base={NUMARU_TOP} height={RAIL} gaps={[DOORS.numaru]} thickness={THIN} color={PALETTE.woodNew} surface="WoodBare" />

      {/* 온돌방 — 한지가 안쪽에서 빛나는 닫힌 방. 문은 조정 쪽과 대청 쪽 */}
      <Wall axis="x" at={O.z[1] - 0.1} from={O.x[0]} to={O.x[1]} base={MARU} height={ONDOL_H} gaps={[DOORS.ondolSouth]} doorHeight={2} thickness={0.2} color={PALETTE.hanji} surface="Hanji" glow={HANJI_GLOW} />
      <Wall axis="x" at={O.z[0] + 0.1} from={O.x[0]} to={O.x[1]} base={MARU} height={ONDOL_H} thickness={0.2} color={PALETTE.hanji} surface="Hanji" glow={HANJI_GLOW} />
      <Wall axis="z" at={O.x[1] - 0.1} from={O.z[0]} to={O.z[1]} base={MARU} height={ONDOL_H} thickness={0.2} color={PALETTE.hanji} surface="Hanji" glow={HANJI_GLOW} />
      <Wall axis="z" at={O.x[0]} from={O.z[0]} to={O.z[1]} base={MARU} height={ONDOL_H} gaps={[DOORS.ondolWest]} doorHeight={2} thickness={0.2} color={PALETTE.hanji} surface="Hanji" glow={HANJI_GLOW} />
      <Block x={O.x} z={O.z} y={[MARU + ONDOL_H - 0.06, MARU + ONDOL_H]} color={PALETTE.plaster} surface="Hanji" solid={false} />

      {/* 모바일은 대청 등 하나를 누마루 쪽으로 당겨 둘을 겸한다 */}
      <PalaceLight position={[0, MARU + 2.6, MID_Z]} intensity={10} distance={16} only="high" />
      <PalaceLight position={[-12.5, NUMARU_TOP + 2.2, MID_Z]} intensity={5} distance={12} only="high" />
      <PalaceLight position={[-3, MARU + 2.6, MID_Z]} intensity={11} distance={19} only="low" />
    </group>
  )
}
