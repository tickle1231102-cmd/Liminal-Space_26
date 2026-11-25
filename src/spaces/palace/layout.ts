/**
 * 궁궐 평면 (docs/space-palace-plan.md 2절). Three 좌표, 플레이어는 -Z로 들어간다.
 * 거시 구조는 여기 한 곳에서만 정한다 — 구역 파일과 소품 배치가 같은 숫자를 쓴다.
 */
export type Range = [number, number]
export type Rect = { x: Range; z: Range }

/** 매표소 앞마당 (스폰) */
export const FORECOURT: Rect = { x: [-12, 12], z: [10, 26] }
/** 남행각 — 가운데가 궁문 */
export const SOUTH_RANGE: Rect = { x: [-20, 20], z: [4, 10] }
/** 궁문 — 삼문. 가운데 칸(GATE_OPEN)만 열려 있다 */
export const GATE: Rect = { x: [-3, 3], z: [4, 10] }
export const GATE_OPEN: Range = [-1.2, 1.2]
/** 조정 (박석 마당) */
export const COURT: Rect = { x: [-16, 16], z: [-30, 4] }
export const CORRIDOR_WEST: Rect = { x: [-20, -16], z: [-30, 4] }
export const CORRIDOR_EAST: Rect = { x: [16, 20], z: [-30, 4] }
/** 대청·누마루·온돌방이 올라앉은 기단 */
export const HALL_RANGE: Rect = { x: [-18, 18], z: [-40, -30] }
export const DAECHEONG: Rect = { x: [-7, 7], z: [-40, -30] }
export const NUMARU: Rect = { x: [-18, -7], z: [-40, -30] }
export const ONDOL: Rect = { x: [7, 18], z: [-40, -30] }
/** 뒤뜰: 장독대·방지·행랑 골목 */
export const BACKYARD: Rect = { x: [-20, 20], z: [-58, -40] }

/** 공간 전체가 놓이는 땅 */
export const GROUNDS: Rect = { x: [-20, 20], z: [-58, 26] }

/** 높이 */
export const WALL_H = 2.2 // 담장
export const CORRIDOR_H = 3.2 // 회랑·행각 처마도리
export const MARU = 0.6 // 대청·온돌방 마루 윗면
export const NUMARU_TOP = 1.0 // 누마루 윗면
export const ONDOL_H = 3.0 // 온돌방 벽 높이 (마루 위) — 대청 채 기둥머리까지
export const HALL_COLUMN_TOP = 3.6 // 대청 채 기둥머리 (hall.py TOP)
export const DAECHEONG_ROOF = 6.6 // 대청 채 용마루 (hall.py RIDGE)

/** 회랑 칸: z=4에서 북쪽으로 CORRIDOR_BAYS칸 */
export const CORRIDOR_BAY = 3.4
export const CORRIDOR_BAYS = 10

/**
 * 플레이어는 단차를 못 오르므로(자동 계단 없음) 마루로 오르는 길은 전부 완만한 경사로다.
 * 2단계에서 겉모습만 댓돌·계단 모델로 덮는다.
 */
export const RAMP_RUN = 2.4

/** 문 구간 */
export const DOORS = {
  ondolSouth: [10, 12] as Range, // z=-30 벽, x — 조정에서 온돌방으로
  ondolWest: [-36, -34] as Range, // x=7 벽, z — 대청에서 온돌방으로
  numaru: [-36.5, -33.5] as Range, // x=-7, z — 대청에서 누마루로 오르는 경사로
}

/**
 * 방지 — 네모난 얕은 연못. 동·서 가장자리가 완만한 경사라 걸어 들어가고 나온다(수영 없음).
 * 단면: x 양끝에서 y=0 → run만큼 안쪽에서 y=bottom, 그 사이는 평평한 바닥.
 */
export const POND = {
  x: [6, 16] as Range,
  z: [-54, -44] as Range,
  run: 1.4,
  bottom: -0.35,
  surface: -0.1,
  islandRadius: 1.2,
}

/** 장독대 — 한 단 높은 단. 동쪽 경사로로 오른다 */
export const JANGDOK = {
  x: [-16, -8] as Range,
  z: [-54, -46] as Range,
  top: 0.3,
  ramp: { x: [-8, -6.8] as Range, z: [-51, -49] as Range },
}

/**
 * 행랑 골목 — 북쪽 담과 서쪽 담 안쪽을 따라 ㄱ자로 꺾인다.
 * 방지 서쪽(x=eastEnd)에서 들어가 서쪽으로 가다가 남쪽으로 꺾여 z=southEnd에서 나온다.
 */
export const ALLEY = {
  northZ: -55.5,
  westX: -17.5,
  eastEnd: 4,
  southEnd: -44,
  /** 열려 있는 협문 (북쪽 안담, x) — 장독대 쪽으로 통한다 */
  openGate: [-11, -9.6] as Range,
  /** 닫힌 협문 위치 (북쪽 안담, x 중심) */
  closedGates: [-15, -6, -2, 2],
}
