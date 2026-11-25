import type { SpaceDefinition } from './types'
import { park } from './park'
import { school } from './school'
import { bathhouse } from './bathhouse'
import { jjimjilbang } from './jjimjilbang'
import { palace } from './palace'

/** 새 공간은 src/spaces/<id>/index.ts를 만들고 여기 한 줄 추가한다. 첫 항목이 기본값. */
export const SPACES: SpaceDefinition[] = [park, school, bathhouse, jjimjilbang, palace]

export function getSpace(id: string): SpaceDefinition {
  return SPACES.find((s) => s.id === id) ?? SPACES[0]
}

/** `?space=<id>` (구 `?scene=` 도 허용). 없으면 기본 공간. */
export function loadSpaceId(): string {
  const q = new URLSearchParams(window.location.search)
  return getSpace(q.get('space') ?? q.get('scene') ?? '').id
}

/** 공간을 바꾼 뒤 새로고침해도 유지되도록 주소의 `?space=`를 맞춘다. */
export function saveSpaceId(id: string): void {
  const url = new URL(window.location.href)
  url.searchParams.delete('scene')
  url.searchParams.set('space', id)
  url.hash = ''
  try {
    window.history.replaceState(null, '', url)
  } catch {
    // file:// 등 주소를 바꿀 수 없는 셸에서는 세션 동안만 유지된다
  }
}
