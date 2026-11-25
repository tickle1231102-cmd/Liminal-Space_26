import { useMemo } from 'react'
import { useWorldSeed } from '../../core/proc/WorldSeedContext'
import { PalaceProp } from './PalaceProp'
import { createPalaceDecor, PALACE_ZONES, pickHongsa } from './createPalaceDecor'

/** 재시드(R)마다 소품만 다시 뿌린다 — 동선과 랜드마크는 고정. */
export function PalaceProps() {
  const { seed, generation } = useWorldSeed()
  const props = useMemo(() => PALACE_ZONES.flatMap((zone) => createPalaceDecor(`${seed}:${generation}`, zone)), [seed, generation])
  return (
    <group name="palace-props">
      {props.map((p) => (
        <PalaceProp key={`${generation}:${p.id}`} id={p.id} kind={p.kind} position={p.position} rotationY={p.rotationY} />
      ))}
    </group>
  )
}

/** 이번 시드에서 홍사초롱이 걸린 자리. */
export function useHongsa() {
  const { seed, generation } = useWorldSeed()
  return useMemo(() => pickHongsa(`${seed}:${generation}`), [seed, generation])
}
