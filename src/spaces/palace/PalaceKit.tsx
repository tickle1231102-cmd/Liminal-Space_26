import { useMemo } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { CuboidCollider, RigidBody } from '@react-three/rapier'
import { GltfAsset, GltfInstances, spaceModel, type InstanceXform } from '../../core/world/GltfAsset'
import { ModelBoundary } from '../../core/world/ModelBoundary'
import { getQuality } from '../../core/world/quality'
import type { Range } from './layout'

/**
 * 궁궐 키트 — 박스로 담장·기단·바닥을 짓고, 겉은 공용 표면 재질(art/blender/palace/surfaces.py)을 입힌다.
 * 지붕·기둥·목구조는 Blender 모델(Model / ModelRow)이 맡는다. 색(color)은 재질 로딩 전과 모델이 빠졌을 때의 대체값이다.
 * 좌표는 Three 기준(y 위, 플레이어는 -Z 방향으로 들어간다).
 */

/** 저사양 프리셋이면 512px 텍스처 변형(<name>.mobile.glb — scripts/build-assets.mjs)을 쓴다 */
export const palaceModel = (name: string) => spaceModel('palace', getQuality() === 'low' ? `${name}.mobile` : name)

/** art/blender/palace/surfaces.py 의 재질 이름 (Surf_<name>) */
export type Surface = 'Bakseok' | 'WallStone' | 'Plaster' | 'Granite' | 'Maru' | 'Earth' | 'Asphalt' | 'Hanji' | 'WoodBare'

/** 텍스처 한 장이 덮는 길이(m). 무늬 없는 얼룩은 크게 늘려 반복이 눈에 띄지 않게 한다. */
const PERIOD: Partial<Record<Surface, number>> = { Bakseok: 2, Plaster: 3, Granite: 2, Earth: 4, Asphalt: 3, Hanji: 3 }

/** 박스의 넓은 면에서 텍스처가 반복될 횟수. 가장 얇은 축을 뺀 두 변을 면의 U·V 순서대로. */
function faceRepeat([sx, sy, sz]: [number, number, number]): [number, number] {
  if (sy <= sx && sy <= sz) return [sx, sz]
  if (sx <= sz) return [sz, sy]
  return [sx, sy]
}

/** 공용 표면 재질을 박스 크기에 맞춰 타일링한 복제본. glow를 주면 같은 무늬로 스스로 빛난다(한지 창호). */
function useSurface(surface: Surface, size: [number, number, number], glow?: { color: string; intensity: number }) {
  const { scene } = useGLTF(palaceModel('surfaces'))
  const period = PERIOD[surface] ?? 1
  const [u, v] = faceRepeat(size).map((n) => n / period)
  const glowColor = glow?.color
  const glowIntensity = glow?.intensity
  return useMemo(() => {
    let src: THREE.MeshStandardMaterial | null = null
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
      if (m && m.name === `Surf_${surface}`) src = m
    })
    if (!src) return null
    const mat = (src as THREE.MeshStandardMaterial).clone()
    for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap'] as const) {
      const t = mat[key]
      if (!t) continue
      const c = t.clone()
      c.wrapS = c.wrapT = THREE.RepeatWrapping
      c.repeat.set(u, v)
      c.needsUpdate = true
      mat[key] = c
    }
    if (glowColor) {
      mat.emissive = new THREE.Color(glowColor)
      mat.emissiveMap = mat.map
      mat.emissiveIntensity = glowIntensity ?? 1
    }
    return mat
  }, [scene, surface, u, v, glowColor, glowIntensity])
}

function SurfacedMesh({ surface, size, glow }: { surface: Surface; size: [number, number, number]; glow?: { color: string; intensity: number } }) {
  const material = useSurface(surface, size, glow)
  return material ? <primitive object={material} attach="material" /> : null
}
export const PALETTE = {
  bakseok: '#8d8a82',
  asphalt: '#2c2d30',
  stone: '#77746c',
  wallStone: '#9a958a',
  plaster: '#d8d2c4',
  wood: '#7a4a2e',
  woodNew: '#b98f5e',
  maru: '#8f6a45',
  roof: '#2b2d31',
  hanji: '#efe6cf',
  earth: '#5d5546',
  jar: '#3a2a22',
}

export const LIGHT = {
  cheongsa: '#6f9fe0',
  hongsa: '#e0605a',
  lantern: '#ffd9a0',
  hanji: '#ffe2b0',
  booth: '#e8f0ff',
}

type Vec3 = [number, number, number]

