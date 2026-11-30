import type { SpaceWorldProps } from '../types'
import { PalaceAtmosphere } from './PalaceAtmosphere'
import { PalaceProps } from './PalaceProps'
import { PalaceFragments } from './PalaceFragments'
import { MoonReflection } from './MoonReflection'
import { PalaceAudio } from './PalaceAudio'
import { GateZone } from './zones/GateZone'
import { CourtZone } from './zones/CourtZone'
import { DaecheongZone } from './zones/DaecheongZone'
import { BackyardZone } from './zones/BackyardZone'

/**
 * 밤의 궁궐 — PRD 16절, docs/space-palace-plan.md.
 * 궁문 → 조정 → 동회랑 → 온돌방 → 대청 → 누마루 → 뒤뜰(방지 → 행랑 골목 → 장독대) → 서회랑 → 궁문으로
 * 한 바퀴 도는 고리 동선. 2단계: 박스(콜라이더·담장·기단)에 표면 재질을 입히고, 회랑·남행각·궁문·대청 채의
 * 기둥·목구조·지붕과 초롱은 Blender 모델(art/blender/palace)이 맡는다.
 * 3단계: 물리 소품(PalaceProps)과 홍사초롱·열린 장독 자리는 재시드로 바뀐다.
 * 4단계: 파편(PalaceFragments), 물에만 비치는 달(MoonReflection), 찻잔 김·굴뚝 연기, 합성 앰비언스(PalaceAudio).
 * 5단계: 모바일 프리셋은 포인트 라이트 8개(데스크톱 12개), 먼 구역의 소품과 뒤뜰 장식은 거리로 감춘다(DistanceLod).
 */
export default function PalaceWorld({ reduceMotion, audioEnabled, quality }: SpaceWorldProps) {
  return (
    <>
      <PalaceAtmosphere quality={quality} />
      <GateZone />
      <CourtZone />
      <DaecheongZone />
      <BackyardZone reduceMotion={reduceMotion} quality={quality} />
      <PalaceProps reduceMotion={reduceMotion} />
      <PalaceFragments />
      <MoonReflection />
      <PalaceAudio enabled={audioEnabled} />
    </>
  )
}
