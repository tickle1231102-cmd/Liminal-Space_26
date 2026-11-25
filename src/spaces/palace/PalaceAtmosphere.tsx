import { useMemo } from 'react'
import * as THREE from 'three'

/** 위쪽 반구에 흩은 별. 시드를 고정해 재시드해도 하늘은 그대로다. */
function useStarGeometry(count: number) {
  return useMemo(() => {
    let s = 20260
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // 지평선 바로 위는 비워 담장 너머가 번잡해지지 않게 한다
      const y = 0.12 + 0.88 * rnd()
      const a = rnd() * Math.PI * 2
      const r = Math.sqrt(1 - y * y)
      positions.set([Math.cos(a) * r * 120, y * 120, Math.sin(a) * r * 120], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [count])
}

/**
 * 궁궐의 밤공기 — 달 없는 여름밤(docs/space-palace-plan.md 6절). 달은 물에만 비친다.
 * 흐린 별과 약한 하늘빛만 깔고, 가까운 빛은 초롱과 창호가 맡는다.
 */
export function PalaceAtmosphere({ quality }: { quality: 'high' | 'low' }) {
  const stars = useStarGeometry(quality === 'low' ? 350 : 900)
  return (
    <>
      <color attach="background" args={['#070a12']} />
      <fog attach="fog" args={['#0b0f1a', 18, 90]} />
      {/* 카메라 far(140) 안쪽 반지름. 안개를 받지 않고 거리와 상관없이 같은 크기로 찍힌다 */}
      <points geometry={stars} frustumCulled={false}>
        <pointsMaterial color="#cfd8ee" size={1.8} sizeAttenuation={false} fog={false} transparent opacity={0.6} depthWrite={false} />
      </points>
      <ambientLight intensity={0.35} color="#9fb0d0" />
      <hemisphereLight args={['#7f93c0', '#1a1712', 0.6]} />
      <directionalLight position={[-18, 30, 12]} intensity={0.5} color="#b8c6e6" />
    </>
  )
}
