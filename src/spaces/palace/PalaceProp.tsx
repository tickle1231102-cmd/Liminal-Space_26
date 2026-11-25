import { useRef } from 'react'
import { BallCollider, CuboidCollider, CylinderCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier'
import { ModelBoundary } from '../../core/world/ModelBoundary'
import { GltfVisual } from '../../core/world/GltfAsset'
import { useBuoyancy } from '../../core/physics/useBuoyancy'
import { useDraggable } from '../../core/objects/useDraggable'
import { palaceModel } from './PalaceKit'
import { Wisp } from './Wisp'
import type { PalacePropKind } from './createPalaceDecor'

type Shape = { box: [number, number, number] } | { ball: number } | { cylinder: [halfHeight: number, radius: number] }

type Spec = {
  shape: Shape
  half: number
  mass: number
  /** 완전히 잠겼을 때 부력 / 무게 — 1보다 크면 뜬다 */
  float: number
  label: string
  /** 끌 때 손 높이 */
  hold: number
  friction?: number
  /** 세워서 놓는 소품: 원통 축(Y)을 눕혀 테두리로 선다 */
  upright?: boolean
}

/** 충돌 모양(m)과 물성 — 모델 치수는 art/blender/lib/palace_props.py */
const SPEC: Record<PalacePropKind, Spec> = {
  bangseok: { shape: { box: [0.25, 0.035, 0.25] }, half: 0.035, mass: 0.6, float: 1.2, label: '방석', hold: 0.3, friction: 0.9 },
  soban: { shape: { cylinder: [0.13, 0.22] }, half: 0.13, mass: 1.5, float: 1.3, label: '소반', hold: 0.45 },
  teacup: { shape: { cylinder: [0.03, 0.035] }, half: 0.03, mass: 0.12, float: 0.7, label: '찻잔', hold: 0.7, friction: 0.5 },
  seoan: { shape: { box: [0.35, 0.14, 0.15] }, half: 0.14, mass: 4, float: 1.3, label: '서안', hold: 0.4 },
  fan: { shape: { box: [0.18, 0.008, 0.12] }, half: 0.008, mass: 0.08, float: 1.5, label: '부채', hold: 0.7, friction: 0.8 },
  hoop: { shape: { cylinder: [0.012, 0.3] }, half: 0.3, mass: 0.5, float: 0.4, label: '굴렁쇠', hold: 0.5, friction: 0.9, upright: true },
  arrow: { shape: { box: [0.3, 0.012, 0.012] }, half: 0.012, mass: 0.05, float: 1.4, label: '투호 화살', hold: 0.7 },
  pot: { shape: { cylinder: [0.22, 0.11] }, half: 0.22, mass: 3, float: 0.5, label: '투호통', hold: 0.5 },
  jegi: { shape: { ball: 0.04 }, half: 0.04, mass: 0.03, float: 1.2, label: '제기', hold: 0.7, friction: 0.9 },
  stand: { shape: { cylinder: [0.48, 0.14] }, half: 0.48, mass: 6, float: 0.5, label: '동선 스탠드', hold: 0.5 },
  broom: { shape: { box: [0.6, 0.02, 0.05] }, half: 0.02, mass: 0.5, float: 1.4, label: '싸리비', hold: 0.5, friction: 0.9 },
  lid: { shape: { cylinder: [0.03, 0.25] }, half: 0.03, mass: 1.5, float: 0.5, label: '장독 뚜껑', hold: 0.4 },
  gourd: { shape: { cylinder: [0.05, 0.12] }, half: 0.05, mass: 0.15, float: 2, label: '바가지', hold: 0.6 },
}

/** kind → art/blender/palace/<model>.py */
const MODEL: Record<PalacePropKind, string> = {
  bangseok: 'bangseok',
  soban: 'soban',
  teacup: 'teacup',
  seoan: 'seoan',
  fan: 'fan',
  hoop: 'hoop',
  arrow: 'tuho_arrow',
  pot: 'tuho_pot',
  jegi: 'jegi',
  stand: 'rope_stand',
  broom: 'broom',
  lid: 'jar_lid',
  gourd: 'gourd',
}

/** 궁궐 소품 — 밀기/끌기(core/objects/useDraggable) + 방지에 들어가면 부력을 받는다. */
export function PalaceProp({
  id,
  kind,
  position,
  rotationY = 0,
  steaming = false,
  reduceMotion = false,
}: {
  id: string
  kind: PalacePropKind
  position: [number, number, number]
  rotationY?: number
  /** 김이 오르는 찻잔 — 김은 잔을 따라다닌다 */
  steaming?: boolean
  reduceMotion?: boolean
}) {
  const body = useRef<RapierRigidBody>(null)
  const s = SPEC[kind]
  const held = useDraggable(id, s.label, body, { dragHeight: s.hold })
  useBuoyancy(body, { halfHeight: s.half, floatiness: s.float })
  const friction = s.friction ?? 0.7
  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={position}
      rotation={s.upright ? [Math.PI / 2, 0, rotationY] : [0, rotationY, 0]}
      mass={s.mass}
      type={held ? 'kinematicPosition' : 'dynamic'}
      ccd
    >
      {'box' in s.shape ? (
        <CuboidCollider args={s.shape.box} friction={friction} restitution={0.05} />
      ) : 'ball' in s.shape ? (
        <BallCollider args={[s.shape.ball]} friction={friction} restitution={0.1} />
      ) : (
        <CylinderCollider args={s.shape.cylinder} friction={friction} restitution={0.05} />
      )}
      <ModelBoundary label={MODEL[kind]}>
        <GltfVisual url={palaceModel(MODEL[kind])} />
      </ModelBoundary>
      {steaming && <Wisp position={[0, s.half, 0]} reduceMotion={reduceMotion} />}
    </RigidBody>
  )
}
