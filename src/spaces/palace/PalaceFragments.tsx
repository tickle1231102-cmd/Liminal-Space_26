import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Box, Model } from './PalaceKit'
import { HALL_COLUMN_TOP, HALL_RANGE, NUMARU_TOP } from './layout'

/**
 * 궁궐의 내러티브 파편(PRD 08·16절). 설명하거나 완결짓지 않는다 — 화면에 띄우는 수집 UI도 없다.
 * 글자는 숫자와 짧은 표지뿐. text는 기록용 원문.
 */
export const PALACE_FRAGMENTS = [
  { id: 'blank-boards', text: '현판 — 궁문에도 대청에도 걸려 있지만 글자가 없다' },
  { id: 'night-sign', text: '야간 개장 입간판 — 관람 시작 19:00, 종료 시각 칸은 비어 있다' },
  { id: 'queue-number', text: '번호표 기계 — 대기 0명인데 발권 번호가 계속 오른다' },
  { id: 'rank-stones', text: '품계석 — 열두 개 전부 正一品이다' },
  { id: 'sneakers', text: '댓돌 옆 관람객 운동화 한 켤레 — 끈이 묶인 채 가지런하다' },
  { id: 'blank-book', text: '누마루의 펼쳐진 책 — 양쪽 다 백지다' },
  { id: 'stamp-sheet', text: '방문 스탬프대 — 용지가 한 장 남았고 아홉 칸이 이미 다 찍혀 있다' },
] as const

const SANS = '"Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", sans-serif'
const SERIF = '"Apple SD Gothic Neo", "Noto Serif KR", "Batang", serif'

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

type Vec3 = [number, number, number]

/** 세워 붙이는 판 — rotationY 0이면 +z를 본다. glow를 주면 스스로 빛난다(화면). */
function Plate({ position, rotationY = 0, size, map, glow = 0 }: { position: Vec3; rotationY?: number; size: [number, number]; map: THREE.Texture; glow?: number }) {
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={map} roughness={0.7} emissive="#ffffff" emissiveMap={glow ? map : null} emissiveIntensity={glow} />
    </mesh>
  )
}

/** 평평하게 놓인 종이 — facing은 읽는 사람이 바라보는 방향의 yaw(0 = -z를 보며 읽는다). */
function Sheet({ position, facing = 0, size, map }: { position: Vec3; facing?: number; size: [number, number]; map: THREE.Texture }) {
  return (
    <group position={position} rotation={[0, facing, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={size} />
        <meshStandardMaterial map={map} roughness={0.85} />
      </mesh>
    </group>
  )
}

/** 야간 개장 입간판 — 종료 시각 칸이 비어 있다 */
function nightSign() {
  return canvasTex(384, 608, (g) => {
    g.fillStyle = '#14161c'
    g.fillRect(0, 0, 384, 608)
    g.strokeStyle = '#c8b27a'
    g.lineWidth = 4
    g.strokeRect(18, 18, 348, 572)
    g.fillStyle = '#e9dfc4'
    g.textAlign = 'center'
    g.font = `600 64px ${SANS}`
    g.fillText('야간 개장', 192, 130)
    g.font = `400 30px ${SANS}`
    g.fillStyle = '#b9ae92'
    g.fillText('관람 시간', 192, 250)
    g.fillStyle = '#e9dfc4'
    g.font = `500 76px ${SANS}`
    g.textAlign = 'right'
    g.fillText('19:00', 176, 370)
    g.textAlign = 'center'
    g.fillText('~', 206, 368)
    // 종료 시각이 들어갈 자리
    g.strokeStyle = '#6f6857'
    g.lineWidth = 2
    g.strokeRect(232, 304, 118, 80)
    g.font = `400 24px ${SANS}`
    g.fillStyle = '#8b8371'
    g.fillText('입장 마감', 192, 480)
    g.strokeRect(132, 500, 120, 44)
  })
}

/** 관람 안내도 — 글자 없이 평면만 */
function guideMap() {
  return canvasTex(512, 448, (g) => {
    g.fillStyle = '#2b2f37'
    g.fillRect(0, 0, 512, 448)
    g.strokeStyle = '#aeb6c4'
    g.lineWidth = 3
    g.strokeRect(96, 40, 320, 96) // 뒤뜰
    g.strokeRect(112, 136, 288, 56) // 대청 채
    g.strokeRect(96, 192, 320, 176) // 조정과 회랑
    g.strokeRect(128, 192, 256, 176)
    g.strokeRect(232, 368, 48, 28) // 궁문
    g.fillStyle = '#5d7fa6'
    g.fillRect(300, 60, 72, 56) // 방지
    g.fillStyle = '#d6584c'
    g.beginPath()
    g.arc(256, 420, 9, 0, Math.PI * 2)
    g.fill()
  })
}

/** 품계석 글자 — 전부 같은 품계 */
function rankFace() {
  return canvasTex(96, 208, (g) => {
    g.fillStyle = '#77746c'
    g.fillRect(0, 0, 96, 208)
    g.fillStyle = '#34322e'
    g.font = `600 52px ${SERIF}`
    g.textAlign = 'center'
    ;['正', '一', '品'].forEach((c, i) => g.fillText(c, 48, 62 + i * 62))
  })
}

/** 스탬프 용지 — 아홉 칸이 이미 다 찍혀 있다 */
function stampSheet() {
  return canvasTex(256, 320, (g) => {
    g.fillStyle = '#ece5d2'
    g.fillRect(0, 0, 256, 320)
    g.strokeStyle = '#8a8372'
    g.lineWidth = 2
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++) {
        const x = 28 + c * 70
        const y = 60 + r * 80
        g.strokeRect(x, y, 60, 60)
        g.save()
        g.translate(x + 30, y + 30)
        g.rotate(((r * 3 + c) * 37 % 40 - 20) * 0.02)
        g.strokeStyle = '#b3352c'
        g.lineWidth = 4
        g.beginPath()
        g.arc(0, 0, 22, 0, Math.PI * 2)
        g.stroke()
        g.fillStyle = '#b3352c'
        g.fillRect(-9, -9, 18, 18)
        g.restore()
        g.strokeStyle = '#8a8372'
        g.lineWidth = 2
      }
  })
}

/** 번호표 기계 화면 — 대기는 늘 0, 발권 번호만 7초마다 하나씩 오른다. */
function QueueDisplay({ position }: { position: Vec3 }) {
  const { tex, draw } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 144
    const g = c.getContext('2d')!
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    const draw = (n: number) => {
      g.fillStyle = '#06140d'
      g.fillRect(0, 0, 256, 144)
      g.fillStyle = '#7dffa8'
      g.textAlign = 'center'
      g.font = `600 72px ${SANS}`
      g.fillText(String(n).padStart(4, '0'), 128, 78)
      g.font = `500 30px ${SANS}`
      g.fillStyle = '#4fc47a'
      g.fillText('대기 0', 128, 124)
      tex.needsUpdate = true
    }
    return { tex, draw }
  }, [])
  useEffect(() => {
    let n = 2417
    draw(n)
    const timer = window.setInterval(() => draw(++n), 7000)
    return () => window.clearInterval(timer)
  }, [draw])
  return <Plate position={position} size={[0.3, 0.17]} map={tex} glow={1.3} />
}

