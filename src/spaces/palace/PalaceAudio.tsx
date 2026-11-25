import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { audioContext, noiseBuffer, noiseLoop, SpatialSource } from '../../core/audio/spatial'
import { FORECOURT, HALL_RANGE, ONDOL, POND } from './layout'

type Vec3 = [number, number, number]
const mid = (r: [number, number]) => (r[0] + r[1]) / 2

/**
 * 담장 너머 도시 소리가 닿는 거리. 소리는 앞마당 남쪽 끝에 놓이고 이 거리에서 0이 되므로,
 * 궁문(z 4~10)을 지나 조정에 들어서면 들리지 않는다 — 문을 넘는 순간 도시가 끊긴다.
 */
const CITY_SOURCE: Vec3 = [0, 2, FORECOURT.z[1] - 2]
const CITY_RANGE = 20

/** 짧은 잡음 한 번 — 굴뚝 장작 타닥. */
function click(src: SpatialSource, buf: AudioBuffer, freq: number, gain: number, len = 0.03) {
  const { ctx } = src
  const t = ctx.currentTime
  const n = ctx.createBufferSource()
  n.buffer = buf
  const f = ctx.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = 1.5
  const g = ctx.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  n.connect(f).connect(g).connect(src.out)
  n.start(t, Math.random() * 3)
  n.stop(t + len + 0.02)
}

/** 감쇠하는 사인 한 음. detune(Hz)·wobble(Hz)을 주면 음정이 천천히 흔들린다(피치 워블). */
function tone(src: SpatialSource, freq: number, gain: number, decay: number, at = 0, wobble = 0) {
  const { ctx } = src
  const t = ctx.currentTime + at
  const o = ctx.createOscillator()
  o.type = 'sine'
  o.frequency.value = freq
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
  o.connect(g).connect(src.out)
  const stops: OscillatorNode[] = [o]
  if (wobble) {
    const lfo = ctx.createOscillator()
    const depth = ctx.createGain()
    lfo.frequency.value = wobble
    depth.gain.value = freq * 0.012
    lfo.connect(depth).connect(o.frequency)
    lfo.start(t)
    stops.push(lfo)
  }
  o.start(t)
  for (const n of stops) n.stop(t + decay + 0.05)
}

/** 처마 풍경 — 바람이 없는데 한 번 울린다. 맑은 음 둘이 살짝 어긋나 겹친다. */
function chime(src: SpatialSource) {
  const base = [1568, 1760, 2093][Math.floor(Math.random() * 3)]!
  tone(src, base, 0.4, 2.6)
  tone(src, base * 2.76, 0.12, 1.4)
  if (Math.random() < 0.5) tone(src, base * 1.19, 0.25, 2.2, 0.35 + Math.random() * 0.4)
}

/** 안내 방송 — 말은 없고 차임만. 황종·태주·중려·임종·남려(국악 5음)로 오르내리는 짧은 가락이 느리게 흔들린다. */
const PENTA = [0, 2, 5, 7, 9, 12]
const PHRASE = [3, 4, 5, 4, 3, 1, 0]
function announce(src: SpatialSource) {
  ;[0, 4, 7, 12].forEach((semi, i) => tone(src, 523.25 * Math.pow(2, semi / 12), 0.35, 1.4, i * 0.42, 0.35))
  PHRASE.forEach((step, i) => tone(src, 293.66 * Math.pow(2, PENTA[step]! / 12), 0.22, 1.1, 2.6 + i * 0.62, 0.35))
}

/** 불규칙 간격으로 fn을 부른다. 정지 함수를 돌려준다 */
function every(fn: () => void, min: number, max = min) {
  let alive = true
  let timer = 0
  const loop = () => {
    if (!alive) return
    fn()
    timer = window.setTimeout(loop, (min + Math.random() * (max - min)) * 1000)
  }
  timer = window.setTimeout(loop, min * 1000 * Math.random())
  return () => {
    alive = false
    window.clearTimeout(timer)
  }
}

