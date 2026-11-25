/**
 * 궁궐 평면 (docs/space-palace-plan.md 2절). Three 좌표, 플레이어는 -Z로 들어간다.
 * 거시 구조는 여기 한 곳에서만 정한다 — 구역 파일과 소품 배치가 같은 숫자를 쓴다.
 */
export type Range = [number, number]
export type Rect = { x: Range; z: Range }

/** 매표소 앞마당 (스폰) */
export const FORECOURT: Rect = { x: [-12, 12], z: [10, 26] }
/** 궁문 — 삼문 가운데 칸 */
export const GATE: Rect = { x: [-3, 3], z: [4, 10] }
/** 조정 (박석 마당) */
export const COURT: Rect = { x: [-16, 16], z: [-30, 4] }
export const CORRIDOR_WEST: Rect = { x: [-20, -16], z: [-30, 4] }
export const CORRIDOR_EAST: Rect = { x: [16, 20], z: [-30, 4] }
export const DAECHEONG: Rect = { x: [-7, 7], z: [-40, -30] }
export const NUMARU: Rect = { x: [-18, -7], z: [-40, -30] }
export const ONDOL: Rect = { x: [7, 18], z: [-40, -30] }
/** 뒤뜰: 장독대·방지·행랑 골목 */
export const BACKYARD: Rect = { x: [-20, 20], z: [-58, -40] }

/** 공간 전체가 놓이는 땅 */
export const GROUNDS: Rect = { x: [-20, 20], z: [-58, 26] }