/** 품계석 줄 (CourtZone과 같은 자리) */
const RANK_Z = [-4, -8, -12, -16, -20, -24]
const HALL_MID_Z = (HALL_RANGE.z[0] + HALL_RANGE.z[1]) / 2

export function PalaceFragments() {
  const tex = useMemo(() => ({ night: nightSign(), map: guideMap(), rank: rankFace(), stamp: stampSheet() }), [])
  return (
    <group name="palace-fragments">
      {/* 야간 개장 입간판과 관람 안내도 (GateZone의 판에 붙인다) */}
      <Plate position={[-4.2, 0.95, 12.605]} size={[0.72, 1.14]} map={tex.night} />
      <Plate position={[7.2, 1.15, 13.205]} size={[1.7, 1.3]} map={tex.map} />

      {/* 번호표 기계 — 매표소 창 옆 */}
      <Model name="queue_machine" position={[-5.3, 0, 16]} />
      <Box position={[-5.3, 0.62, 16]} size={[0.42, 1.25, 0.36]} visible={false} />
      <QueueDisplay position={[-5.3, 1.1, 16.137]} />

      {/* 품계석 — 어도 쪽 면에 전부 같은 품계 */}
      {RANK_Z.flatMap((z) =>
        ([-3, 3] as const).map((x) => (
          <Plate key={`${x}:${z}`} position={[x - Math.sign(x) * 0.142, 0.33, z]} rotationY={(-Math.sign(x) * Math.PI) / 2} size={[0.2, 0.44]} map={tex.rank} />
        )),
      )}

      {/* 대청의 글자 없는 현판 — 조정 쪽 처마 밑 */}
      <Box position={[0, HALL_COLUMN_TOP - 0.45, HALL_RANGE.z[1] + 0.02]} size={[1.9, 0.7, 0.05]} color="#3a2416" solid={false} />
      <Box position={[0, HALL_COLUMN_TOP - 0.45, HALL_RANGE.z[1] + 0.05]} size={[1.7, 0.5, 0.03]} color="#0c0b0a" solid={false} />

      {/* 댓돌 옆 운동화 */}
      <Model name="sneakers" position={[3.45, 0, HALL_RANGE.z[1] + 0.45]} rotationY={0.06} />

      {/* 누마루의 펼쳐진 책 */}
      <Model name="book" position={[-9.3, NUMARU_TOP, HALL_MID_Z + 2.9]} rotationY={0.4} />

      {/* 방문 스탬프대 — 서회랑 북쪽 끝 */}
      <Model name="stamp_desk" position={[-18.7, 0, -27.6]} rotationY={Math.PI / 2} />
      <Box position={[-18.7, 0.48, -27.6]} size={[0.4, 0.96, 0.5]} visible={false} />
      <Sheet position={[-18.72, 0.953, -27.62]} facing={-Math.PI / 2} size={[0.2, 0.25]} map={tex.stamp} />
    </group>
  )
}