/**
 * 궁궐 앰비언스(PRD 16절): 담장 너머 도시 저음(앞마당에서만), 여름밤 풀벌레, 바람 없이 울리는 풍경,
 * 문풍지 떨림, 방지 물기척, 굴뚝 장작, 말 없는 안내 방송 차임. 외부 음원 없음, 대사·가사 없음.
 * 행랑 골목은 어느 소스의 범위에도 들지 않게 잡아 담장에 소리가 먹힌 듯 조용하다.
 */
export function PalaceAudio({ enabled }: { enabled: boolean }) {
  const { camera } = useThree()
  const sources = useRef<SpatialSource[]>([])

  useEffect(() => {
    if (!enabled) return
    const ctx = audioContext()
    const white = noiseBuffer(ctx, 'white', 4)
    const stops: (() => void)[] = []
    const made: SpatialSource[] = []
    const src = (p: Vec3, range: number, vol: number) => {
      const s = new SpatialSource(ctx, new THREE.Vector3(...p), range, vol)
      made.push(s)
      return s
    }
    const hallZ = mid(HALL_RANGE.z)

    // 도시 — 낮게 깔리는 웅웅거림과 먼 차 소리. 궁문 안쪽에는 닿지 않는다
    stops.push(noiseLoop(src(CITY_SOURCE, CITY_RANGE, 0.16), 'brown', { type: 'lowpass', freq: 130 }, 0.05))
    stops.push(noiseLoop(src(CITY_SOURCE, CITY_RANGE - 2, 0.035), 'white', { type: 'bandpass', freq: 700, q: 0.5 }, 0.09))
    // 풀벌레 — 조정 한가운데와 방지 쪽에서 서로 다른 높이로 운다. 앞마당과 행랑 골목에는 닿지 않는다
    stops.push(noiseLoop(src([0, 1, -13], 32, 0.05), 'white', { type: 'bandpass', freq: 4800, q: 7 }, 11))
    stops.push(noiseLoop(src([-6, 1, -20], 26, 0.03), 'white', { type: 'bandpass', freq: 3600, q: 9 }, 2.3))
    stops.push(noiseLoop(src([mid(POND.x), 1, mid(POND.z)], 21, 0.04), 'white', { type: 'bandpass', freq: 6200, q: 9 }, 3.7))
    // 처마 풍경 — 누마루 모서리와 회랑 북쪽 모서리
    for (const p of [[-18, 3.6, HALL_RANGE.z[1]], [18, 3.2, HALL_RANGE.z[1] + 1], [-18, 3.2, 2]] as Vec3[]) {
      const bell = src(p, 20, 0.12)
      stops.push(every(() => chime(bell), 16, 44))
    }
    // 문풍지 — 온돌방 안팎에서만 들리는 아주 작은 종이 떨림
    stops.push(noiseLoop(src([mid(ONDOL.x), 1.8, hallZ], 7, 0.02), 'white', { type: 'bandpass', freq: 2400, q: 1.2 }, 0.7))
    // 방지 — 거의 무음에 가까운 물기척
    stops.push(noiseLoop(src([mid(POND.x), 0, mid(POND.z)], 7, 0.012), 'brown', { type: 'lowpass', freq: 420 }, 0.11))
    // 굴뚝 장작
    const fire = src([17, 1, -42.2], 8, 0.22)
    stops.push(every(() => click(fire, white, 1500 + Math.random() * 2200, 0.5), 0.9, 4.5))
    // 안내 방송 차임 — 매표소와 동회랑 스피커
    for (const p of [[-7.5, 2.6, 15.5], [19, 3, -13]] as Vec3[]) {
      const speaker = src(p, 18, 0.07)
      stops.push(every(() => announce(speaker), 50, 95))
    }

    sources.current.push(...made)
    return () => {
      stops.forEach((s) => s())
      made.forEach((s) => s.dispose())
      sources.current = sources.current.filter((s) => !made.includes(s))
    }
  }, [enabled])

  const frame = useRef(0)
  useFrame(() => {
    if (!enabled || frame.current++ % 6) return
    for (const s of sources.current) s.update(camera.position)
  })

  return null
}
