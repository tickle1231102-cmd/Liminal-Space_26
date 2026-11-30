import type { SpaceDefinition } from '../types'

export const palace: SpaceDefinition = {
  id: 'palace',
  name: '밤의 궁궐',
  title: 'After Hours — 밤의 궁궐',
  intro: [
    '야간 개장이 끝나지 않은 궁. 청사초롱은 전부 켜져 있고, 관람객만 없다.',
    '궁문을 지나 박석 마당과 회랑으로, 그 너머 대청과 뒤뜰로 이어집니다.',
  ],
  interactVerb: '밀기/끌기',
  // 매표소 앞마당, 궁문을 바라보는 위치
  spawn: [0, 0.15, 20],
  clearColor: '#070a12',
  exposure: 1.3,
  load: () => import('./PalaceWorld'),
}