type BoxProps = {
  position: Vec3
  size: Vec3
  color?: string
  roughness?: number
  emissive?: string
  emissiveIntensity?: number
  /** false면 충돌 없이 보이기만 한다 */
  solid?: boolean
  rotation?: Vec3
  /** false면 콜라이더만 두고 그리지 않는다 (Blender 모델이 겉모습을 맡을 때) */
  visible?: boolean
  /** 공용 PBR 표면 재질 (로딩 중에는 color로 그린다) */
  surface?: Surface
  /** surface와 함께: 같은 무늬로 발광 */
  glow?: { color: string; intensity: number }
}

/** 고정 콜라이더를 가진 박스 한 덩어리. */
export function Box({
  position,
  size,
  color = PALETTE.plaster,
  roughness = 0.85,
  emissive,
  emissiveIntensity = 0,
  solid = true,
  rotation,
  visible = true,
  surface,
  glow,
}: BoxProps) {
  if (!visible) {
    return (
      <RigidBody type="fixed" colliders={false} position={position} rotation={rotation}>
        <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
      </RigidBody>
    )
  }
  const mesh = (
    <mesh castShadow receiveShadow position={solid ? undefined : position} rotation={solid ? undefined : rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} emissive={emissive ?? '#000000'} emissiveIntensity={emissiveIntensity} />
      {surface && (
        <ModelBoundary label="surfaces">
          <SurfacedMesh surface={surface} size={size} glow={glow} />
        </ModelBoundary>
      )}
    </mesh>
  )
  if (!solid) return mesh
  return (
    <RigidBody type="fixed" colliders={false} position={position} rotation={rotation}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
      {mesh}
    </RigidBody>
  )
}

/** x·z 범위와 y 범위로 놓는 박스 — 평면 좌표를 그대로 옮길 때 쓴다. */
export function Block({
  x,
  z,
  y,
  ...rest
}: { x: Range; z: Range; y: Range } & Omit<BoxProps, 'position' | 'size' | 'rotation'>) {
  return (
    <Box
      position={[(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]}
      size={[x[1] - x[0], y[1] - y[0], z[1] - z[0]]}
      {...rest}
    />
  )
}

/** 바닥 슬랩: 윗면이 y = top. */
export function Floor({
  x,
  z,
  top = 0,
  color = PALETTE.bakseok,
  surface = 'Bakseok',
}: {
  x: Range
  z: Range
  top?: number
  color?: string
  surface?: Surface
}) {
  return <Block x={x} z={z} y={[top - 0.2, top]} color={color} roughness={0.9} surface={surface} />
}

const RAMP_T = 0.2

/**
 * 경사로. x·z는 평면 범위, toward 방향으로 갈수록 from → to로 높아진다.
 * 윗면이 정확히 두 높이를 잇도록 얇은 박스를 기울여 놓는다.
 */
export function Ramp({
  x,
  z,
  from,
  to,
  toward,
  color = PALETTE.stone,
  surface = 'Granite',
}: {
  x: Range
  z: Range
  from: number
  to: number
  toward: '+x' | '-x' | '+z' | '-z'
  color?: string
  surface?: Surface
}) {
  const alongX = toward === '+x' || toward === '-x'
  const run = alongX ? x[1] - x[0] : z[1] - z[0]
  const width = alongX ? z[1] - z[0] : x[1] - x[0]
  const angle = Math.atan2(to - from, run)
  const length = Math.hypot(run, to - from)
  const cx = (x[0] + x[1]) / 2
  const cz = (z[0] + z[1]) / 2
  const cy = (from + to) / 2
  const half = RAMP_T / 2
  if (alongX) {
    const theta = toward === '+x' ? angle : -angle
    return (
      <Box
        position={[cx + half * Math.sin(theta), cy - half * Math.cos(theta), cz]}
        rotation={[0, 0, theta]}
        size={[length, RAMP_T, width]}
        color={color}
        surface={surface}
      />
    )
  }
  const theta = toward === '-z' ? angle : -angle
  return (
    <Box
      position={[cx, cy - half * Math.cos(theta), cz - half * Math.sin(theta)]}
      rotation={[theta, 0, 0]}
      size={[width, RAMP_T, length]}
      color={color}
      surface={surface}
    />
  )
}

/**
 * 직선 벽. axis='x'면 z=at 위에서 x 방향으로, 'z'면 x=at 위에서 z 방향으로 뻗는다.
 * base는 벽이 서는 바닥 높이. gaps는 문 구간 — doorHeight 위로는 상인방을 채운다.
 */
export function Wall({
  axis,
  at,
  from,
  to,
  height,
  base = 0,
  gaps = [],
  doorHeight = height,
  thickness = 0.4,
  color = PALETTE.wallStone,
  surface = 'WallStone',
  glow,
}: {
  axis: 'x' | 'z'
  at: number
  from: number
  to: number
  height: number
  base?: number
  gaps?: Range[]
  doorHeight?: number
  thickness?: number
  color?: string
  surface?: Surface
  glow?: { color: string; intensity: number }
}) {
  const key = gaps.flat().join(',')
  const pieces = useMemo(() => {
    const out: { a: number; b: number; y0: number; y1: number }[] = []
    let cursor = from
    for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) {
      if (g0 > cursor) out.push({ a: cursor, b: g0, y0: 0, y1: height })
      if (height > doorHeight) out.push({ a: g0, b: g1, y0: doorHeight, y1: height })
      cursor = g1
    }
    if (to > cursor) out.push({ a: cursor, b: to, y0: 0, y1: height })
    return out
    // gaps는 내용(key)으로 비교한다 — 호출부가 매번 새 배열을 넘긴다
  }, [from, to, height, doorHeight, key])

  return (
    <>
      {pieces.map(({ a, b, y0, y1 }) => {
        const len = b - a
        const mid = (a + b) / 2
        const h = y1 - y0
        const y = base + y0 + h / 2
        const pos: Vec3 = axis === 'x' ? [mid, y, at] : [at, y, mid]
        const size: Vec3 = axis === 'x' ? [len, h, thickness] : [thickness, h, len]
        return (
          <Box
            key={`${a}:${y0}`}
            position={pos}
            size={size}
            color={color}
            surface={surface}
            glow={glow}
            emissive={glow?.color}
            emissiveIntensity={glow ? glow.intensity * 0.5 : 0}
          />
        )
      })}
    </>
  )
}

