import seedrandom from 'seedrandom'
import { CORRIDOR_BAYS, MARU, NUMARU_TOP, POND } from './layout'

export type Vec3 = [number, number, number]
export type PalacePropKind =
  | 'bangseok'
  | 'soban'
  | 'teacup'
  | 'seoan'
  | 'fan'
  | 'hoop'
  | 'arrow'
  | 'pot'
  | 'jegi'
  | 'stand'
  | 'broom'
  | 'lid'
  | 'gourd'
export type PalaceZoneName = 'daecheong' | 'numaru' | 'play' | 'route' | 'backyard' | 'pond'
export const PALACE_ZONES: PalaceZoneName[] = ['daecheong', 'numaru', 'play', 'route', 'backyard', 'pond']

export type PalacePropSpawn = { id: string; kind: PalacePropKind; position: Vec3; rotationY: number }

/** 소품 중심이 바닥에서 뜨는 높이(m) — 반높이에 살짝 여유 */
const REST: Record<PalacePropKind, number> = {
  bangseok: 0.05,
  soban: 0.15,
  teacup: 0.04,
  seoan: 0.16,
  fan: 0.02,
  hoop: 0.32,
  arrow: 0.03,
  pot: 0.24,
  jegi: 0.05,
  stand: 0.5,
  broom: 0.05,
  lid: 0.05,
  gourd: 0.07,
}
/** 소반·서안 윗면 높이 (모델 원점 기준) */
const SOBAN_TOP = 0.13
const SEOAN_TOP = 0.14

/**
 * 구역별 소품 스폰. 거시 구조(궁문·회랑·대청·방지·장독대 위치)는 layout.ts에 있고 여기서는 바꾸지 않는다 —
 * 재시드로 흔들리는 건 소품 배치와 홍사초롱이 걸린 칸뿐(PRD 04·16절).
 */
export function createPalaceDecor(seed: string, zone: PalaceZoneName): PalacePropSpawn[] {
  const rng = seedrandom(`${seed}:palace:${zone}`)
  const r = (a: number, b: number) => a + (b - a) * rng()
  const int = (a: number, b: number) => Math.floor(r(a, b + 1))
  const props: PalacePropSpawn[] = []
  const put = (kind: PalacePropKind, x: number, z: number, base = 0, rotationY = r(0, Math.PI * 2), lift = 0) =>
    props.push({ id: `${zone}-pprop-${props.length}`, kind, position: [x, base + REST[kind] + lift, z], rotationY })

  if (zone === 'daecheong') {
    // 소반을 가운데 두고 방석이 둥글게 놓였다. 찻잔은 방석보다 하나 적다(위화감)
    const cx = r(-3, 3)
    const cz = r(-36.5, -33.5)
    put('soban', cx, cz, MARU, r(0, Math.PI))
    const n = int(4, 6)
    const start = r(0, Math.PI * 2)
    for (let i = 0; i < n; i++) {
      const a = start + (i / n) * Math.PI * 2 + r(-0.12, 0.12)
      const d = r(1.15, 1.4)
      put('bangseok', cx + Math.cos(a) * d, cz + Math.sin(a) * d, MARU, -a + r(-0.15, 0.15))
    }
    for (let i = 0; i < n - 1; i++) {
      const a = start + (i / (n - 1)) * Math.PI * 2
      props.push({
        id: `${zone}-pprop-${props.length}`,
        kind: 'teacup',
        position: [cx + Math.cos(a) * 0.13, MARU + REST.soban + SOBAN_TOP + REST.teacup, cz + Math.sin(a) * 0.13],
        rotationY: 0,
      })
    }
    return props
  }

  if (zone === 'numaru') {
    // 서안 하나, 그 앞 방석, 서안 위의 부채
    const x = r(-16, -10)
    const z = r(-38, -32)
    const rot = r(-0.4, 0.4)
    put('seoan', x, z, NUMARU_TOP, rot)
    put('bangseok', x + Math.sin(rot) * 0.75, z + Math.cos(rot) * 0.75, NUMARU_TOP, rot)
    props.push({
      id: `${zone}-pprop-${props.length}`,
      kind: 'fan',
      position: [x + r(-0.15, 0.15), NUMARU_TOP + REST.seoan + SEOAN_TOP + REST.fan, z],
      rotationY: r(0, Math.PI * 2),
    })
    return props
  }

  if (zone === 'play') {
    // 전통놀이 체험 코너 — 마당 동쪽이나 서쪽 한 곳에 차려진다
    const s = rng() < 0.5 ? -1 : 1
    const px = s * r(8, 11)
    const pz = r(-20, -12)
    put('pot', px, pz)
    const arrows = int(4, 7)
    for (let i = 0; i < arrows; i++) {
      const a = r(0, Math.PI * 2)
      const d = r(0.5, 1.8)
      put('arrow', px + Math.cos(a) * d, pz + Math.sin(a) * d)
    }
    for (let i = 0, n = int(2, 3); i < n; i++) put('jegi', px + r(-2.5, 2.5), pz + r(2.2, 4))
    for (let i = 0, n = int(1, 2); i < n; i++) put('hoop', px + r(-2, 2), pz - r(2.2, 3.5), 0, r(0, Math.PI))
    return props
  }

  if (zone === 'route') {
    // 관람 동선 스탠드 — 회랑 한쪽을 따라 서 있고, 궁문 앞에 둘
    const s = rng() < 0.5 ? -1 : 1
    const n = int(3, 5)
    for (let i = 0; i < n; i++) put('stand', s * 17.2 + r(-0.2, 0.2), -5 - (i / (n - 1)) * 20 + r(-0.8, 0.8), 0, s > 0 ? Math.PI / 2 : -Math.PI / 2)
    for (const x of [-2.3, 2.3]) put('stand', x + r(-0.2, 0.2), r(11.2, 12.4), 0, r(-0.3, 0.3))
    return props
  }

  if (zone === 'backyard') {
    put('broom', r(-5, 2), r(-46, -42.8))
    // 장독대 경사로 옆 땅에 내려놓인 뚜껑 하나
    put('lid', r(-6.2, -4.6), r(-53, -47))
    return props
  }

  // pond: 방지에 뜬 바가지 — 가운데 섬은 피한다
  const cx = (POND.x[0] + POND.x[1]) / 2
  const cz = (POND.z[0] + POND.z[1]) / 2
  for (let tries = 0, n = int(1, 2); props.length < n && tries < 40; tries++) {
    const x = r(POND.x[0] + POND.run + 0.4, POND.x[1] - POND.run - 0.4)
    const z = r(POND.z[0] + 0.6, POND.z[1] - 0.6)
    if (Math.hypot(x - cx, z - cz) < POND.islandRadius + 0.5) continue
    props.push({ id: `${zone}-pprop-${props.length}`, kind: 'gourd', position: [x, POND.surface + 0.03, z], rotationY: r(0, Math.PI * 2) })
  }
  return props
}

/** 이번 시드에서 뚜껑이 열린 장독 (장독대의 몇 번째인지). */
export function pickOpenJar(seed: string, count: number): number {
  return Math.floor(seedrandom(`${seed}:palace:open-jar`)() * count)
}

/** 이번 시드에서 홍사초롱이 걸린 자리: 어느 회랑(side)의 몇 번째 기둥(index)인지. */
export function pickHongsa(seed: string): { side: -1 | 1; index: number } {
  const rng = seedrandom(`${seed}:palace:hongsa`)
  return { side: rng() < 0.5 ? -1 : 1, index: Math.floor(rng() * (CORRIDOR_BAYS + 1)) }
}
