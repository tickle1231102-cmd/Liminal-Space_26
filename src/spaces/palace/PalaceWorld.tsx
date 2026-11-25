import type { SpaceWorldProps } from '../types'
import { PalaceAtmosphere } from './PalaceAtmosphere'
import { PalaceProps } from './PalaceProps'
import { GateZone } from './zones/GateZone'
import { CourtZone } from './zones/CourtZone'
import { DaecheongZone } from './zones/DaecheongZone'
import { BackyardZone } from './zones/BackyardZone'

/**
 * 밤의 궁궐 — PRD 16절, docs/space-palace-plan.md.
 * 궁문 → 조정 → 동회랑 → 온돌방 → 대청 → 누마루 → 뒤뜰(방지 → 행랑 골목 → 장독대) → 서회랑 → 궁문으로
 * 한 바퀴 도는 고리 동선. 2단계: 박스(콜라이더·담장·기단)에 표면 재질을 입히고, 회랑·남행각·궁문·대청 채의
 * 기둥·목구조·지붕과 초롱은 Blender 모델(art/blender/palace)이 맡는다.
 * 3단계: 물리 소품(PalaceProps)과 홍사초롱 자리는 재시드로 바뀐다. 고정 소품·파편·오디오는 뒤 단계.
 */
export default function PalaceWorld({ reduceMotion, quality }: SpaceWorldProps) {
  return (
    <>
      <PalaceAtmosphere quality={quality} />
      <GateZone />
      <CourtZone />
      <DaecheongZone />
      <BackyardZone reduceMotion={reduceMotion} />
      <PalaceProps />
    </>
  )
}