/** 기둥 자리의 콜라이더 — 겉모습은 column 모델(ModelRow)이나 건물 모델이 맡는다. */
export function ColumnCollider({ x, z, height, base = 0 }: { x: number; z: number; height: number; base?: number }) {
  return <Box position={[x, base + height / 2, z]} size={[0.34, height, 0.34]} visible={false} />
}

/** Blender 모델 한 개. 파일이 없으면 이 오브젝트만 빠진다. 콜라이더는 모델의 COL_* (없으면 충돌 없음). */
export function Model({ name, position, rotationY = 0 }: { name: string; position: Vec3; rotationY?: number }) {
  return (
    <ModelBoundary label={name}>
      <GltfAsset url={palaceModel(name)} position={position} rotationY={rotationY} />
    </ModelBoundary>
  )
}

/** 같은 모델 여러 개를 인스턴싱으로 (보이기만 한다). */
export function ModelRow({ name, items }: { name: string; items: InstanceXform[] }) {
  return (
    <ModelBoundary label={name}>
      <GltfInstances url={palaceModel(name)} items={items} />
    </ModelBoundary>
  )
}

/**
 * 조명 등급 — 포인트 라이트는 모든 픽셀에서 계산되므로 모바일 프리셋에서는 수를 줄인다.
 * 'high'는 데스크톱에서만, 'low'는 모바일에서만 켜진다. 빛을 내는 재질(초롱·창호)은 등급과 무관하게 늘 보인다.
 * 켜진 조명 수가 실행 중에 바뀌면 셰이더가 다시 컴파일되므로, 조명은 DistanceLod 그룹 밖에 둔다.
 */
export type LightTier = 'high' | 'low'
const tierOn = (only?: LightTier) => !only || only === getQuality()

/** 그림자 없는 포인트 라이트 한 개. */
export function PalaceLight({
  position,
  color = LIGHT.lantern,
  intensity,
  distance,
  only,
}: {
  position: Vec3
  color?: string
  intensity: number
  distance: number
  only?: LightTier
}) {
  if (!tierOn(only)) return null
  return <pointLight position={position} color={color} intensity={intensity} distance={distance} decay={1.6} />
}

/** 초롱 불빛 — 초롱 모델은 ModelRow로 따로 놓고, 여기서는 빛만 켠다. 모바일은 수가 적은 대신 조금 멀리 닿는다. */
export function LanternLight({ position }: { position: Vec3 }) {
  const low = getQuality() === 'low'
  return <PalaceLight position={position} intensity={low ? 9 : 7} distance={low ? 17 : 13} />
}
