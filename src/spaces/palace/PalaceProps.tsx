import { useMemo } from 'react'
import { useWorldSeed } from '../../core/proc/WorldSeedContext'
import { DistanceLod } from '../../core/world/DistanceLod'
import { PalaceProp } from './PalaceProp'
import { createPalaceDecor, PALACE_ZONES, pickHongsa, pickOpenJar, type PalaceZoneName } from './createPalaceDecor'

/**
 * 구역별 소품 묶음의 중심 — 이 거리보다 멀면 그리지 않는다(물리는 그대로 돈다).
 * 안개가 18 m에서 시작하므로 44 m 밖의 작은 소품은 켜지고 꺼지는 것이 보이지 않는다.
 * 동선 스탠드(route)는 궁문 앞과 회랑에 걸쳐 있어 묶지 않는다.
 */
const LOD_CENTER: Partial<Record<PalaceZoneName, [number, number, number]>> = {
  daecheong: [0, 0.6, -35],
  numaru: [-12.5, 1, -35],
  play: [0, 0, -16],
  backyard: [-2, 0, -48],
  pond: [11, 0, -49],
}
const LOD_NEAR = 44

/** 재시드(R)마다 소품만 다시 뿌린다 — 동선과 랜드마크는 고정. */
export function PalaceProps({ reduceMotion }: { reduceMotion: boolean }) {
  const { seed, generation } = useWorldSeed()
  const zones = useMemo(
    () => PALACE_ZONES.map((zone) => ({ zone, props: createPalaceDecor(`${seed}:${generation}`, zone) })),
    [seed, generation],
  )
  // 대청의 찻잔 가운데 하나에서만 김이 오른다
  const steaming = zones.flatMap((z) => z.props).find((p) => p.kind === 'teacup')?.id
  return (
    <group name="palace-props">
      {zones.map(({ zone, props }) => {
        const items = props.map((p) => (
          <PalaceProp
            key={`${generation}:${p.id}`}
            id={p.id}
            kind={p.kind}
            position={p.position}
            rotationY={p.rotationY}
            steaming={p.id === steaming}
            reduceMotion={reduceMotion}
          />
        ))
        const center = LOD_CENTER[zone]
        return center ? (
          <DistanceLod key={zone} center={center} near={LOD_NEAR}>
            {items}
          </DistanceLod>
        ) : (
          <group key={zone}>{items}</group>
        )
      })}
    </group>
  )
}

/** 이번 시드에서 뚜껑이 열린 장독. */
export function useOpenJar(count: number) {
  const { seed, generation } = useWorldSeed()
  return useMemo(() => pickOpenJar(`${seed}:${generation}`, count), [seed, generation, count])
}

/** 이번 시드에서 홍사초롱이 걸린 자리. */
export function useHongsa() {
  const { seed, generation } = useWorldSeed()
  return useMemo(() => pickHongsa(`${seed}:${generation}`), [seed, generation])
}
